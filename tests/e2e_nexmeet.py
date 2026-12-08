"""End-to-end test: Flask LMS + LiveKit + 3 real browsers. Run via run.sh"""
import json, time, os, re, base64, hashlib, sys, traceback
from datetime import datetime
from zoneinfo import ZoneInfo
import requests, jwt
from playwright.sync_api import sync_playwright, expect

BASE = "http://127.0.0.1:5000"
SHOTS = "/tmp/shots"
results = []
def ok(name, cond, extra=""):
    results.append((name, bool(cond)))
    print(("PASS " if cond else "FAIL ") + name + (f"  [{extra}]" if extra else ""), flush=True)

# ---------- API setup as admin
adm = requests.Session()
r = adm.post(BASE + "/login/admin", data={"username": "admin", "password": "admin123"}, allow_redirects=False)
ok("admin login", r.status_code == 302)
now = datetime.now(ZoneInfo("Asia/Kolkata"))
payload = {"topic": "E2E Physics Live", "batch_id": 1, "trainer_id": 1, "date": now.strftime("%Y-%m-%d"),
           "time": "11:58 PM", "duration": "23:00", "status": "Scheduled", "auto_record": os.environ.get("AUTO","false"), "lecture_mode": "false"}
r = adm.post(BASE + "/api/data/sessions", json=payload)
ok("create session via API", r.status_code == 201, r.text[:120])
sess = r.json()["item"]; SID = sess["id"]
import psycopg
with psycopg.connect("postgresql://postgres:postgres@localhost:5432/lms") as c:   # rewind start so the class is "live now"
    c.execute("UPDATE records SET payload = jsonb_set(payload,'{time}','\"12:01 AM\"') WHERE entity='sessions' AND id=%s", (SID,))
ok("meeting_link is nexmeet marker", str(sess.get("meeting_link", "")).startswith("nexmeet://"), sess.get("meeting_link"))

def login(page, role, user, pw):
    page.goto(f"{BASE}/login/{role}")
    page.fill('input[name="username"]', user); page.fill('input[name="password"]', pw)
    page.press('input[name="password"]', 'Enter'); page.wait_for_load_state('domcontentloaded'); page.wait_for_timeout(1500)

errors = {"host": [], "student": [], "guest": []}
def watch(page, key):
    page.on("pageerror", lambda e: errors[key].append("pageerror: " + str(e)))
    page.on("console", lambda m: errors[key].append("console.error: " + m.text) if m.type == "error" else None)

