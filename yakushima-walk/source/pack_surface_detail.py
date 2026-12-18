"""Produce credit-compatible measured-height rock/bark/soil surfaces.
Inputs: the original 1k Poly Haven JPG maps for the six already credited scans.
The dim AO belongs to crevices in the material, not to a world light direction.
"""
from pathlib import Path
from hashlib import sha256
import argparse
import numpy as np
from PIL import Image

p=argparse.ArgumentParser()
p.add_argument('--photos',type=Path,required=True)
p.add_argument('--maps',type=Path,required=True)
p.add_argument('--out',type=Path,required=True)
a=p.parse_args()
size=672
slots=[
 ('rock_pitted_mossy',.82,(.94,.997,1.05), .90, .61),
 ('mossy_rock',.27,(.99,1.00,1.016), .96, .70),
 ('chinese_cedar_bark',.21,(1.13,1.079,.992), .98, .78),
 ('forest_floor',.26,(.685,.679,.66), .92, .80),
 ('forrest_ground_01',.46,(.80,.815,.78), .92, .78),
 ('moss_wood',.57,(.933,.925,.90), .88, .72),
]
base=Image.new('RGB',(size*3,size*2))
relief=Image.new('RGBA',(size*3,size*2))
def read(file,mode):
    im=Image.open(file).convert(mode)
    return np.asarray(im.resize((size,size),Image.Resampling.LANCZOS),dtype=np.float32)/255.
def pack(tex,mode):
    return Image.fromarray(np.rint(np.clip(tex,0,1)*255).astype('uint8'),mode)

for i,(name,desat,gain,intensity,typical) in enumerate(slots):
    location=((i%3)*size,(i//3)*size)
    tex=read(a.photos/(name+'_Diffuse.jpg'),'RGB')
    lu=tex@np.array([.269,.67,.061])
    occlusion=read(a.maps/(name+'_AO.jpg'),'L')
    tex=(tex*(1-desat)+lu[:,:,None]*desat)*np.array(gain)
    tex*= (.64+.36*np.power(occlusion,.65))[:,:,None]
    h=read(a.photos/(name+'_nor_gl.jpg'),'RGB')
    rough=read(a.maps/(name+'_Rough.jpg'),'L')
    height=read(a.maps/(name+'_Displacement.jpg'),'L')
    p10,p90=np.percentile(height,[10,90])
    height=np.clip((height-p10)/max(.09,p90-p10),0,1)
    # Height encodes larger facets, not per-pixel gravel pores. Preserve
    # the fine normal map while the far smaller alpha plate drives relief.
    plate=Image.fromarray(np.rint(height*255).astype('uint8')).resize((224,224),Image.Resampling.BOX)
    plate=np.rint(np.rint(np.asarray(plate,dtype=np.float32)*31/255)*(255/31)).astype('uint8')
    height=np.asarray(Image.fromarray(plate).resize((size,size),Image.Resampling.NEAREST),dtype=np.float32)/255.
    # Keep alpha always substantial: Canvas correctly unpremultiplies
    # the neighboring normal/roughness bytes.
    normals=np.dstack([.5+(h[:,:,0]-.5)*intensity,.5+(h[:,:,1]-.5)*intensity,
        np.clip(.48*rough+.52*typical,.27,.97),.46+height*.49])
    base.paste(pack(tex,'RGB'),location)
    relief.paste(pack(normals,'RGBA'),location)
a.out.mkdir(parents=True,exist_ok=True)
for name,img,quality in [('surface-hd.webp',base,81),('relief-hd.webp',relief,74)]:
    dst=a.out/name
    img.save(dst,format='WEBP',quality=quality,method=6)
    b=dst.read_bytes()
    print(name,len(b),sha256(b).hexdigest())
