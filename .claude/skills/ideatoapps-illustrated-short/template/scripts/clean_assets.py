from PIL import Image
import numpy as np
from scipy import ndimage as ndi
def alpha_clean(a, thr=150, sigma=0.8, keep_ratio=0.02):
    mask = a[..., 3] > thr
    mask = ndi.binary_opening(mask, iterations=1)
    lab, n = ndi.label(mask)
    if n > 1:
        sizes = ndi.sum(mask, lab, range(1, n + 1)); keep = [i + 1 for i, s in enumerate(sizes) if s > keep_ratio * sizes.max()]
        mask = np.isin(lab, keep)
    a[..., 3] = (np.clip(ndi.gaussian_filter(mask.astype(float), sigma), 0, 1) * 255).astype(np.uint8); return a
def clean(path, out):
    a = alpha_clean(np.array(Image.open(path).convert('RGBA')))
    im2 = Image.fromarray(a); bb = im2.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    im2.crop(bb).save(out); print(out, im2.crop(bb).size)
for n in ['granny_phone','granny_pat','granny_peer','granny_circuit','caller_type','caller_face','cat_glasses','clock','crt']:
    clean(n + '_raw.png', n + '.png')
im = Image.open('props_raw.png').convert('RGBA'); a = np.array(im)
mask = ndi.binary_closing(a[..., 3] > 150, iterations=14); lab, n = ndi.label(mask); objs = ndi.find_objects(lab)
items = []
for sl in objs:
    h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
    if h * w >= 40000: items.append((sl[0].start // 400, sl[1].start, sl))
items.sort(key=lambda t: (t[0], t[1])); names = ['wool', 'pie', 'bat', 'card', 'calendar']
print('prop items', len(items))
for (_, _, sl), nm in zip(items, names):
    box = (max(0, sl[1].start - 8), max(0, sl[0].start - 8), sl[1].stop + 8, sl[0].stop + 8)
    c = alpha_clean(np.array(im.crop(box))); Image.fromarray(c).save(f'prop_{nm}.png'); print('prop', nm, c.shape)
