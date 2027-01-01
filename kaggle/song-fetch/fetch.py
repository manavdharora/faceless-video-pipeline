# Fetch a song's audio for a reel outro: yt-dlp bestaudio -> 48 kHz stereo WAV (never the 16 kHz analysis WAVs).
# Edit URLS, push with `kaggle kernels push -p kaggle/song-fetch`, then `kaggle kernels output YOUR_KAGGLE_USERNAME/song-fetch`.
# THUMBS: official video thumbnails to download as cover art (i.ytimg.com is not reachable from the cloud session).
import subprocess, sys, os, urllib.request
URLS = {"part_of_the_plan": "https://www.youtube.com/watch?v=cD4leMJ9yQY"}   # Raga x Bella - Part Of The Plan (prod. Wamp), official RAGA upload
THUMBS = {"part_of_the_plan": "cD4leMJ9yQY"}
os.makedirs("/kaggle/working/songs", exist_ok=True)
for name, vid in THUMBS.items():
    for q in ("maxresdefault", "hqdefault"):
        try: urllib.request.urlretrieve(f"https://i.ytimg.com/vi/{vid}/{q}.jpg", f"/kaggle/working/songs/{name}_thumb.jpg"); print("OK thumb", name, q); break
        except Exception as e: print("thumb", q, e)
if URLS: subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "yt-dlp"], check=True)
for name, url in URLS.items():
    src = f"/kaggle/working/songs/{name}.src"
    r = subprocess.run([sys.executable, "-m", "yt_dlp", "-f", "bestaudio", "--no-playlist", "-o", src + ".%(ext)s", "--print-to-file", "%(title)s | %(duration)s s | %(channel)s", f"/kaggle/working/songs/{name}.info.txt", url])
    files = [f for f in os.listdir("/kaggle/working/songs") if f.startswith(name + ".src.")]
    if r.returncode or not files: print("FAILED", name, r.returncode); continue
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"/kaggle/working/songs/{files[0]}", "-ar", "48000", "-ac", "2", f"/kaggle/working/songs/{name}.wav"], check=True)
    os.remove(f"/kaggle/working/songs/{files[0]}"); print("OK", name, open(f"/kaggle/working/songs/{name}.info.txt").read())
