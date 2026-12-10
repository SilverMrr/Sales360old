# Assemble des captures côte à côte pour les comparer
# python3 tools/montage.py sortie.png a.png b.png c.png ...
import sys
from PIL import Image

out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in files]
h = max(i.height for i in ims)
w = sum(i.width for i in ims) + 10 * (len(ims) - 1)
m = Image.new('RGB', (w, h), (40, 40, 40))
x = 0
for i in ims:
    m.paste(i, (x, 0))
    x += i.width + 10
scale = min(1, 1900 / w)
if scale < 1:
    m = m.resize((int(w * scale), int(h * scale)))
m.save(out)
