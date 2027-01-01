# Download Internet Archive items' mp4 files (serial episodes for credited 4-6 s clips). Edit IDS; push; kaggle kernels output YOUR_KAGGLE_USERNAME/ia-fetch
import os, json, urllib.request, urllib.parse
IDS = ["dli.ramayan.ep.68"]   # Itihas Day 7: Sagar Ramayan Ep 68 (Hanuman brings Sushen)
O = "/kaggle/working/ia"; os.makedirs(O, exist_ok=True)
for ident in IDS:
    m = json.loads(urllib.request.urlopen(f"https://archive.org/metadata/{ident}", timeout=60).read())
    fs = [f for f in m.get("files", []) if f["name"].lower().endswith(".mp4")]
    print(ident, [(f["name"], f.get("size")) for f in fs])
    for f in fs[:1]:
        urllib.request.urlretrieve(f"https://archive.org/download/{ident}/{urllib.parse.quote(f['name'])}", f"{O}/{ident}.mp4")
        print("OK", ident, os.path.getsize(f"{O}/{ident}.mp4"))
