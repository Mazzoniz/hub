"""Chuva, brilho das luzes e cor de cinema por cima dos quadros. Uso: python pos.py entrada saida [quadros]"""
import sys, os, types, numpy as np, cv2
from multiprocessing import Pool
W, H = 1080, 1920
def carrega():
    # usa a mesma camera da cena, sem abrir o Blender
    import importlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); return importlib.import_module('cena')
def quadro(a):
    ent, sai, q = a; C = carrega(); im = cv2.imread(f'{ent}/{q:04d}.jpg'); im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)
    t = q / C.FPS + 1e-4; p, al, l, _ = C.camera(t); p2 = C.camera(t + .004)[0]; vel = (p2 - p) / .004
    if abs(vel).max() > 200: vel = (C.camera(t)[0] - C.camera(t - .004)[0]) / .004
    fz = al - p; fz /= np.linalg.norm(fz); dx = np.cross(fz, (0, 0, 1)); dx /= np.linalg.norm(dx); up = np.cross(dx, fz); f = l / 36 * H
    rg = np.random.default_rng(1000 + q); n = 2300; z = 1.6 + 16 * rg.random(n) ** .8; u = (rg.random((n, 2)) - .5) * 2.2 * (W / 2, H / 2)
    P = np.stack([u[:, 0] * z / f, u[:, 1] * z / f, z], 1); v = -vel * .26 + np.array([0, 1.5, -8.5]); v = np.stack([v @ dx, v @ up, v @ fz]) ; V = (v + rg.normal(0, .5, (n, 3))) * (.6 + rg.random((n, 1)) * .8) / 48
    A, B = P - V / 2, P + V / 2; ok = (A[:, 2] > .5) & (B[:, 2] > .5); cam = np.zeros((H, W), np.uint8)
    pr = lambda Q: (np.stack([W / 2 + Q[:, 0] / Q[:, 2] * f, H / 2 - Q[:, 1] / Q[:, 2] * f], -1) * 16).astype(np.int32)
    a_, b_ = pr(A), pr(B); forca = np.clip(34 + 90 * rg.random(n) ** 3, 0, 150)
    for i in np.where(ok)[0]:
        if abs(b_[i] - a_[i]).max() < 9000: cv2.line(cam, tuple(map(int, a_[i])), tuple(map(int, b_[i])), int(forca[i]), 2 if z[i] < 3.2 else 1, cv2.LINE_AA, 4)
    # a chuva pega a luz do que esta atras dela
    peq = cv2.GaussianBlur(cv2.resize(im, (W // 8, H // 8), interpolation=cv2.INTER_AREA), (0, 0), 12); luz = cv2.resize(peq, (W, H)); luz = cv2.addWeighted(luz, 1.15, np.full_like(luz, (120, 100, 85)), .45, 0)
    ch = cv2.multiply(luz, cv2.merge([cam] * 3), scale=1 / 255); im = 255 - cv2.multiply(255 - im, 255 - ch, scale=1 / 255)
    # brilho das luzes, em quatro partes
    p4 = cv2.resize(im, (W // 4, H // 4), interpolation=cv2.INTER_AREA); br = cv2.subtract(p4, (185, 185, 185, 0)); g = cv2.addWeighted(cv2.GaussianBlur(br, (0, 0), 5), 1.0, cv2.GaussianBlur(br, (0, 0), 24), 1.5, 0); ris = cv2.GaussianBlur(br, (0, 0), sigmaX=36, sigmaY=.8); g = cv2.add(g, cv2.multiply(ris, (1.6, 1.1, .8, 0)))
    im = 255 - cv2.multiply(255 - im, 255 - cv2.resize(g, (W, H)), scale=1 / 255)
    # cor: sombra azulada, luz quente, contraste em S
    x = np.arange(256) / 255.
    S = np.clip(x + .035 * -np.sin(2 * np.pi * x), 0, 1); lut = np.stack([S ** .98 * .985 + .012, S, S ** .985], -1); im = cv2.LUT(im, (np.clip(lut, 0, 1) * 255).astype(np.uint8).reshape(1, 256, 3))
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); hsv[..., 1] = cv2.multiply(hsv[..., 1], 1.08); im = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
    yy, xx = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]; vi = (255 * np.clip(1.08 - .33 * (xx ** 2 * .7 + yy ** 2 * .8), 0, 1)).astype(np.uint8); im = cv2.multiply(im, cv2.merge([vi] * 3), scale=1 / 255)
    gr = np.empty((H // 2, W // 2), np.int16); cv2.randn(gr, 0, 3); gr = cv2.resize(gr, (W, H)); im = cv2.add(im, cv2.merge([gr] * 3), dtype=cv2.CV_8U)
    cv2.imwrite(f'{sai}/{q:04d}.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 95])
if __name__ == '__main__':
    ent, sai = sys.argv[1:3]; os.makedirs(sai, exist_ok=True); qs = sorted(int(f[:4]) for f in os.listdir(ent) if f.endswith('.jpg'))
    with Pool(4) as p: p.map(quadro, [(ent, sai, q) for q in qs if not os.path.exists(f'{sai}/{q:04d}.jpg')], 4)
