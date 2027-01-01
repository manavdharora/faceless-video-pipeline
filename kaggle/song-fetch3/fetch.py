# Tapri ep11 song of the day (owner, 13 Dec 2026): THANK GOD (feat. aleemrk) - Umair, aleemrk (ROCKSTAR WITHOUT A GUITAR, 2024).
# Song audio for a Tapri outro from public music hosts without bot walls (SoundCloud, JioSaavn, Dailymotion), 2 Dec 2026.
# YouTube downloads are bot-blocked from Kaggle and the cloud. Edit Q / NAME.
import subprocess, sys, os, json, urllib.request, urllib.parse
Q = "Thank God Umair aleemrk"; NAME = "thank_god"; MUST = ["thank god"]
O = "/kaggle/working/songs"; os.makedirs(O, exist_ok=True)
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "yt-dlp"], check=True)
UA = {"User-Agent": "Mozilla/5.0"}
def ok(title): return all(m in (title or "").lower() for m in MUST)
def ytdlp(url, tag):
    r = subprocess.run([sys.executable, "-m", "yt_dlp", "-f", "bestaudio", "-x", "--audio-format", "wav", "-o", f"{O}/{NAME}_{tag}.%(ext)s",
                        "--print-to-file", "%(title)s | %(uploader)s | %(duration)s s | %(webpage_url)s", f"{O}/{NAME}_{tag}.info.txt", url], capture_output=True, text=True)
    print(tag, "rc", r.returncode, r.stderr[-300:], flush=True); return r.returncode == 0
got = False
# 1 SoundCloud search (yt-dlp scsearch)
r = subprocess.run([sys.executable, "-m", "yt_dlp", "--flat-playlist", "-J", f"scsearch8:{Q}"], capture_output=True, text=True)
try:
    for e in json.loads(r.stdout).get("entries", []):
        print("SC", e.get("title"), "|", e.get("uploader"), "|", e.get("url"))
        if not got and ok(e.get("title")) and (e.get("uploader") or "").strip().lower() == "umair": got = ytdlp(e["url"], "sc")   # the artist's own upload only, no re-uploads
except Exception as ex: print("SC search failed", ex, r.stderr[-300:])
# 2 JioSaavn public search
try:
    u = "https://www.jiosaavn.com/api.php?" + urllib.parse.urlencode({"__call": "autocomplete.get", "_format": "json", "_marker": "0", "cc": "in", "includeMetaTags": "1", "query": Q})
    d = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read())
    for s in (d.get("songs", {}) or {}).get("data", []):
        print("JS", s.get("title"), "|", s.get("description"), "|", s.get("url"))
        if not got and ok(s.get("title")): got = ytdlp(s["url"], "js")
except Exception as ex: print("JioSaavn failed", ex)
# 3 Dailymotion
try:
    u = "https://api.dailymotion.com/videos?" + urllib.parse.urlencode({"search": Q, "fields": "id,title,duration,owner.screenname", "limit": 10})
    for v in json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read())["list"]:
        print("DM", v["id"], v["title"], v.get("owner.screenname"), v.get("duration"))
        if not got and ok(v["title"]): got = ytdlp(f"https://www.dailymotion.com/video/{v['id']}", "dm")
except Exception as ex: print("DM failed", ex)
print("GOT", got, os.listdir(O))
