# Dérive icon-192.png et apple-touch-icon.png (180) depuis icon-512.png
# python3 tools/icons.py   (nécessite Pillow : pip install pillow)
from pathlib import Path
from PIL import Image

d = Path(__file__).resolve().parent.parent / 'assets' / 'icons'
im = Image.open(d / 'icon-512.png').convert('RGB')
im.save(d / 'icon-512.png')
im.resize((192, 192), Image.LANCZOS).save(d / 'icon-192.png')
im.resize((180, 180), Image.LANCZOS).save(d / 'apple-touch-icon.png')
print('icônes écrites dans', d)
