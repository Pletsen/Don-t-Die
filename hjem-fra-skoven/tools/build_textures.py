"""Builds the foliage cards and packed textures in public/tex from CC0 sources.

Sources (all CC0, see ASSETS.md): ambientCG LeafSet014/016/024, Foliage001/002 and Poly Haven fir_tree_01, fern_02,
pine_bark, jolcham_oak_bark_01, forrest_ground_01, forest_leaves_02, forest_ground_04, mossy_rock.
Usage: python3 build_textures.py <download dir> <public/tex>
A card is a whole leafy branch: hundreds of real leaves layered dark (back) to light (front), so one quad has depth.
"""
import sys, os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(7)


def rgba(col, alpha):
    a = Image.open(alpha).convert('L')
    c = Image.open(col).convert('RGB').resize(a.size)
    c.putalpha(a)
    return c


def acg(name):
    d = f'{SRC}/x_{name}/{name}_1K-JPG'
    return rgba(d + '_Color.jpg', d + '_Opacity.jpg')


def components(im, min_area=2500, thr=110):
    """Splits a leaf sheet into single sprites (4-connected flood fill on a small mask)."""
    k = 4
    m = np.array(im.split()[3].resize((im.width // k, im.height // k))) > thr
    lab = np.zeros(m.shape, int)
    out, n = [], 0
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]:
            continue
        n += 1
        st, lab[y0, x0] = [(y0, x0)], n
        ys, xs = [], []
        while st:
            y, x = st.pop()
            ys.append(y); xs.append(x)
            for a, b in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= a < m.shape[0] and 0 <= b < m.shape[1] and m[a, b] and not lab[a, b]:
                    lab[a, b] = n
                    st.append((a, b))
        if len(ys) * k * k < min_area:
            continue
        box = (max(0, min(xs) * k - k), max(0, min(ys) * k - k), min(im.width, (max(xs) + 2) * k), min(im.height, (max(ys) + 2) * k))
        crop = im.crop(box)
        keep = Image.fromarray(((lab == n)[box[1] // k:box[3] // k + 1, box[0] // k:box[2] // k + 1] * 255).astype('uint8')).resize(crop.size).filter(ImageFilter.MaxFilter(5))
        r, g, b, a = crop.split()
        crop.putalpha(Image.fromarray(np.minimum(np.array(a), np.array(keep))))
        out.append(crop)
    return out


def shade(im, k, sat=1.0):
    a = im.split()[3]
    c = ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(k)
    c.putalpha(a)
    return c


def stamp(dst, im, x, y, ang, size, k=1.0, sat=1.0):
    """Pastes a sprite whose stem (bottom centre) sits at x,y and that points along `ang` (degrees, 0 = up)."""
    s = size / im.height
    im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    im = shade(im, k, sat)
    pad = Image.new('RGBA', (2 * max(im.size), 2 * max(im.size)))
    pad.paste(im, (pad.width // 2 - im.width // 2, pad.height // 2 - im.height))
    pad = pad.rotate(-ang, Image.BICUBIC)
    paste(dst, pad, int(x - pad.width / 2), int(y - pad.height / 2))


def paste(dst, im, x, y):
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(dst.width, x + im.width), min(dst.height, y + im.height)
    if x1 > x0 and y1 > y0:
        dst.alpha_composite(im.crop((x0 - x, y0 - y, x1 - x, y1 - y)), (x0, y0))


def blur(a, r):
    for ax in (0, 1):
        pad = [(0, 0)] * a.ndim
        pad[ax] = (r + 1, r)
        c = np.cumsum(np.pad(a, pad, 'edge'), ax)
        n = a.shape[ax]
        a = (np.take(c, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, range(0, n), ax)) / (2 * r + 1)
    return a


def finish(im, name, size, q=82):
    """Bleeds leaf colour into the transparent pixels (no dark halos in the mips) and saves WebP."""
    im = im.resize(size, Image.LANCZOS)
    a = np.array(im).astype(float)
    al = a[..., 3:4] / 255
    rgb, w = a[..., :3] * al, al.copy()
    acc_c, acc_w = rgb.copy(), w.copy()
    for r in (2, 6, 16, 40, 90):
        bc, bw = blur(rgb, r), blur(w, r)
        fill = acc_w < 0.02
        acc_c = np.where(fill, bc, acc_c)
        acc_w = np.where(fill, bw, acc_w)
    col = np.where(al > 0.5, a[..., :3], acc_c / np.maximum(acc_w, 1e-4))
    out = np.concatenate([np.clip(col, 0, 255), a[..., 3:4]], -1).astype('uint8')
    Image.fromarray(out).save(f'{OUT}/{name}.webp', quality=q, method=6, exact=True)
    print(name, size, 'cover %.2f' % al.mean(), os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')


def twig(d, pts, w, col):
    for i in range(len(pts) - 1):
        d.line([pts[i], pts[i + 1]], fill=col, width=max(1, int(w * (1 - i / len(pts)))))


def broadleaf(sheet, name, leaf, n_side, size=(1024, 1024), sat=1.0, per=9, k0=0.42, wood=(62, 48, 34, 255)):
    """A branch seen from above: bent main stem, alternate side twigs, leaves pointing outwards."""
    S = 1536
    im = Image.new('RGBA', (S, S))
    leaves = components(sheet)
    main = [(S / 2 + math.sin(t * 2.2) * 50, S * 0.99 - t * S * 0.83) for t in np.linspace(0, 1, 24)]
    twigs = []
    for i in range(n_side):
        t = 0.1 + 0.86 * i / n_side
        p = main[int(t * 23)]
        side = 1 if i % 2 else -1
        L = S * 0.43 * math.sin(math.pi * (0.24 + 0.68 * t)) * rnd.uniform(0.85, 1.05)
        a = side * (62 - 26 * t + rnd.uniform(-8, 8))
        pts = [(p[0] + math.sin(math.radians(a * (1 - 0.25 * s))) * L * s, p[1] - math.cos(math.radians(a * (1 - 0.25 * s))) * L * s) for s in np.linspace(0, 1, 12)]
        twigs.append((pts, a))
    for layer, (k, n) in enumerate(((k0, 1.0), (k0 + 0.24, 0.9), (0.88, 0.75), (1.06, 0.4))):
        d = ImageDraw.Draw(im)
        if layer == 1:
            twig(d, main, 15, wood)
            for pts, _ in twigs:
                twig(d, pts, 7, wood)
        todo = []
        for pts, a in twigs + [(main, 0)]:
            m = int(per * n * (1.5 if pts is main else 1))
            for j in range(m):
                s = 0.12 + 0.88 * (j + rnd.random() * 0.7) / m
                p = pts[min(len(pts) - 1, int(s * (len(pts) - 1)))]
                sp = (1 if j % 2 else -1) * rnd.uniform(18, 78) * (1.1 - 0.6 * s)
                todo.append((p[0] + rnd.uniform(-14, 14), p[1] + rnd.uniform(-14, 14), a * 0.8 + sp, leaf * S * rnd.uniform(0.75, 1.15)))
        rnd.shuffle(todo)
        for x, y, a, z in todo:
            stamp(im, rnd.choice(leaves), x, y, a, z, k * rnd.uniform(0.88, 1.12), sat)
    finish(im, name, size)


def spruce():
    sheet = rgba(f'{SRC}/ph/fir_tree_01__twig_diff.jpg', f'{SRC}/ph/fir_tree_01__twig_alpha.png')
    W, H = sheet.size
    # the five usable sprays of the atlas (fractions of the sheet)
    box = [(.19, .03, .43, .32), (.65, .03, .95, .38), (.31, .39, .65, .78), (.63, .44, .96, .84), (.50, .25, .63, .40)]
    sp = []
    for b in box:
        c = sheet.crop([int(v * s) for v, s in zip(b, (W, H, W, H))])
        sp.append(max(components(c, 400, 60), key=lambda i: i.width * i.height))
    S = 1536
    im = Image.new('RGBA', (S, S))
    main = [(S / 2 + math.sin(t * 3) * 18, S - t * S * 0.93) for t in np.linspace(0, 1, 40)]
    for k, dens, sc in ((0.4, 15, 1.08), (0.7, 14, 1.0), (1.0, 12, 0.9)):
        d = ImageDraw.Draw(im)
        twig(d, main, 20, (58, 44, 32, 255))
        for i in range(dens):
            t = 0.03 + 0.93 * (i + rnd.random() * 0.5) / dens
            p = main[int(t * 39)]
            L = S * 0.5 * (1 - t) ** 0.6 * sc + S * 0.12
            for side in (-1, 1):
                a = side * (68 - 30 * t + rnd.uniform(-7, 7))
                L2 = L * rnd.uniform(0.85, 1.08)
                q = (p[0] + math.sin(math.radians(a)) * L2 * 0.5, p[1] - math.cos(math.radians(a)) * L2 * 0.5)
                d.line([p, q], fill=(58, 44, 32, 255), width=5)
                stamp(im, sp[rnd.choice((0, 1, 2, 3))], p[0], p[1], a, L2 * 0.66, k * rnd.uniform(0.9, 1.1))
                stamp(im, sp[rnd.choice((1, 2, 3))], q[0], q[1], a - side * 10, L2 * 0.6, k * rnd.uniform(0.95, 1.15))
        stamp(im, sp[2], main[-7][0], main[-7][1], 0, S * 0.26, k)
    finish(im, 'spruce', (1024, 1024), 60)


def fern():
    sheet = rgba(f'{SRC}/ph/fern_02__Diffuse.jpg', f'{SRC}/ph/fern_02__Alpha.png')
    W, H = sheet.size
    c = sheet.crop((int(.31 * W), int(.01 * H), int(.462 * W), int(.77 * H)))
    c = max(components(c, 400, 60), key=lambda i: i.height)
    # the scan has two stray sticks beside the frond: keep only what lies inside its outline
    a = np.array(c)
    h, w = a.shape[:2]
    for y in range(h):
        half = w * (0.07 + 0.47 * min(1, (y / h) / 0.62))
        x = np.abs(np.arange(w) - w * 0.5)
        a[y, x > half, 3] = 0
    c = Image.fromarray(a)
    im = Image.new('RGBA', (512, 1536))
    c = c.resize((470, 1500), Image.LANCZOS)
    im.alpha_composite(c, (21, 30))
    finish(im, 'fern', (256, 1024))


def grass():
    blades = [b for b in components(acg('Foliage001'), 6000)]
    stalks = [s for s in components(acg('Foliage002'), 900, 60) if s.height > 300]
    W, H = 2048, 1024
    im = Image.new('RGBA', (W, H))
    # straighten: the scans lean, so rotate every blade upright first
    up = []
    for b in blades:
        a = np.array(b.split()[3]) > 100
        ys, xs = np.nonzero(a)
        top, bot = xs[ys < ys.min() + 12].mean(), xs[ys > ys.max() - 12].mean()
        ang = math.degrees(math.atan2(top - bot, b.height))
        r = b.rotate(ang, Image.BICUBIC, expand=True)
        up.append(r.crop(r.split()[3].point(lambda v: 255 if v > 90 else 0).getbbox()))
    for k, n, hh in ((0.62, 60, 0.95), (0.95, 55, 0.85), (1.3, 45, 0.75)):
        for i in range(n):
            u = (i + rnd.random()) / n
            x = W * (0.1 + 0.8 * u)
            lean = (u - 0.5) * 62 + rnd.uniform(-14, 14)
            b = rnd.choice(up)
            z = H * hh * rnd.uniform(0.55, 1.0) * (1 - 0.35 * abs(u - 0.5) * 2)
            b = b.resize((max(8, int(b.width * 0.95)), b.height), Image.LANCZOS)
            stamp(im, b, x, H + 6, lean, z, k * rnd.uniform(0.85, 1.15), 0.72)
        if k > 0.6:
            for i in range(2):
                stamp(im, rnd.choice(stalks), W * rnd.uniform(0.2, 0.8), H, rnd.uniform(-20, 20), H * rnd.uniform(0.8, 0.98), 0.75)
    # darker at the root: grass is shaded by its neighbours down there
    a = np.array(im).astype(float)
    g = np.linspace(1.15, 0.6, H)[:, None, None]
    a[..., :3] *= g
    finish(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), 'grass', (1024, 512))


def flat(src, name, size=1024, q=80):
    im = Image.open(f'{SRC}/ph/{src}').convert('RGB').resize((size, size), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=q, method=6)
    print(name, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')


broadleaf(acg('LeafSet016'), 'oak', 0.115, 12, sat=0.86, per=10)
broadleaf(acg('LeafSet024'), 'birch', 0.075, 13, sat=0.9, per=13)
broadleaf(acg('LeafSet014'), 'beech', 0.105, 11, sat=0.8, per=10)
spruce()
fern()
grass()
for s, n in (('pine_bark', 'bark_pine'), ('jolcham_oak_bark_01', 'bark_oak'), ('forrest_ground_01', 'ground'), ('forest_leaves_02', 'litter'), ('forest_ground_04', 'trail'), ('mossy_rock', 'rock')):
    flat(f'{s}__Diffuse.jpg', n)
    flat(f'{s}__nor_gl.jpg', n + '_n', 1024 if n in ('ground', 'trail', 'litter') else 512, 84)
