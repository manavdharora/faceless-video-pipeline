# Serial clips from public hosts that need no bot-check workaround (28 Nov 2026): Internet Archive (direct files) and Dailymotion.
# Prints candidates, downloads the best few (<=720p) to /kaggle/working/clips. Edit QUERIES per episode.
import subprocess, sys, os, json, urllib.request, urllib.parse
O = "/kaggle/working/clips"; os.makedirs(O, exist_ok=True)
QUERIES = ["ramayan ahilya", "ramayan episode 5 ramanand sagar", "ramayan 1987 episode 5", "ahalya uddhar ramayan"]
UA = {"User-Agent": "Mozilla/5.0 (clip-fetch)"}
def get(url):
    return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
found = []
# --- Internet Archive
for q in QUERIES:
    try:
        u = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode({"q": f"({q}) AND mediatype:movies", "fl[]": ["identifier", "title"], "rows": 15, "output": "json"}, doseq=True)
        for d in get(u)["response"]["docs"]: found.append(("ia", d["identifier"], d.get("title", "")))
    except Exception as e: print("IA search", q, e)
seen = set(); ia = [f for f in found if not (f[1] in seen or seen.add(f[1]))]
print("== Internet Archive candidates"); [print(" ", i, "|", t[:120]) for _, i, t in ia]
# --- Dailymotion
dm = []
for q in QUERIES:
    try:
        u = "https://api.dailymotion.com/videos?" + urllib.parse.urlencode({"search": q, "fields": "id,title,duration,owner.screenname,views_total", "limit": 15, "sort": "relevance"})
        for v in get(u)["list"]: dm.append(v)
    except Exception as e: print("DM search", q, e)
seen = set(); dm = [v for v in dm if not (v["id"] in seen or seen.add(v["id"]))]
print("== Dailymotion candidates"); [print(" ", v["id"], "|", v.get("duration"), "s |", v.get("owner.screenname"), "|", v.get("views_total"), "|", v["title"][:110]) for v in dm]
json.dump({"ia": ia, "dm": dm}, open(f"{O}/candidates.json", "w"), ensure_ascii=False, indent=1)
# --- download: IA items whose title mentions episode 5 / ahilya; DM videos mentioning ahilya/ahalya, 3-50 min
def ia_files(ident):
    m = get(f"https://archive.org/metadata/{ident}")
    return [f for f in m.get("files", []) if f["name"].lower().endswith(".mp4")]
pick_ia = [i for _, i, t in ia if any(k in (i + t).lower() for k in ("ahil", "ahal", "episode 5", "episode-5", "ep 5", "ep05", "e05", "epi 5"))][:2]
for ident in pick_ia:
    try:
        fs = sorted(ia_files(ident), key=lambda f: int(f.get("size", 0) or 0))
        print("IA files", ident, [(f["name"], f.get("size")) for f in fs][:12])
        want = [f for f in fs if any(k in f["name"].lower() for k in ("05", "ep5", "episode 5", "ahil", "ahal"))] or fs[:1]
        f = want[0]; url = f"https://archive.org/download/{ident}/{urllib.parse.quote(f['name'])}"
        dst = f"{O}/ia_{ident[:40]}.mp4"; urllib.request.urlretrieve(url, dst); print("OK IA", ident, f["name"], os.path.getsize(dst))
    except Exception as e: print("IA dl", ident, e)
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "yt-dlp"], check=True)
pick_dm = [v for v in dm if any(k in v["title"].lower() for k in ("ahil", "ahal", "अहिल", "अहल")) and 120 <= (v.get("duration") or 0) <= 3000][:3]
for v in pick_dm:
    r = subprocess.run([sys.executable, "-m", "yt_dlp", "-f", "b[height<=720]/bv*[height<=720]+ba", "--merge-output-format", "mp4", "-o", f"{O}/dm_{v['id']}.%(ext)s",
                        f"https://www.dailymotion.com/video/{v['id']}"], capture_output=True, text=True)
    print("DM", v["id"], "rc", r.returncode, r.stderr[-300:])
print(sorted(os.listdir(O)))
