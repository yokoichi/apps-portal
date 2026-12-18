"""Derive the open Anbo River corridor from the same 2023 S2 visual observation.

The image is the ENU-aligned 1024-square preview from pack_valley_sentinel.
This represents light seen from Taikoiwa on shallow water and exposed
gravel. It is not a water inventory or navigation vector. Under tree
cover, retain the original DEM fallback rather than invent a bright line.
"""
from pathlib import Path
import argparse
import numpy as np
from PIL import Image,ImageDraw,ImageFilter

# Interpreted control points from the visible pale river corridor in the
# 840-square *scene-aligned contact sheet*, not a third-party river map.
# The two separately observed stretches fade into dense canopy.
SCREEN=840
TRACKS=(
    ((19,270),(39,279),(46,300),(47,317),(60,327),(73,338),
     (77,357),(75,378),(81,391),(102,402),(126,404),(150,406),
     (172,409),(181,402),(203,405),(227,415),(247,419),(259,413),
     (278,418),(298,425),(315,440),(323,453),(332,472),(339,489),
     (337,506),(345,517),(368,521),(390,523),(397,543),(401,560),(404,577)),
    ((400,577),(407,591),(414,606),(411,622),(407,638),(407,652),
     (418,664),(423,678),(419,694),(427,712),(446,720),(461,738),(463,752),
     (458,764),(444,776),(438,788)),
)

def mul(x):return x*1024/SCREEN
def soft(a,b,x):
    v=np.clip((x-a)/(b-a),0,1)
    return v*v*(3-2*v)

def pack(visual,atlas,output,preview):
    rgb=np.asarray(Image.open(visual).convert('RGB'),dtype=np.float32)/255.
    assert rgb.shape==(1024,1024,3)
    luma=rgb@np.array([.223,.681,.096],dtype=np.float32)
    local=np.array(Image.fromarray(np.rint(luma*255).astype(np.uint8))
                   .filter(ImageFilter.GaussianBlur(5.8)),dtype=np.float32)/255.
    contrast=luma-local
    # Derive native high-frequency detail inside a loosely hand-traced
    # envelope. The matte begins and ends softly; reflectance that is
    # nearly indistinguishable from woodland does not imply open water.
    corridor=np.zeros_like(luma)
    for idx,track in enumerate(TRACKS):
        mask=Image.new('L',(1024,1024))
        d=ImageDraw.Draw(mask)
        for i in range(1,len(track)):
            a,b=track[i-1],track[i]
            keep=min(1.,i*.22,(len(track)-i)*.25)
            w=12 if idx==0 else 10
            d.line([(mul(a[0]),mul(a[1])),(mul(b[0]),mul(b[1]))],
                   fill=round(255*keep),width=w)
        w=np.array(mask.filter(ImageFilter.GaussianBlur(2.12)),dtype=np.float32)/255.
        corridor=np.maximum(corridor,w)
    channels=(rgb[:,:,0]-.83*rgb[:,:,1])+.36*rgb[:,:,2]
    bright=soft(.018,.131,contrast)*soft(.046,.176,luma)*soft(.02,.12,channels)
    openReach=np.clip(corridor*bright,0,1)
    water=Image.fromarray(np.rint(openReach*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.84))
    p=np.asarray(water,dtype=np.float32)/255.
    atlasPixels=np.asarray(Image.open(atlas).convert('RGBA')).copy()
    mineral=atlasPixels[:,:,2].astype(np.float32)/255.*.617
    packed=np.maximum(mineral,(.634+.36*p)*soft(.019,.055,p))
    atlasPixels[:,:,2]=np.rint(np.clip(packed,0,1)*255).astype(np.uint8)
    Image.fromarray(atlasPixels).save(output,format='WEBP',quality=90,method=6,exact=True)
    if preview:
        show=rgb*.80
        show=np.clip(np.maximum(p[:,:,None]*np.array([.85,.97,1.]),show),0,1)
        out=Image.fromarray(np.rint(show*255).astype(np.uint8))
        out.thumbnail((840,840));out.save(preview,quality=94)
    print('Open river / gravel facets:',int((p>.09).sum()), 'max confidence', round(float(p.max()),3))
    print('Packed terrain texture',output.stat().st_size)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    for n in ('visual','atlas','output'):p.add_argument(n,type=Path)
    p.add_argument('--preview',type=Path)
    a=p.parse_args();pack(a.visual,a.atlas,a.output,a.preview)
