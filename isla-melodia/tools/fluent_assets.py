#!/usr/bin/env python3
"""Prepara las ilustraciones 3D de Fluent Emoji (Microsoft, licencia MIT) que usa el juego.

Uso:
  npm pack @lobehub/fluent-emoji-3d@1.1.0 && tar -xzf lobehub-fluent-emoji-3d-1.1.0.tgz
  python3 tools/fluent_assets.py package/assets

Busca todos los emojis de src/*.js, copia sus imágenes reducidas a static/fe/
y genera src/fe-list.js con la lista de imágenes disponibles.
"""
import sys, pathlib, json
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'static' / 'fe'
SIZE, QUALITY = 128, 82

def is_emoji_start(c):
    o = ord(c)
    return (o >= 0x1F000 or 0x2600 <= o <= 0x27BF or 0x2B00 <= o <= 0x2BFF or 0x2300 <= o <= 0x23FF
            or o in (0x2934, 0x2935, 0x3030, 0x303D, 0x3297, 0x3299, 0x203C, 0x2049))

def find_emojis(text):
    out, i = set(), 0
    while i < len(text):
        if not is_emoji_start(text[i]):
            i += 1; continue
        j = i + 1
        while j < len(text):
            o = ord(text[j])
            if o == 0xFE0F or 0x1F3FB <= o <= 0x1F3FF: j += 1
            elif o == 0x200D and j + 1 < len(text): j += 2
            else: break
        out.add(text[i:j]); i = j
    return out

def candidates(e):
    code = '-'.join(f'{ord(c):x}' for c in e)
    bare = '-'.join(f'{ord(c):x}' for c in e if ord(c) != 0xFE0F)
    return [code, bare, bare + '-fe0f']

def main(assets):
    assets = pathlib.Path(assets)
    text = ''.join(p.read_text() for p in SRC.glob('*.js') if p.name != 'fe-list.js')
    OUT.mkdir(parents=True, exist_ok=True)
    found, missing = [], []
    for e in sorted(find_emojis(text)):
        name = next((c for c in candidates(e) if (assets / f'{c}.webp').exists()), None)
        if not name:
            missing.append(e); continue
        im = Image.open(assets / f'{name}.webp').convert('RGBA').resize((SIZE, SIZE), Image.LANCZOS)
        im.save(OUT / f'{name}.webp', 'WEBP', quality=QUALITY, method=6)
        found.append(name)
    (SRC / 'fe-list.js').write_text('/* Generado por tools/fluent_assets.py: ilustraciones Fluent Emoji 3D disponibles */\n'
                                    f'const FE_FILES = new Set({json.dumps(sorted(set(found)))});\n')
    total = sum(f.stat().st_size for f in OUT.glob('*.webp'))
    print(f'{len(found)} imágenes · {total // 1024} KB · sin imagen: {" ".join(missing) or "ninguno"}')

if __name__ == '__main__':
    main(sys.argv[1])
