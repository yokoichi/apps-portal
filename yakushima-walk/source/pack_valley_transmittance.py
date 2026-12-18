"""Compute low-sun relief transmittance in the existing Taikoiwa tint atlas.

Copernicus DEM GLO-30, same tile and scene coordinate frame as
build_yakushima_terrain.py. Keep exact credits in terrain/credits.txt.
An alpha channel carries *light transmittance*, not cutout transparency.
No extra requests, geometry, or source raster are published.
"""
import argparse
import math
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
from build_yakushima_terrain import LAT,LON,BEARING,read_grid

RADIUS=704.
SCALE=.175
YGAIN=.175*1.09
# Keep this consistent with the pre-existing summit-side illumination.
LAMP_X,LAMP_Y,LAMP_Z=.73,.36,.57
DIRECTION=np.array([LAMP_X,LAMP_Z],np.float32)/math.hypot(LAMP_X,LAMP_Z)
LAMP_SLOPE=LAMP_Y/math.hypot(LAMP_X,LAMP_Z)
ANGLE=math.radians(BEARING)

def scene_heights(dem,x,z):
    east=(math.cos(ANGLE)*x+math.sin(ANGLE)*z)/SCALE
    north=(-math.sin(ANGLE)*x+math.cos(ANGLE)*z)/SCALE
    col=((LON-130)+east/96130)*3600
    row=((31-LAT)-north/110870)*3600
    c,r=col.astype(np.int32),row.astype(np.int32)
    if c.min()<0 or r.min()<0 or c.max()>=dem.shape[1]-1 or r.max()>=dem.shape[0]-1:
        raise ValueError('Baking crossed the input tile boundary')
    u,v=(col-c).astype(np.float32),(row-r).astype(np.float32)
    return ((dem[r,c]*(1-u)+dem[r,c+1]*u)*(1-v)+(dem[r+1,c]*(1-u)+dem[r+1,c+1]*u)*v)*YGAIN

def visibility(sample,x,z):
    base=sample(x,z)
    max_angle=np.full_like(base,-1.)
    # Widen the emitter slightly at long distances. None of these
    # points are tied to the camera heading or a screen-space outline.
    for dist in np.geomspace(11.,642.,37):
        ox,oz=DIRECTION*dist
        obstruction=(sample(x+ox,z+oz)-base-1.13)/dist
        max_angle=np.maximum(max_angle,obstruction)
    s=np.clip((max_angle-LAMP_SLOPE+.077)/.154,0,1)
    shade=s*s*(3-2*s)
    # The same DEM yields the broad, gentle loss of skylight in gullies.
    horizon=np.zeros_like(base)
    for a in (0.,math.pi*.5,math.pi,math.pi*1.5):
        cos,sin=math.cos(a),math.sin(a)
        near=(sample(x+cos*46,z+sin*46)-base)/46.
        far=(sample(x+cos*116,z+sin*116)-base)/116.
        horizon+=np.clip(np.maximum(near,far)-.12,0,.90)*.25
    sky=np.clip(np.sqrt(horizon)*.31,0,.24)
    return np.clip(1.-.77*shade-sky,0.,1.)

def bake(atlas_path,dem_path,out):
    rgb=Image.open(atlas_path).convert('RGB')
    w,h=rgb.size
    if w!=h or w!=1024:raise ValueError('Wrong tint atlas size')
    dem=np.asarray(read_grid(dem_path),dtype=np.float32)
    q=((np.arange(w,dtype=np.float32)+.5)/w*2.-1.)*RADIUS
    x,z=np.meshgrid(q,q)
    light=visibility(lambda x,z:scene_heights(dem,x,z),x,z)
    field=Image.fromarray(np.rint(light*255).astype(np.uint8))
    # The resampled display mesh is coarser than the raw DEM. Blur
    # roughly one display triangle so a near occluder's edge never
    # looks like a vector stamp disconnected from the actual ridge.
    field=field.filter(ImageFilter.GaussianBlur(2.05))
    rgba=rgb.convert('RGBA')
    rgba.putalpha(field)
    rgba.save(out,format='WEBP',quality=87,method=6,exact=True)
    print('Relief light percentile',np.quantile(light,[.01,.1,.5,.9,.99]).round(3))
    print('Shadow and partial shadow coverage',round(100*(light<.55).mean(),2),round(100*(light<.92).mean(),2))
    print(out,Path(out).stat().st_size)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('atlas',type=Path)
    p.add_argument('dem',type=Path)
    p.add_argument('out',type=Path)
    a=p.parse_args()
    bake(a.atlas,a.dem,a.out)
