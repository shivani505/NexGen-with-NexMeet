@echo off
python -m pip install -r requirements.txt
if exist livekit\livekit-server.exe start "NexMeet Server" /D livekit livekit-server.exe --config livekit-dev.yaml
python app.py
pause
