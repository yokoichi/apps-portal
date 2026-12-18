"""Strip CoreAudio's reserved MP4 padding without touching its AAC packets.

Input is an optimized, single-track m4a from the project encoder.
Drop only a top-level 'free' box. Relocate the absolute chunk offsets;
nothing in the encoded AAC, priming, trim, or timing is re-encoded.
"""
from pathlib import Path
from struct import unpack_from,pack_into
import sys
def boxes(raw,start,end):
    while start<end:
        assert start+8<=end
        size,tag=unpack_from('>I4s',raw,start)
        assert 8<=size<=end-start,(size,tag)
        yield tag,start,size
        start+=size
def compact(raw):
    top=list(boxes(raw,0,len(raw)))
    assert [a[0] for a in top]==[b'ftyp',b'moov',b'free',b'mdat'],top
    _,moov,mn=top[1]
    _,padding,pn=top[2]
    _,mdat,dn=top[3]
    patched=bytearray(raw)
    updated=0
    def relocate(lo,hi):
        nonlocal updated
        for tag,box,n in boxes(raw,lo,hi):
            if tag in (b'trak',b'mdia',b'minf',b'stbl'):
                relocate(box+8,box+n)
            if tag in (b'stco',b'co64'):
                count=unpack_from('>I',raw,box+12)[0]
                fmt,step=('>I',4) if tag==b'stco' else ('>Q',8)
                assert box+16+count*step==box+n
                for i in range(count):
                    j=box+16+i*step
                    offset=unpack_from(fmt,raw,j)[0]
                    assert mdat+8<=offset<mdat+dn
                    pack_into(fmt,patched,j,offset-pn)
                    updated+=1
    relocate(moov+8,moov+mn)
    assert updated>0
    return patched[:padding]+patched[padding+pn:]
if __name__=='__main__':
    src,dest=map(Path,sys.argv[1:3])
    assert src.resolve()!=dest.resolve()
    raw=src.read_bytes();out=compact(raw)
    dest.write_bytes(out)
    print(len(raw),len(out),'bytes')
