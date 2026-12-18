"""Read a cropped Copernicus Sentinel-2 TCI and build a local terrain tint map.

Outputs are artwork, not a georeferenced map. Only input regions meeting
local visual cloud/shadow review should be packed. Include source year
and product ID in the release credits, UI, stills, and photo metadata.
Requires Rasterio, NumPy and Pillow. Run with a public 3-band COG URL.
"""
from pathlib import Path
import argparse
import math
import numpy as np
from PIL import Image,ImageFilter
from rasterio import Env,open as raster_open
from rasterio.warp import transform
from rasterio.windows import Window

p=argparse.ArgumentParser()
p.add_argument('cog')
p.add_argument('--out',type=Path,required=True)
p.add_argument('--preview',type=Path,required=True)
a=p.parse_args()
SIZE,RADIUS,LAT,LON,BEARING=1024,704.,30.362361,130.568250,225.
scale=.175
path=np.arange(SIZE,dtype=np.float64)
span=(path+.5)/SIZE*2*RADIUS-RADIUS
x,z=np.meshgrid(span,span)
r=math.radians(BEARING)
east=(math.cos(r)*x+math.sin(r)*z)/scale
north=(-math.sin(r)*x+math.cos(r)*z)/scale
with Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',
         GDAL_HTTP_TIMEOUT="20",GDAL_HTTP_MAX_RETRY="2"):
    with raster_open(a.cog) as ds:
        sx,sy=transform("EPSG:4326",ds.crs,[LON,LON+1000/96130,LON],[LAT,LAT,LAT+1000/110870])
        utm_e=sx[0]+east*(sx[1]-sx[0])/1000+north*(sx[2]-sx[0])/1000
        utm_n=sy[0]+east*(sy[1]-sy[0])/1000+north*(sy[2]-sy[0])/1000
        inv=~ds.transform
        px=inv.a*utm_e+inv.b*utm_n+inv.c-.5
        py=inv.d*utm_e+inv.e*utm_n+inv.f-.5
        c,r=int(np.floor(px.min())),int(np.floor(py.min()))
        w,h=int(np.ceil(px.max()))-c+2,int(np.ceil(py.max()))-r+2
        assert w*h<3_000_000 and 0<=c<c+w<ds.width and 0<=r<r+h<ds.height
        raw=np.moveaxis(ds.read([1,2,3],window=Window(c,r,w,h)),0,2).astype(np.float32)/255.
C,R=np.floor(px-c).astype(int),np.floor(py-r).astype(int)
U=(px-c-C)[:,:,None].astype(np.float32)
V=(py-r-R)[:,:,None].astype(np.float32)
rgb=(raw[R,C]*(1-U)+raw[R,C+1]*U)*(1-V)+(raw[R+1,C]*(1-U)+raw[R+1,C+1]*U)*V
def im(data):return Image.fromarray(np.clip(np.rint(data*255),0,255).astype('uint8'))
a.preview.parent.mkdir(parents=True,exist_ok=True)
im(rgb).save(a.preview,quality=91)
Y=rgb@np.array([.243,.685,.072],np.float32)
blue=rgb[:,:,2]
cloud=(Y>.63)&(blue>Y*.90)
print('local bright cloud %',round(100*cloud.mean(),4),'image size',raw.shape)
major=np.asarray(im(Y).filter(ImageFilter.GaussianBlur(16)),np.float32)/255.
fine=np.clip((Y/np.maximum(major,.043)-.58)*.77,0,1)
contrast=np.clip(Y*2.45,0,1)
focal=fine*.59+contrast*.41
leaf=np.clip(.49+3.4*(rgb[:,:,1]-rgb[:,:,0])+1.24*(rgb[:,:,1]-rgb[:,:,2]),0,1)
stone=(np.clip((Y-.158)/.224,0,1)*.94+
  np.clip(.31+3.2*(rgb[:,:,0]+rgb[:,:,2]-1.83*rgb[:,:,1]),0,1)*.25)
stone*=.61+.39*np.clip(1-(rgb[:,:,1]-rgb[:,:,0])*5.0,0,1)
im(np.dstack([focal,leaf,stone])).save(a.out,format='WEBP',quality=87,method=6)
print(a.out,a.out.stat().st_size)
