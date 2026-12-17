# Offline orthographic rasterization of the actual Three.js model geometry.
from PIL import Image, ImageDraw
from pathlib import Path
import json,sys
src=Path(sys.argv[1] if len(sys.argv)>1 else 'preview-data'); out=Path('public/studio-thumbnails');out.mkdir(parents=True,exist_ok=True)
for f in src.glob('*.json'):
    ts=json.loads(f.read_text()); pts=[p for t in ts for p in t[0]]; xs,ys=zip(*pts); scale=min(310/(max(xs)-min(xs)),242/(max(ys)-min(ys))); cx=(min(xs)+max(xs))/2; cy=(min(ys)+max(ys))/2
    im=Image.new('RGB',(384,300),'#f0ece5');draw=ImageDraw.Draw(im,'RGBA')
    for ps,_,col,opacity in ts:
        color=tuple(int(col[i:i+2],16) for i in (0,2,4))+(round(255*opacity),)
        draw.polygon([(192+(x-cx)*scale,150-(y-cy)*scale) for x,y in ps],fill=color)
    im.resize((192,150),Image.Resampling.LANCZOS).save(out/(f.stem+'.png'),optimize=True)
