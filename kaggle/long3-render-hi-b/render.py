# Render long-form #3 (Vibhishana) frames on Kaggle: node + Chrome for Testing + ffmpeg, then tools/capture.mjs video for a time range.
# TEST mode renders 3 s with GPU GL first, then SwiftShader, and prints s/frame for each.
import subprocess, os, json, glob, shutil, time, urllib.request
W = "/kaggle/working"; os.chdir(W)
def sh(c, check=True): print("+", c[:160], flush=True); return subprocess.run(c, shell=True, check=check, capture_output=False)
sh("apt-get update -qq >/dev/null 2>&1", check=False)
for pk in "ffmpeg libnss3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2 libxfixes3 libasound2 libpango-1.0-0 libcairo2 libcups2 libdrm2 libxshmfence1 libgtk-3-0 fonts-liberation".split():
    sh(f"apt-get install -y -qq {pk} >/dev/null 2>&1 || apt-get install -y -qq {pk}t64 >/dev/null 2>&1 || echo MISSING {pk}", check=False)
if not os.path.exists("node"):
    sh("curl -sL https://nodejs.org/dist/v22.11.0/node-v22.11.0-linux-x64.tar.xz | tar xJ && mv node-v22.11.0-linux-x64 node")
meta = json.load(urllib.request.urlopen("https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions-with-downloads.json"))
url = [d["url"] for d in meta["channels"]["Stable"]["downloads"]["chrome"] if d["platform"] == "linux64"][0]
sh(f"curl -sL -o chrome.zip {url} && unzip -q -o chrome.zip")
CHROME = glob.glob(f"{W}/chrome-linux64/chrome")[0]
src = glob.glob("/kaggle/input/**/index.html", recursive=True)[0]; proj = os.path.dirname(src)
shutil.copytree(proj, f"{W}/proj", dirs_exist_ok=True)
if "scoreBg" not in open(f"{W}/proj/src/film.js").read(): print("STALE dataset: old code, aborting", flush=True); raise SystemExit(1)
sh(f"{CHROME} --version; ldd {CHROME} | grep 'not found' | head -20; ls -la /dev/shm | head -2", check=False)
sh(f"timeout 20 {CHROME} --headless=new --no-sandbox --disable-dev-shm-usage --dump-dom about:blank 2>&1 | tail -15", check=False)
env = dict(os.environ, PATH=f"{W}/node/bin:" + os.environ["PATH"], CHROME=CHROME)
JOB = {"lang": "hi", "chunks": [["c13", 325, 350], ["c14", 350, 375], ["c15", 375, 400], ["c16", 400, 425]], "gl": "swiftshader"}
if JOB.get("test"):
    for name, extra in (("gpu", {}), ("swiftshader", {"SOFTWARE_GL": "1"})):
        t0 = time.time(); r = subprocess.run(f"cd {W}/proj && node tools/capture.mjs video {W}/test_{name}.mp4 100 103", shell=True, env={**env, "QS": "&lang=hi", "CHROME_LOG": "1", **extra}, capture_output=True, text=True)
        print(name, "rc", r.returncode, round(time.time() - t0, 1), "s total for 90 frames", r.stdout[-300:], r.stderr[-600:], flush=True)
else:
    # JOB = {"lang": "hi", "chunks": [[name, a, b], ...], "gl": "gpu"|"swiftshader", "proj": "short"|None}
    os.makedirs(f"{W}/chunks", exist_ok=True)
    extra = {"SOFTWARE_GL": "1"} if JOB.get("gl") == "swiftshader" else {}
    for name, a, b in JOB["chunks"]:
        t0 = time.time()
        r = subprocess.run(f"cd {W}/proj && node tools/capture.mjs video {W}/chunks/{name}.mp4 {a} {b}", shell=True, env={**env, "QS": f"&lang={JOB['lang']}", "MIX": "none", **extra}, capture_output=True, text=True)
        print(name, a, b, "rc", r.returncode, round(time.time() - t0, 1), "s", r.stderr[-300:], flush=True)
sh(f"rm -rf {W}/chrome-linux64 {W}/chrome.zip {W}/node {W}/proj {W}/test_*.mp4", check=False)
print("ALL DONE", flush=True)
