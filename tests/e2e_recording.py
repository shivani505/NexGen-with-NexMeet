"""Browser-recording test: host auto-records a class with a student, then we inspect the saved file."""
import json, os, subprocess, time, requests, psycopg
from datetime import datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
B="http://127.0.0.1:5000"; res=[]
def ok(n,c,x=""): res.append(bool(c)); print(("PASS " if c else "FAIL ")+n+(f"  [{x}]" if x else ""),flush=True)
a=requests.Session(); a.post(B+"/login/admin",data={"username":"admin","password":"admin123"})
n=datetime.now(ZoneInfo("Asia/Kolkata"))
SID=a.post(B+"/api/data/sessions",json={"topic":"Recording check","batch_id":1,"trainer_id":1,"date":n.strftime("%Y-%m-%d"),"time":"11:58 PM","duration":"23:00","status":"Scheduled","auto_record":"true"}).json()["item"]["id"]
with psycopg.connect("postgresql://postgres:postgres@localhost:5432/lms") as c:
    c.execute("UPDATE records SET payload = jsonb_set(payload,'{time}','\"12:01 AM\"') WHERE entity='sessions' AND id=%s",(SID,))
def login(pg,role,u,p):
    pg.goto(f"{B}/login/{role}"); pg.fill('input[name=username]',u); pg.fill('input[name=password]',p); pg.press('input[name=password]','Enter'); pg.wait_for_timeout(2500)
try:
  with sync_playwright() as p:
    br=p.chromium.launch(args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--autoplay-policy=no-user-gesture-required","--no-sandbox"])
    mk=lambda: br.new_context(permissions=["camera","microphone"],viewport={"width":1280,"height":760})
    hc,sc=mk(),mk(); h,s=hc.new_page(),sc.new_page()
    login(h,"trainer","trainer","trainer123"); login(s,"student","aravind.iyer@gmail.com","student123")
    for pg in (h,s):
        pg.goto(f"{B}/live-session/{SID}"); pg.wait_for_selector(".nm-pre-form",timeout=45000); pg.wait_for_timeout(1500); pg.click(".nm-pre .nm-btn"); pg.wait_for_selector(".nm-room",timeout=60000)
    h.wait_for_selector(".nm-chip.rec:visible",timeout=60000); ok("auto-record started in host's browser (no Docker)",True)
    s.wait_for_selector(".nm-chip.rec:visible",timeout=60000); ok("student sees the Recording indicator",True)
    ok("host meeting is full screen",h.evaluate("!!document.fullscreenElement"))
    time.sleep(15)
    h.click('button[aria-label="Record this class"]'); h.wait_for_selector(".nm-toast:has-text('Recording saved')",timeout=90000); ok("host stopped and saved the recording",True)
    time.sleep(7)
    sess=[x for x in a.get(B+"/api/data/sessions").json() if x["id"]==SID][0]
    part=[q for q in sess.get("recording_parts",[]) if q.get("mode")=="browser"][0]
    ok("part ready + playback url set",part["status"]=="ready" and sess.get("recording_url")==f"/recordings/play/{SID}",part["status"])
    path="/tmp/rec/"+part["file"]
    pr=json.loads(subprocess.run(["ffprobe","-v","error","-show_entries","stream=codec_type:format=duration,size","-of","json",path],capture_output=True,text=True).stdout)
    kinds=sorted(x["codec_type"] for x in pr["streams"]); dur=float(pr["format"]["duration"])
    ok("saved file has video + audio",kinds==["audio","video"],str(kinds)); ok("saved file has real duration",dur>10,f"{dur:.1f}s, {int(pr['format']['size'])//1024} KB")
    subprocess.run(["ffmpeg","-y","-loglevel","error","-ss","8","-i",path,"-frames:v","1","/tmp/shots/rec_frame.png"])
    s.goto(f"{B}/recordings/play/{SID}"); s.wait_for_selector("#recPlayer",timeout=30000); s.wait_for_function("document.getElementById('recPlayer').readyState>=2",timeout=45000); ok("student's browser plays the recording",True)
    br.close()
except Exception:
    import traceback; traceback.print_exc(); ok("UNEXPECTED EXCEPTION",False)
print(f"{sum(res)}/{len(res)} passed")
