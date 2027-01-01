"""Minimal Real-ESRGAN inference on CPU without basicsr (its sdist won't build here).
Archs copied from basicsr/realesrgan (BSD-3). Usage: esrgan_cpu.py MODEL in.png out.png
MODEL: x4plus | x2plus | general (realesr-general-x4v3, optional DNI denoise via --dn)"""
import sys, time, argparse
import numpy as np, cv2, torch
from torch import nn
from torch.nn import functional as F

class RDB(nn.Module):
    def __init__(s, nf=64, gc=32):
        super().__init__()
        s.conv1 = nn.Conv2d(nf, gc, 3, 1, 1); s.conv2 = nn.Conv2d(nf + gc, gc, 3, 1, 1)
        s.conv3 = nn.Conv2d(nf + 2 * gc, gc, 3, 1, 1); s.conv4 = nn.Conv2d(nf + 3 * gc, gc, 3, 1, 1)
        s.conv5 = nn.Conv2d(nf + 4 * gc, nf, 3, 1, 1); s.lrelu = nn.LeakyReLU(0.2, True)
    def forward(s, x):
        x1 = s.lrelu(s.conv1(x)); x2 = s.lrelu(s.conv2(torch.cat((x, x1), 1)))
        x3 = s.lrelu(s.conv3(torch.cat((x, x1, x2), 1))); x4 = s.lrelu(s.conv4(torch.cat((x, x1, x2, x3), 1)))
        return s.conv5(torch.cat((x, x1, x2, x3, x4), 1)) * 0.2 + x

class RRDB(nn.Module):
    def __init__(s, nf, gc=32):
        super().__init__(); s.rdb1 = RDB(nf, gc); s.rdb2 = RDB(nf, gc); s.rdb3 = RDB(nf, gc)
    def forward(s, x): return s.rdb3(s.rdb2(s.rdb1(x))) * 0.2 + x

def pixel_unshuffle(x, scale):
    b, c, h, w = x.size(); oh, ow = h // scale, w // scale
    return x.view(b, c, oh, scale, ow, scale).permute(0, 1, 3, 5, 2, 4).reshape(b, c * scale * scale, oh, ow)

class RRDBNet(nn.Module):
    def __init__(s, scale=4, nf=64, nb=23, gc=32):
        super().__init__(); s.scale = scale
        cin = 3 * (16 if scale == 1 else 4 if scale == 2 else 1)
        s.conv_first = nn.Conv2d(cin, nf, 3, 1, 1)
        s.body = nn.Sequential(*[RRDB(nf, gc) for _ in range(nb)]); s.conv_body = nn.Conv2d(nf, nf, 3, 1, 1)
        s.conv_up1 = nn.Conv2d(nf, nf, 3, 1, 1); s.conv_up2 = nn.Conv2d(nf, nf, 3, 1, 1)
        s.conv_hr = nn.Conv2d(nf, nf, 3, 1, 1); s.conv_last = nn.Conv2d(nf, 3, 3, 1, 1); s.lrelu = nn.LeakyReLU(0.2, True)
    def forward(s, x):
        f = pixel_unshuffle(x, 2) if s.scale == 2 else pixel_unshuffle(x, 4) if s.scale == 1 else x
        f = s.conv_first(f); f = f + s.conv_body(s.body(f))
        f = s.lrelu(s.conv_up1(F.interpolate(f, scale_factor=2, mode='nearest')))
        f = s.lrelu(s.conv_up2(F.interpolate(f, scale_factor=2, mode='nearest')))
        return s.conv_last(s.lrelu(s.conv_hr(f)))

class SRVGG(nn.Module):
    def __init__(s, nf=64, nc=32, up=4):
        super().__init__(); s.up = up
        L = [nn.Conv2d(3, nf, 3, 1, 1), nn.PReLU(num_parameters=nf)]
        for _ in range(nc): L += [nn.Conv2d(nf, nf, 3, 1, 1), nn.PReLU(num_parameters=nf)]
        L += [nn.Conv2d(nf, 3 * up * up, 3, 1, 1)]; s.body = nn.ModuleList(L); s.ups = nn.PixelShuffle(up)
    def forward(s, x):
        o = x
        for m in s.body: o = m(o)
        return s.ups(o) + F.interpolate(x, scale_factor=s.up, mode='nearest')

def load(name, dn=None, wdir='weights'):
    if name == 'x4plus': m = RRDBNet(4); sd = torch.load(f'{wdir}/RealESRGAN_x4plus.pth', map_location='cpu')['params_ema']; s = 4
    elif name == 'x2plus': m = RRDBNet(2); sd = torch.load(f'{wdir}/RealESRGAN_x2plus.pth', map_location='cpu')['params_ema']; s = 2
    else:
        m = SRVGG(); s = 4
        a = torch.load(f'{wdir}/realesr-general-x4v3.pth', map_location='cpu')['params']
        if dn is not None:  # deep network interpolation with the "wdn" (no-denoise) model
            b = torch.load(f'{wdir}/realesr-general-wdn-x4v3.pth', map_location='cpu')['params']
            a = {k: dn * a[k] + (1 - dn) * b[k] for k in a}
        sd = a
    m.load_state_dict(sd, strict=True); m.eval(); return m, s

@torch.inference_mode()
def run(m, img, tile=0):
    x = torch.from_numpy(cv2.cvtColor(img, cv2.COLOR_BGR2RGB).transpose(2, 0, 1).astype(np.float32) / 255.)[None]
    h, w = x.shape[2:]
    ph, pw = (-h) % 4, (-w) % 4  # x2plus needs mod-2 input
    if ph or pw: x = F.pad(x, (0, pw, 0, ph), mode='reflect')
    y = m(x)
    sc = y.shape[2] // x.shape[2]; y = y[:, :, :h * sc, :w * sc]
    y = (y[0].clamp(0, 1).numpy().transpose(1, 2, 0) * 255).round().astype(np.uint8)
    return cv2.cvtColor(y, cv2.COLOR_RGB2BGR)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('model'); ap.add_argument('inp', nargs='+'); ap.add_argument('--out', required=True)
    ap.add_argument('--dn', type=float); ap.add_argument('--threads', type=int, default=4); ap.add_argument('--outscale', type=float)
    a = ap.parse_args(); torch.set_num_threads(a.threads)
    m, s = load(a.model, a.dn)
    import os; os.makedirs(a.out, exist_ok=True)
    for p in a.inp:
        img = cv2.imread(p); t = time.time(); y = run(m, img)
        if a.outscale and a.outscale != s:
            y = cv2.resize(y, (int(img.shape[1] * a.outscale), int(img.shape[0] * a.outscale)), interpolation=cv2.INTER_LANCZOS4)
        dt = time.time() - t
        o = os.path.join(a.out, os.path.basename(p)); cv2.imwrite(o, y)
        print(f'{a.model} {p} {img.shape[1]}x{img.shape[0]} -> {y.shape[1]}x{y.shape[0]} {dt:.2f}s', flush=True)