try:
  with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
                                 "--autoplay-policy=no-user-gesture-required", "--no-sandbox"])
    mk = lambda: br.new_context(permissions=["camera", "microphone"], viewport={"width": 1280, "height": 760})
    hctx, sctx, gctx = mk(), mk(), mk()
    host, stu = hctx.new_page(), sctx.new_page()
    watch(host, "host"); watch(stu, "student")
    login(host, "trainer", "trainer", "trainer123")
    login(stu, "student", "aravind.iyer@gmail.com", "student123")

    # ---------- host joins
    host.goto(f"{BASE}/live-session/{SID}")
    host.wait_for_selector(".nm-pre", timeout=45000)
    ok("host sees NexMeet pre-join (not Jitsi)", host.locator(".nm-pre .nm-btn").count() == 1)
    host.wait_for_function("document.querySelector('.nm-pre-view video') && document.querySelector('.nm-pre-view video').videoWidth > 0", timeout=45000)
    ok("pre-join camera preview is live", True)
    host.screenshot(path=f"{SHOTS}/01_prejoin.png")
    host.click(".nm-pre .nm-btn")
    host.wait_for_selector(".nm-room", timeout=60000)
    host.wait_for_selector(".nm-tile.has-video", timeout=45000)
    ok("host joined, own video tile rendering", host.locator(".nm-tile").count() == 1)
    ok("host name locked to account name", "(You)" in host.locator(".nm-tile .nm-name").first.inner_text())
    if os.environ.get("AUTO","false") == "true":
        host.wait_for_selector(".nm-chip.rec:visible", timeout=45000)
        ok("auto-record started in the host's browser (no Docker)", True)
    ok("meeting went full screen on join", host.evaluate("!!document.fullscreenElement"))

    # ---------- student joins
    stu.goto(f"{BASE}/live-session/{SID}")
    stu.wait_for_selector(".nm-pre", timeout=45000)
    stu.click(".nm-pre .nm-btn")
    stu.wait_for_selector(".nm-room", timeout=60000)
    stu.wait_for_function("document.querySelectorAll('.nm-tile').length >= 2", timeout=45000)
    host.wait_for_function("document.querySelectorAll('.nm-tile').length >= 2", timeout=45000)
    ok("both see 2 tiles", True)
    stu.wait_for_function("document.querySelectorAll('.nm-tile.has-video').length >= 1", timeout=45000)
    ok("student receives host video", True)
    ok("student starts with mic muted", "off" in (stu.locator('button[aria-label^="Microphone"]').get_attribute("class") or ""))
    ok("host badge shown to student", stu.locator(".nm-badge-host:visible").count() >= 1)
    ok("student: no recording button", stu.locator('button[aria-label="Record this class"]').count() == 0)
    ok("student: screen-share hidden (host-only)", stu.locator('button[aria-label="Share your screen"]').is_hidden())
    # attendance heartbeat integration (LMS)
    stu.wait_for_timeout(3000)
    ok("LMS attendance status badge live", "Live" in stu.locator("#attendanceStatus").inner_text(), stu.locator("#attendanceStatus").inner_text())
    host.screenshot(path=f"{SHOTS}/02_host_two.png")

    # ---------- chat
    stu.click('button[aria-label^="Chat"]'); stu.fill('input[aria-label="Chat message"]', "Hello sir, audio is clear <b>x</b>")
    stu.press('input[aria-label="Chat message"]', "Enter")
    host.wait_for_selector('button[aria-label^="Chat"] .dot', timeout=24000)
    ok("host gets unread chat badge", True)
    host.click('button[aria-label^="Chat"]')
    host.wait_for_selector(".nm-msg .txt", timeout=15000)
    txt = host.locator(".nm-msg .txt").first.inner_text()
    ok("chat delivered, HTML not interpreted", "<b>x</b>" in txt and host.locator(".nm-msg b").count() == 1, txt)  # 1 = author <b>
    ok("chat author comes from server-verified name", "Aravind" in host.locator(".nm-msg .who b").first.inner_text())

    # ---------- reaction
    host.evaluate("window.__f=0; new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('nm-float'))window.__f++}))).observe(document.body,{childList:true,subtree:true})")
    stu.click('button[aria-label="Reactions"]'); stu.click('button[aria-label="React 👏"]')
    host.wait_for_function("window.__f > 0", timeout=30000); ok("reaction floats on host screen", True)

    # ---------- hand raise
    stu.click('button[aria-label^="Raise hand"]')
    host.wait_for_selector(".nm-toast:has-text('raised a hand')", timeout=24000); ok("host toast on hand raise", True)
    host.wait_for_selector(".nm-tile.hand", timeout=15000); ok("hand badge on tile", True)

    # ---------- lecture mode
    host.click('button[aria-label="More options"]'); host.click("text=Lecture mode (host speaks)")
    stu.wait_for_selector(".nm-banner:has-text('Lecture mode')", timeout=30000); ok("student gets lecture-mode banner", True)
    ok("student mic disabled in lecture mode", stu.locator('button[aria-label^="Microphone"]').is_disabled())
    host.wait_for_selector(".nm-chip.lecture:visible", timeout=15000); ok("host sees lecture chip", True)
    stu.screenshot(path=f"{SHOTS}/03_student_lecture.png")

    # host allows student to speak via People panel
    host.click('button[aria-label="People"]')
    host.wait_for_selector('.nm-row button[title="Allow to speak"]', timeout=15000)
    host.click('.nm-row button[title="Allow to speak"]')
    stu.wait_for_function("!document.querySelector('button[aria-label^=\"Microphone\"]').disabled", timeout=30000)
    ok("host allowed student to speak -> mic enabled", True)
    stu.wait_for_function("!document.querySelector('.nm-tile.hand')", timeout=24000); ok("hand lowered after allow", True)
    stu.click('button[aria-label^="Microphone"]')
    stu.wait_for_function("!document.querySelector('button[aria-label^=\"Microphone\"]').classList.contains('off')", timeout=30000)
    ok("student unmuted and publishing", True)
    host.wait_for_selector('.nm-row button[title="Mute"]', timeout=30000); ok("host sees student mic live in People", True)
    host.screenshot(path=f"{SHOTS}/04_host_people.png")

    # mute all
    host.click('button[aria-label="More options"]'); host.click("text=Mute everyone")
    host.wait_for_selector(".nm-toast:has-text('Muted 1')", timeout=24000); ok("mute-all muted 1 microphone (server API shapes OK)", True)
    stu.wait_for_function("document.querySelector('button[aria-label^=\"Microphone\"]').classList.contains('off')", timeout=24000)
    ok("student mic muted by host", True)

    # lecture off
    host.click('button[aria-label="More options"]'); host.click("text=End lecture mode")
    stu.wait_for_function("!document.querySelector('.nm-banner')", timeout=30000); ok("lecture mode cleared for student", True)

    # ---------- invite + guest embed
    host.click('button[aria-label="More options"]'); host.click("text=Invite guests or embed")
    host.wait_for_selector(".nm-modal textarea", timeout=24000)
    link = host.locator(".nm-modal input[type=text]").first.input_value()
    iframe = host.locator(".nm-modal textarea").first.input_value()
    ok("invite link + iframe snippet produced", "/embed/join/" in link and "<iframe" in iframe and 'allow="camera; microphone' in iframe, link[:70])
    host.click(".nm-modal .nm-btn.ghost:has-text('Close')")
    guest = gctx.new_page(); watch(guest, "guest")
    guest.goto(link); guest.wait_for_selector(".nm-pre", timeout=45000)
    guest.fill(".nm-pre-form input[type=text]", "Guest Ravi"); guest.click(".nm-pre .nm-btn")
    guest.wait_for_selector(".nm-room", timeout=60000)
    guest.wait_for_function("document.querySelectorAll('.nm-tile').length >= 3", timeout=45000)
    host.wait_for_function("document.querySelectorAll('.nm-tile').length >= 3", timeout=45000)
    ok("embedded guest (no login) joined; all see 3 tiles", True)
    ok("guest page is standalone (no LMS chrome)", guest.locator(".sidebar, nav.sidebar").count() == 0)
    host.screenshot(path=f"{SHOTS}/05_host_three.png"); guest.screenshot(path=f"{SHOTS}/06_guest.png")
    bad = requests.post(BASE + "/api/embed/token", json={"t": link.split("/embed/join/")[1][:-3] + "abc", "name": "x"})
    ok("tampered invite token rejected", bad.status_code in (404, 410), str(bad.status_code))

    # host removes guest
    if host.locator('.nm-tabs button[aria-selected=true]:has-text("People")').count() == 0: host.click('button[aria-label="People"]')
    host.wait_for_selector('.nm-row:has-text("Guest Ravi")')
    host.once("dialog", lambda d: d.accept())
    host.click('.nm-row:has-text("Guest Ravi") button[title="Remove"]')
    guest.wait_for_selector(".nm-end:has-text('removed')", timeout=30000); ok("host removed guest; guest told why", True)

    # ---------- data saver + layout + pin (UI paths)
    host.click('button[aria-label="More options"]'); host.click("text=Speaker view")
    host.wait_for_selector(".nm-spot:visible", timeout=15000); ok("speaker layout works", True)
    host.click('button[aria-label="More options"]'); host.click("text=Grid view")
    host.wait_for_selector(".nm-grid:visible", timeout=15000)

    # ---------- egress-mode webhook handling (kept for people who later add the Docker recorder)
    rec_file = "/tmp/rec/nexmeet-1-%s-test.mp4" % SID
    open(rec_file, "wb").write(b"\x00\x00\x00\x18ftypmp42" + os.urandom(4096))
    body = json.dumps({"event": "egress_ended", "egressInfo": {"egressId": "EG_test1", "roomName": f"nexmeet-1-{SID}",
         "status": "EGRESS_COMPLETE", "fileResults": [{"filename": f"/out/nexmeet-1-{SID}-test.mp4"}]}}).encode()
    def sign(b, secret="secret"):
        return jwt.encode({"iss": "devkey", "nbf": int(time.time()) - 5, "exp": int(time.time()) + 300,
                           "sha256": base64.b64encode(hashlib.sha256(b).digest()).decode()}, secret, algorithm="HS256")
    r = requests.post(BASE + "/api/livekit/webhook", data=body, headers={"Authorization": sign(body)}); ok("signed webhook accepted", r.status_code == 200)
    r = requests.post(BASE + "/api/livekit/webhook", data=body, headers={"Authorization": sign(body, "wrong-secret-wrong-secret-0000000")}); ok("bad signature rejected (401)", r.status_code == 401)
    r = requests.post(BASE + "/api/livekit/webhook", data=body + b" ", headers={"Authorization": sign(body)}); ok("tampered body rejected (401)", r.status_code == 401)
    s2 = [x for x in adm.get(BASE + "/api/data/sessions").json() if x["id"] == SID][0]
    ok("webhook finalised recording -> playback url", s2.get("recording_url") == f"/recordings/play/{SID}" and s2.get("recording_status") == "ready")
    stu.goto(f"{BASE}/recordings/play/{SID}"); stu.wait_for_selector("#recPlayer", timeout=24000); ok("player page renders for student", True)
    rr = sctx.request.get(f"{BASE}/recordings/file/{SID}/0", headers={"Range": "bytes=0-99"}); ok("recording streams with HTTP range (206)", rr.status == 206, str(rr.status))
    ok("recording file requires login", requests.get(f"{BASE}/recordings/file/{SID}/0", allow_redirects=False).status_code in (301, 302, 401, 403))

    # ---------- end class for everyone
    stu.goto(f"{BASE}/live-session/{SID}") if False else None
    host.once("dialog", lambda d: d.accept())
    host.click("button:has-text('End Class for Everyone')")
    host.wait_for_url("**/sessions", timeout=45000); ok("host returned to Sessions after ending", True)
    stu.goto(BASE + "/sessions")  # student page may have been navigated; verify server state instead
    s = [x for x in adm.get(BASE + "/api/data/sessions").json() if x["id"] == SID][0]
    ok("session marked Completed", s.get("status") == "Completed", s.get("status"))
    r = adm.post(f"{BASE}/api/meet/{SID}/token"); ok("nobody can get a new token after class ended (410)", r.status_code == 410, str(r.status_code))
    br.close()
except Exception:
    traceback.print_exc()
    ok("UNEXPECTED EXCEPTION", False)
    try:
        for n, pg in (("host", host), ("student", stu)):
            pg.screenshot(path=f"{SHOTS}/fail_{n}.png")
    except Exception: pass

print("\n--- browser errors ---")
for k, v in errors.items():
    for e in v[:8]: print(k, e[:200])
f = [n for n, c in results if not c]
print(f"\n{len(results)-len(f)}/{len(results)} passed" + (f"; FAILED: {f}" if f else ""))
