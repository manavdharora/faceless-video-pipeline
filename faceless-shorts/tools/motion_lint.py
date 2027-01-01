"""Motion-design lint: Bang Motion's mechanically checkable anti-slideshow rules, applied to our shot code.

  python tools/motion_lint.py <project>        (reads <project>/src/shots.js)

Source: ~/.claude/skills/bang-motion (SKILL.md "Larangan struktural", references/anti-ppt.md, kartun-panggung.md).
Rules (FAIL = fix before render, WARN = say why):
  camera   FAIL  no keyframed camera (camK) or full-bleed footage: a fixed stage with a few % zoom reads as slides
           WARN  any camera zoom below 1.08 ("a miniature is a slide") or above 1.95; fewer than half the scenes reach a close-up (>= 1.35)
  text     WARN  font sizes under 30 px on the 1080-wide frame (unreadable on phones)
  levels   WARN  a scene that stacks title board + citation plaque + stamp/quote (3 text levels; max 2)
  cuts     WARN  every scene change uses the same crossfade (template transitions)
"""
import re, sys, pathlib

proj = pathlib.Path(sys.argv[1]); src = (proj / 'src' / 'shots.js').read_text(encoding='utf-8')
res = []
def rule(level, ok, name, detail): res.append(('PASS' if ok else level, name, detail))

camk = re.findall(r'camK\s*=\s*(\[\[.*?\]\]);', src)
fullbleed = 'fullbleed' in src
zooms = [float(z) for c in camk for z in re.findall(r'\[[^\[\]]*?,\s*([0-9.]+)\s*,\s*[0-9.]+\s*,\s*[0-9.]+\]', c)]
n_shots = len(re.findall(r"\bshot\('|\bseq\(\d", src))
rule('FAIL', bool(camk) or fullbleed, 'camera', f'{len(camk)} scenes with keyframed camera, full-bleed footage: {fullbleed}')
if camk:
    bad = [z for z in zooms if z < 1.08 or z > 1.95]
    rule('WARN', not bad, 'camera range', f'zooms {min(zooms):.2f}–{max(zooms):.2f}; out of 1.08–1.95: {bad[:6]}')
    close = sum(1 for c in camk if any(float(z) >= 1.35 for z in re.findall(r',\s*([0-9.]+)\s*,\s*[0-9.]+\s*,\s*[0-9.]+\]', c)))
    rule('WARN', close >= max(1, len(camk) // 2), 'close-ups', f'{close}/{len(camk)} scenes reach a close-up (>= 1.35)')

small = sorted({int(m) for m in re.findall(r'(?:size:\s*|font = `?[\'"]?\d{3}\s)(\d{2})(?:px)?', src) if int(m) < 30} |
               {int(m) for m in re.findall(r"'\d{3} (\d{2})px", src) if int(m) < 30})
rule('WARN', not small, 'text size', f'sizes under 30 px: {small}' if small else 'all text >= 30 px')

blocks = re.split(r"\n  // =+ ", src)
heavy = []
for b in blocks:
    m = re.match(r'(\d+ \w+)', b)
    lv = sum(bool(re.search(p, b)) for p in (r'\bB\(g', r'\bC\(g|K\.cite', r'\bstamp\(g|quote\('))
    if m and lv >= 3: heavy.append(m.group(1))
rule('WARN', not heavy, 'text levels', f'scenes with board + plaque + stamp: {heavy}' if heavy else 'max 2 text levels per scene')

xfs = set(re.findall(r'xf:\s*([0-9.]+)', src))
rule('WARN', len(xfs) >= 2 or fullbleed, 'cuts', f'transition variants: {sorted(xfs) or ["default crossfade only"]}')

print(f'# Motion lint: {proj.name}')
for lvl, name, d in res: print(f'{lvl:4}  {name}: {d}')
f = sum(r[0] == 'FAIL' for r in res); print('RESULT', 'FAIL' if f else 'PASS', f'({f} fail, {sum(r[0] == "WARN" for r in res)} warn)')
sys.exit(1 if f else 0)
