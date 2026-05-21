"""Generate icon, splash, adaptive-icon for POLITclarity."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

A = Path(__file__).resolve().parent.parent / 'assets'
A.mkdir(exist_ok=True)

LIGHT = (250, 250, 247)
DARK = (26, 26, 24)
INK = (26, 26, 24)
INK_L = (245, 243, 236)
ACCENT = (24, 95, 165)
HALO = (230, 241, 251)
MUTE_L = (180, 180, 175)
MUTE_D = (90, 90, 88)


def stepper(img, cx, cy, s, mute):
    d = ImageDraw.Draw(img)
    dr = int(8 * s)
    nr = int(11 * s)
    hr = nr + int(5 * s)
    lw = max(1, int(2 * s))
    sp = int(40 * s)
    sx = cx - (sp * 4) // 2
    for i in range(4):
        x0 = sx + i * sp + dr
        x1 = sx + (i + 1) * sp - dr
        c = ACCENT if i < 3 else mute
        d.line([(x0, cy), (x1, cy)], fill=c, width=lw)
    for i in range(5):
        x = sx + i * sp
        if i == 3:
            d.ellipse([x - hr, cy - hr, x + hr, cy + hr], fill=HALO)
            d.ellipse([x - nr, cy - nr, x + nr, cy + nr], fill=ACCENT)
        elif i < 3:
            d.ellipse([x - dr, cy - dr, x + dr, cy + dr], fill=ACCENT)
        else:
            d.ellipse([x - dr, cy - dr, x + dr, cy + dr], fill=mute)


def font(sz):
    for c in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        if Path(c).exists():
            return ImageFont.truetype(c, sz)
    return ImageFont.load_default()


def wordmark(img, cx, cy, s, dark):
    d = ImageDraw.Draw(img)
    fg = INK_L if dark else INK
    f = font(int(56 * s))
    p, c = 'POLIT', 'clarity'
    bp = d.textbbox((0, 0), p, font=f)
    bc = d.textbbox((0, 0), c, font=f)
    wp = bp[2] - bp[0]
    wc = bc[2] - bc[0]
    sx = cx - (wp + wc) // 2
    sy = cy - (bp[3] - bp[1]) // 2
    d.text((sx - bp[0], sy - bp[1]), p, font=f, fill=fg)
    d.text((sx + wp - bc[0], sy - bc[1]), c, font=f, fill=ACCENT)


def icon(sz, dark=False):
    bg = DARK if dark else LIGHT
    mute = MUTE_D if dark else MUTE_L
    im = Image.new('RGB', (sz, sz), bg)
    stepper(im, sz // 2, sz // 2, sz / 200.0, mute)
    return im


def adaptive(sz=1024):
    im = Image.new('RGBA', (sz, sz), (0, 0, 0, 0))
    stepper(im, sz // 2, sz // 2, (sz * 0.66) / 200.0, MUTE_L)
    return im


def splash(sz=1242, dark=False):
    h = int(sz * 2.16)
    bg = DARK if dark else LIGHT
    mute = MUTE_D if dark else MUTE_L
    im = Image.new('RGB', (sz, h), bg)
    cx = sz // 2
    cy = int(h * 0.46)
    s = sz / 200.0 * 0.5
    stepper(im, cx, cy, s, mute)
    wordmark(im, cx, cy + int(120 * s), s, dark)
    return im


icon(1024).save(A / 'icon.png')
icon(1024, True).save(A / 'icon-dark.png')
adaptive(1024).save(A / 'adaptive-icon.png')
splash(1242).save(A / 'splash.png')
splash(1242, True).save(A / 'splash-dark.png')
icon(48).save(A / 'favicon.png')
print('Done')
