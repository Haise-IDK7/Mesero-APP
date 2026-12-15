"""Prepare offline thumbnails and a contact sheet for review."""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen, Request
from pathlib import Path
import io, json
from PIL import Image, ImageOps, ImageDraw

sheet = Image.new('RGB', (700, 800), 'white')
def get(pair):
    i, urls = pair
    for url in urls:
        try:
            with urlopen(Request(url, headers={'User-Agent':'Mozilla/5.0'}), timeout=6) as f:
                photo = Image.open(io.BytesIO(f.read(10000000)))
            if min(photo.size)<100 or photo.width*photo.height>25000000:
                continue
            thumb = ImageOps.fit(photo.convert('RGB'), (208,208))
            thumb.save(f'assets/{i}.jpg',quality=83)
            sheet.paste(thumb.resize((95,95)),(i%7*100,i//7*125))
            return f'{i} {url}'
        except Exception:
            continue
    return f'{i} sin foto'
with ThreadPoolExecutor(8) as pool:
    refs=list(pool.map(get, enumerate(json.loads(Path('images.json').read_text()))))
for i in range(len(refs)):
    ImageDraw.Draw(sheet).text((i%7*100,i//7*125+97),str(i),fill='black')
sheet.save('muestra.jpg')
Path('referencias.txt').write_text('\n'.join(refs))
print([r for r in refs if r.endswith('sin foto')])
