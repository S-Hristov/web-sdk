import sys, numpy as np
from PIL import Image, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
NAMES=['amber','emerald','amethyst','ruby','lapis','eye','ankh','sun','scarab','fireorb','key','wild']
def shift(m,dy,dx):
    r=np.zeros_like(m); h,w=m.shape
    r[max(dy,0):h+min(dy,0), max(dx,0):w+min(dx,0)] = m[max(-dy,0):h+min(-dy,0), max(-dx,0):w+min(-dx,0)]
    return r
def cut(n):
    im=Image.open(f'{SRC}/{n}.png').convert('RGBA'); a=np.asarray(im).astype(np.int32); h,w=a.shape[:2]
    s=w/220; inset=int(round(7*s))
    rgb=a[...,:3]; luma=rgb.mean(2)
    interior=np.zeros((h,w),bool); interior[inset:h-inset, inset:w-inset]=True
    bgish = interior & (luma < 95)
    filled=np.zeros((h,w),bool)
    ring=interior & ~shift(interior,1,0)|interior & ~shift(interior,-1,0)|interior & ~shift(interior,0,1)|interior & ~shift(interior,0,-1)
    filled = ring & bgish
    while True:
        grow=np.zeros_like(filled)
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            nb=shift(filled,dy,dx)
            src=shift(rgb,dy,dx) if False else None
            # neighbour colour continuity
            prev=np.zeros_like(rgb); h_,w_=h,w
            prev[max(dy,0):h+min(dy,0), max(dx,0):w+min(dx,0)] = rgb[max(-dy,0):h+min(-dy,0), max(-dx,0):w+min(-dx,0)]
            ok = nb & bgish & (np.abs(rgb-prev).max(2) <= 7)
            grow |= ok
        new = grow & ~filled
        if not new.any(): break
        filled |= new
    keep = interior & ~filled
    c=int(round(18*s))  # card corner rivets sit in these pockets; no art reaches them
    for ys in (slice(0,inset+c),slice(h-inset-c,h)):
        for xs in (slice(0,inset+c),slice(w-inset-c,w)): keep[ys,xs]=False
    m=Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8*s))
    alpha=np.minimum(np.asarray(m).astype(np.int32), a[...,3])
    outa=a.copy(); outa[...,3]=alpha
    out=Image.fromarray(outa.astype(np.uint8),'RGBA')
    bb=out.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
    return out, bb
sheet=Image.new('RGB',(12*120,2*120),(23,36,54))
for i,n in enumerate(NAMES):
    out,bb=cut(n); out.save(f'{OUT}/{n}.png')
    out=out.crop(bb); out.save(f'{OUT}/{n}.png', optimize=True)
    print(n, out.size, bb)
    t=out.copy(); t.thumbnail((110,110))
    for row,bg in enumerate([(23,36,54),(70,90,120)]):
        tile=Image.new('RGB',(120,120),bg); tile.paste(t,((120-t.width)//2,(120-t.height)//2),t); sheet.paste(tile,(i*120,row*120))
sheet.save(f'{OUT}/sheet.png')
