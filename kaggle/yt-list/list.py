# List YouTube uploads (flat, no download): id | title | views | date | duration, for picking official clips.
import subprocess, sys
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "yt-dlp"], check=True)
SRC = ["https://www.youtube.com/@JioHotstar/videos", "https://www.youtube.com/@JioHotstar/shorts",
       "ytsearch25:JioHotstar Bigg Boss 20 Salman trolls body shaming shirtless", "ytsearch25:JioHotstar Bigg Boss 20 Salman chest pain prank Qazi"]
out = open("/kaggle/working/list.tsv", "w")
for s in SRC:
    r = subprocess.run([sys.executable, "-m", "yt_dlp", "--flat-playlist", "--playlist-end", "600", "--print", "%(id)s\t%(channel)s\t%(view_count)s\t%(upload_date)s\t%(duration)s\t%(title)s", s], capture_output=True, text=True)
    for line in r.stdout.splitlines(): out.write(s.split("/")[-1][:20] + "\t" + line + "\n")
    print(s, len(r.stdout.splitlines()), r.stderr[-300:], flush=True)
out.close()
