# Fetch short serial clips for an Itihas Short (28 Nov 2026: Day 6 Ahalya, Tilak's official Ramanand Sagar "Ramayan" uploads).
# yt-dlp <=720p mp4 (H.264 + AAC). Push: kaggle kernels push -p kaggle/clip-fetch ; then kaggle kernels output YOUR_KAGGLE_USERNAME/clip-fetch -p <dir>
# YouTube downloads are blocked from the cloud session's proxy, hence Kaggle. Credit the source on screen; keep clips short (Content ID).
import subprocess, sys, os
VIDS = {"tilak_ahalya_katha": "wuFMKEO_pPg",   # Tilak: "रामायण कथा - श्री राम ने कैसे किया अहिल्या का उद्धार" (7 min extract of EP 5)
        "tilak_ep05_p3": "ZB_CRPrAYcU"}        # Tilak: "श्री राम द्वारा अहिल्या का उद्धार | Ramayan | EP 05 Part 03" (11 min)
O = "/kaggle/working/clips"; os.makedirs(O, exist_ok=True)
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "yt-dlp"], check=True)
for name, vid in VIDS.items():
    r = subprocess.run([sys.executable, "-m", "yt_dlp", "-f", "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720]", "--merge-output-format", "mp4", "--no-playlist",
                        "-o", f"{O}/{name}.%(ext)s", "--print-to-file", "%(title)s | %(duration)s s | %(channel)s | %(width)sx%(height)s", f"{O}/{name}.info.txt",
                        f"https://www.youtube.com/watch?v={vid}"], capture_output=True, text=True)
    print(name, "rc", r.returncode, r.stdout[-400:], r.stderr[-800:], flush=True)
print(os.listdir(O))
