#!/usr/bin/env python3
"""Construye Isla Melodía.
- dist/        -> web instalable (PWA) lista para subir a Netlify u otro hosting.
- artifact.html -> versión de una sola página para vista previa en claude.ai.
"""
import pathlib, shutil, hashlib

ROOT = pathlib.Path(__file__).parent
src, static, dist = ROOT / 'src', ROOT / 'static', ROOT / 'dist'

css = (src / 'styles.css').read_text()
js = '\n'.join((src / f).read_text() for f in ('fe-list.js', 'content.js', 'game.js', 'runner.js'))
# ---------- Compatibilidad con móviles antiguos (Chrome 70+, Android 7+) ----------
import re, subprocess
ESBUILD = ROOT / 'node_modules' / '.bin' / 'esbuild'

def split_args(t):
    out, depth, cur = [], 0, ''
    for ch in t:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0:
            out.append(cur.strip()); cur = ''
        else:
            cur += ch
    out.append(cur.strip())
    return out

def mix_fallback(value):
    """color-mix() no existe antes de Chrome 111: se aproxima con el color dominante."""
    while 'color-mix(' in value:
        i = value.index('color-mix('); j = i + len('color-mix('); depth = 1
        while depth:
            depth += {'(': 1, ')': -1}.get(value[j], 0); j += 1
        args = split_args(value[i + len('color-mix('):j - 1])
        a, b = args[1], args[2]
        m = re.match(r'(.*?)\s+(\d+)%$', a)
        col, pct = (m.group(1), int(m.group(2))) if m else (a, 50)
        b = re.sub(r'\s+\d+%$', '', b)
        value = value[:i] + (col if pct >= 50 else b) + value[j:]
    return value

def css_fallbacks(text):
    def rep(m):
        prop, val, end = m.group(1), m.group(2), m.group(3)
        return f'{prop}: {mix_fallback(val)}; {prop}: {val}{end}'
    return re.sub(r'([\w-]+)\s*:\s*([^;{}]*color-mix\([^;{}]*?)(;|(?=\}))', rep, text)

def esbuild(code, loader):
    if not ESBUILD.exists():
        print('AVISO: falta esbuild (npm install); se publica sin adaptar a móviles antiguos')
        return code
    r = subprocess.run([str(ESBUILD), f'--loader={loader}', '--target=chrome70', '--charset=utf8', '--log-level=error'],
                       input=code, capture_output=True, text=True, check=True)
    return r.stdout

css = esbuild(css_fallbacks(css), 'css')
js = esbuild(js, 'js')

body = (src / 'index.html').read_text().replace('/*__CSS__*/', css).replace('/*__JS__*/', js)

version = hashlib.sha1(body.encode()).hexdigest()[:8]

# En la web instalable, lo que va antes de <div id="app"> (título, manifest, iconos,
# metas y estilos) tiene que ir en <head>: si no, Chrome no ve el manifest y no ofrece instalarla como app.
cut = body.index('<div id="app">')
head_part, body_part = body[:cut], body[cut:]
full = f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>:root{{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
{head_part}</head>
<body>
{body_part}
</body>
</html>
"""

if dist.exists():
    shutil.rmtree(dist)
dist.mkdir()
(dist / 'index.html').write_text(full)
fe_files = sorted(p.name for p in (static / 'fe').glob('*.webp'))
for f in static.iterdir():
    if f.name == 'sw.js':
        extra = ''.join(f", './fe/{n}'" for n in fe_files)
        (dist / 'sw.js').write_text(f.read_text().replace('__VERSION__', version).replace("'./icon-512.png']", "'./icon-512.png'" + extra + "]"))
    elif f.is_dir():
        shutil.copytree(f, dist / f.name)
    else:
        shutil.copy(f, dist / f.name)
(ROOT / 'artifact.html').write_text(body)
print(f'OK · versión {version} · {len(full)//1024} KB + {len(fe_files)} ilustraciones')
