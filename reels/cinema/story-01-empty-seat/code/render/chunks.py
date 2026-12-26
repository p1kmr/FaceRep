# Draws the film without its words, a second at a time, several at once; a second that is already there is kept:
#   python3 render/chunks.py out/parts [first second] [last second]
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
out, a, b = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0, int(sys.argv[3]) if len(sys.argv) > 3 else 30
os.makedirs(out, exist_ok=True)
bad = []
def one(s):
    f = f'{out}/s{s:02d}.mp4'
    if os.path.exists(f): return
    r = subprocess.run(['node', '--no-warnings', 'render/film.mjs', '--mp4', '--bare', f'--from={s}', f'--to={s + 1}', '--w=1080', '--threads=1', '--crf=7', '--preset=veryfast', f'--out={out}', f'--name=_{s:02d}.mp4'], capture_output=True, text=True)
    if r.returncode == 0: os.rename(f'{out}/_{s:02d}.mp4', f); print(r.stdout.strip().splitlines()[-1], flush=True)
    else: print('FAILED', s, r.stderr[-600:], flush=True); bad.append(s)
with ThreadPoolExecutor(min(8, max(2, os.cpu_count() or 4))) as p: list(p.map(one, range(a, b)))
sys.exit(1 if bad else 0)
