#!/usr/bin/env python3
"""Construye Isla Melodía.
- dist/        -> web instalable (PWA) lista para subir a Netlify u otro hosting.
- artifact.html -> versión de una sola página para vista previa en claude.ai.
"""
import pathlib, shutil, hashlib

ROOT = pathlib.Path(__file__).parent
src, static, dist = ROOT / 'src', ROOT / 'static', ROOT / 'dist'

css = (src / 'styles.css').read_text()
js = '\n'.join((src / f).read_text() for f in ('content.js', 'game.js', 'runner.js'))
body = (src / 'index.html').read_text().replace('/*__CSS__*/', css).replace('/*__JS__*/', js)

version = hashlib.sha1(body.encode()).hexdigest()[:8]

full = f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>:root{{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
</head>
<body>
{body}
</body>
</html>
"""

if dist.exists():
    shutil.rmtree(dist)
dist.mkdir()
(dist / 'index.html').write_text(full)
for f in static.iterdir():
    if f.name == 'sw.js':
        (dist / 'sw.js').write_text(f.read_text().replace('__VERSION__', version))
    else:
        shutil.copy(f, dist / f.name)
(ROOT / 'artifact.html').write_text(body)
print(f'OK · versión {version} · {len(full)//1024} KB')
