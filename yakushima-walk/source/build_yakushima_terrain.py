#!/usr/bin/env python3
"""Rebuild the summit backdrop offline with Python 3 and Pillow.

Input: Copernicus DEM GLO-30 Public, WGS84, PixelIsPoint, N30E130
https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N30_00_E130_00_DEM/Copernicus_DSM_COG_10_N30_00_E130_00_DEM.tif
Run: python3 source/build_yakushima_terrain.py /path/to/downloaded/DEM.tif
The input file is never packaged with or fetched by the web player.
Read terrain/credits.txt for credit, terms and scope before reuse.
"""
import argparse
import hashlib
import math
import struct
from pathlib import Path
from PIL import Image

SOURCE_HASH = "1cbf46e3cdf7c2e5cafb5bd6cb80b50cb2602fe63903062d413c2cd5ee85545e"
DEFAULT_OUT = Path(__file__).resolve().parents[1] / "terrain" / "okudake.ykd"
# Viewing position near Taikoiwa. ENU is linearized around this point; this is
# deliberately a visual approximation, not a georeferenced navigational map.
LAT, LON, BEARING = 30.362361, 130.568250, 225
ROWS, COLS, SIZE = 160, 768, 3600


def read_grid(source):
    if hashlib.sha256(source.read_bytes()).hexdigest() != SOURCE_HASH:
        raise ValueError("Expected the documented Copernicus public tile; checksum differs")
    with Image.open(source) as image:
        if image.mode != "F" or image.size != (SIZE, SIZE):
            raise ValueError("Wrong elevation grid dimensions or format")
        # Use the full-resolution primary image, not a COG overview.
        image.load()
        return image


def interpolate(grid, east, north):
    x = (LON - 130 + east / 96130) * 3600
    y = (31 - LAT - north / 110870) * 3600
    col, row = int(x), int(y)
    u, v = x - col, y - row
    a = grid[col, row] * (1 - u) + grid[col+1, row] * u
    b = grid[col, row+1] * (1 - u) + grid[col+1, row+1] * u
    return a * (1 - v) + b * v


def encode(grid):
    # More samples facing the mountain spine, fewer behind the character.
    # Reserve fine radial spacing for the nearer, deeply folded Anbo valley.
    azimuths, distances = [], []
    for i in range(COLS):
        a = (i / COLS * 2 - 1) * math.pi
        azimuths.append(round((a - .46 * math.sin(a)) * 32768 / math.pi))
    for j in range(ROWS):
        u = j / (ROWS - 1)
        distances.append(round(46 + 8200 * u + 3760 * u ** 4 - 1160 * math.sin(math.pi * u)))
    rays = [a * math.pi / 32768 + math.radians(BEARING) for a in azimuths]
    elements = [(math.sin(a), math.cos(a)) for a in rays]
    out = bytearray(struct.pack("<4sHH", b"YD01", COLS, ROWS))
    out.extend(struct.pack(f"<{COLS}h", *azimuths))
    out.extend(struct.pack(f"<{ROWS}H", *distances))
    for r in distances:
        # Heights are unsigned quarter-metres; flatten submerged cells.
        samples = [round(max(0, interpolate(grid, x*r, z*r)) * 4) for x, z in elements]
        out.extend(struct.pack(f"<{COLS}H", *samples))
    return out


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()
    source = read_grid(args.source)
    data = encode(source.load())
    args.output.write_bytes(data)
    print(args.output, len(data), "bytes, SHA-256", hashlib.sha256(data).hexdigest())
