# Fetch reference / clip videos: yt-dlp best MP4 (<=1080p, audio merged) + info.json (title, channel, view_count).
# Edit URLS (name -> (url, section or None)), push with `kaggle kernels push -p kaggle/ref-fetch`, then `kaggle kernels output YOUR_KAGGLE_USERNAME/ref-fetch`.
# A section like "*0-360" downloads only that part (seconds), for long full episodes.
import subprocess, sys, os, json
URLS = {  # Tapri ep10 v2: the season's viral moments (official JioHotstar / COLORS uploads)
  "v_teaser": ("https://www.youtube.com/watch?v=Y4LMkcuyfVU", None),
  "v_trolls1": ("https://www.youtube.com/watch?v=VzWclxJsmK0", None),
  "v_trolls2": ("https://www.youtube.com/watch?v=7oTMkhHxBUQ", None),
  "v_prank": ("https://www.youtube.com/watch?v=fV07Exbca1o", "*0-900"),
  "v_proof": ("https://www.youtube.com/watch?v=msvAk_YR1mg", "*400-1500"),
}
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "yt-dlp"], check=True)
OUT = "/kaggle/working/refs"; os.makedirs(OUT, exist_ok=True)
for name, (url, sec) in URLS.items():
    cmd = [sys.executable, "-m", "yt_dlp", "-f", "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b", "--merge-output-format", "mp4",
           "--no-playlist", "--write-info-json", "-o", f"{OUT}/{name}.%(ext)s", url]
    if sec: cmd[3:3] = ["--download-sections", sec]
    r = subprocess.run(cmd)
    info = f"{OUT}/{name}.info.json"
    if os.path.exists(info):
        j = json.load(open(info)); json.dump({k: j.get(k) for k in ("title", "channel", "uploader_id", "view_count", "upload_date", "duration")}, open(f"{OUT}/{name}.meta.json", "w"), ensure_ascii=False); os.remove(info)
    print("OK" if r.returncode == 0 else "FAILED", name, flush=True)
