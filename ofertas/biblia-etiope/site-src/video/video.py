# Vídeo 15s 9:16 "entregável" da Bíblia Etíope (modelo AB-05 da Agenda: gancho → benefício → conteúdo aberto → cartão de preço)
import subprocess, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS, DUR = 1080, 1920, 30, 15.0
N = '/mnt/project-files/biblia-etiope/nosso/'
B = '/home/user/bvid/'
F = lambda p, s: ImageFont.truetype(p, s)
IB, IK, IS = '/usr/share/fonts/opentype/inter/Inter-Bold.otf', '/usr/share/fonts/opentype/inter/Inter-Black.otf', '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
SER = '/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf'
GOLD, CREAM, YEL, RED, DARK = (231, 196, 120), (246, 236, 214), (255, 210, 77), (205, 32, 38), (32, 14, 16)

def cover(img, w, h):
    s = max(w / img.width, h / img.height); im = img.resize((math.ceil(img.width * s), math.ceil(img.height * s)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
def kb(base, z, dx=0, dy=0):
    w, h = int(W / z), int(H / z); x = (base.width - w) // 2 + int(dx); y = (base.height - h) // 2 + int(dy)
    return base.crop((x, y, x + w, y + h)).resize((W, H), Image.BILINEAR)
def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)

livro = cover(Image.open(N + 'c02-livro-maos.jpg').convert('RGB'), int(W * 1.2), int(H * 1.2))
mesa = cover(Image.open(N + 'c03-livro-mesa.jpg').convert('RGB'), int(W * 1.2), int(H * 1.2))
pg = {k: Image.open(B + f).convert('RGB') for k, f in [('capa', 'pg1-0001.jpg'), ('ind', 'pg3-0003.jpg'), ('eno', 'pg1476-1476.jpg')]}
# fundo escuro vinho com vinheta
fundo = Image.new('RGB', (W, H), DARK); d = ImageDraw.Draw(fundo)
for r in range(1100, 0, -8):
    c = int(70 * (1 - r / 1100)); d.ellipse((W / 2 - r, H * 0.45 - r, W / 2 + r, H * 0.45 + r), fill=(DARK[0] + c, DARK[1] + c // 4, DARK[2] + c // 4))
fundo = fundo.filter(ImageFilter.GaussianBlur(30))

def sombra_txt(im, xy, txt, font, fill, anchor='ma', sw=0):
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    ld.text(xy, txt, font=font, fill=(0, 0, 0, 200), anchor=anchor); lay = lay.filter(ImageFilter.GaussianBlur(10))
    im.alpha_composite(lay); ImageDraw.Draw(im).text(xy, txt, font=font, fill=fill, anchor=anchor)
def pill(im, cx, y, txt, font, bg, fg, pad=(30, 16), r=40):
    d = ImageDraw.Draw(im); b = d.textbbox((0, 0), txt, font=font); w, h = b[2] - b[0], b[3] - b[1]
    d.rounded_rectangle((cx - w / 2 - pad[0], y, cx + w / 2 + pad[0], y + h + 2 * pad[1]), r, fill=bg)
    d.text((cx, y + pad[1] - b[1]), txt, font=font, fill=fg, anchor='ma'); return y + h + 2 * pad[1]
def pagina(img, w, ang=0):
    p = img.resize((w, int(w * img.height / img.width)), Image.LANCZOS).convert('RGBA')
    s = Image.new('RGBA', (p.width + 60, p.height + 60), (0, 0, 0, 0)); ImageDraw.Draw(s).rectangle((30, 40, p.width + 30, p.height + 40), fill=(0, 0, 0, 150))
    s = s.filter(ImageFilter.GaussianBlur(14)); s.alpha_composite(p, (30, 30))
    return s.rotate(ang, Image.BICUBIC, expand=True) if ang else s
def alfa(im, a):
    if a >= 1: return im
    im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * a))); return im
def entra(t, t0, d=0.35): return ease((t - t0) / d)

def cena1(t):  # 0–4 s gancho
    im = kb(livro, 1.0 + 0.06 * t / 4, 0, -190 + 20 * t / 4).convert('RGBA')
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for y in range(0, 760): gd.line((0, y, W, y), fill=(0, 0, 0, int(170 * (1 - y / 760))))
    im.alpha_composite(g)
    a = entra(t, 0.15)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sombra_txt(lay, (W / 2, 120), 'Judas cita um livro', F(IK, 78), CREAM)
    sombra_txt(lay, (W / 2, 215), 'que NÃO está', F(IK, 92), YEL)
    sombra_txt(lay, (W / 2, 322), 'na sua Bíblia', F(IK, 92), YEL)
    if t > 1.2: pill(lay, W / 2, 450, 'Judas 1:14 cita o Livro de Enoque', F(IB, 40), (255, 255, 255, 235), DARK)
    im.alpha_composite(alfa(lay, a)); return im
def cena2(t):  # 4–7.5 s benefício
    im = kb(mesa, 1.12 - 0.08 * t / 3.5, 30 * t / 3.5, 0).convert('RGBA')
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for y in range(0, 800): gd.line((0, y, W, y), fill=(20, 6, 8, int(190 * (1 - y / 800))))
    im.alpha_composite(g); lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sombra_txt(lay, (W / 2, 150), 'A BÍBLIA ETÍOPE', F(SER, 92), GOLD)
    sombra_txt(lay, (W / 2, 260), 'tem 81 livros', F(SER, 112), CREAM)
    if t > 0.6: pill(lay, W / 2, 430, 'A sua tem 66. Leia os 15 que faltam.', F(IB, 40), YEL, DARK)
    im.alpha_composite(alfa(lay, entra(t, 0.1))); return im
def cena3(t):  # 7.5–11.5 s o conteúdo aberto (páginas reais do PDF)
    im = fundo.convert('RGBA')
    pill(im, W / 2, 150, '+ 15 LIVROS QUE FICARAM DE FORA', F(IK, 46), YEL, DARK)
    for k, (key, x, ang, t0) in enumerate([('capa', 10, 6, 0.0), ('eno', 500, -5, 0.45), ('ind', 230, 0, 0.9)]):
        e = entra(t, t0, 0.5); w = 540 if key != 'ind' else 600
        p = alfa(pagina(pg[key], w, ang), e)
        im.alpha_composite(p, (int(x), int(330 + 120 * (1 - e))))
    if t > 1.6:
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); a = entra(t, 1.6, 0.4)
        y = 1330
        for ln in ['Enoque · Jubileus · 1 e 2 Macabeus', 'Tobias · Judite · Sabedoria · Eclesiástico', 'Baruque · 3 e 4 Esdras · Salmo 151 e mais']:
            sombra_txt(lay, (W / 2, y), ln, F(IB, 44), CREAM); y += 72
        sombra_txt(lay, (W / 2, y + 30), 'Páginas reais do PDF', F(IS, 34), GOLD)
        im.alpha_composite(alfa(lay, a))
    return im
def cena4(t):  # 11.5–15 s cartão de preço
    im = fundo.convert('RGBA')
    sombra_txt(im, (W / 2, 120), 'BÍBLIA ETÍOPE COMPLETA', F(SER, 80), GOLD)
    sombra_txt(im, (W / 2, 225), '81 livros em português · PDF', F(IB, 44), CREAM)
    # celular com a capa
    e = entra(t, 0.0, 0.5); ph = Image.new('RGBA', (470, 900), (0, 0, 0, 0)); pd = ImageDraw.Draw(ph)
    pd.rounded_rectangle((0, 0, 469, 899), 60, fill=(18, 18, 20)); scr = pg['capa'].resize((420, 600), Image.LANCZOS)
    pd.rounded_rectangle((25, 25, 444, 874), 42, fill=(60, 20, 24)); ph.paste(scr, (25, 150))
    pd.rounded_rectangle((180, 44, 290, 70), 13, fill=(0, 0, 0))
    im.alpha_composite(alfa(ph, e), (int(305), int(340 + 60 * (1 - e))))
    # selo vermelho
    if t > 0.5:
        s = entra(t, 0.5, 0.3); r = int(170 * (0.6 + 0.4 * s))
        se = Image.new('RGBA', (400, 400), (0, 0, 0, 0)); sd = ImageDraw.Draw(se)
        sd.ellipse((200 - r, 200 - r, 200 + r, 200 + r), fill=RED, outline=(255, 255, 255), width=8)
        sd.text((200, 200 - r * 0.45), 'SÓ', font=F(IK, int(r * 0.32)), fill='white', anchor='mm')
        sd.text((200, 200 + r * 0.12), 'R$ 67', font=F(IK, int(r * 0.42)), fill='white', anchor='mm')
        sd.text((200, 200 + r * 0.58), 'no Pix', font=F(IB, int(r * 0.2)), fill='white', anchor='mm')
        im.alpha_composite(se.rotate(-10, Image.BICUBIC), (650, 820))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); y = 1300
    for ln in ['• 2.083 páginas com índice clicável', '• Lê no celular, tablet ou computador', '• Chega na hora · garantia de 7 dias']:
        sombra_txt(lay, (W / 2, y), ln, F(IB, 42), CREAM); y += 66
    im.alpha_composite(alfa(lay, entra(t, 0.8)))
    if t > 1.2:
        pu = 1 + 0.03 * math.sin((t - 1.2) * 6)
        bt = Image.new('RGBA', (W, 200), (0, 0, 0, 0)); bd = ImageDraw.Draw(bt); bw = 620 * pu
        bd.rounded_rectangle((W / 2 - bw / 2, 30, W / 2 + bw / 2, 30 + 120 * pu), 60, fill=YEL)
        bd.text((W / 2, 30 + 60 * pu), 'QUERO A MINHA  ›', font=F(IK, 52), fill=DARK, anchor='mm')
        im.alpha_composite(bt, (0, 1530))
    return im

CENAS = [(0, 4, cena1), (4, 7.5, cena2), (7.5, 11.5, cena3), (11.5, 15, cena4)]
def quadro(t):
    for i, (a, b, f) in enumerate(CENAS):
        if a <= t < b:
            im = f(t - a)
            if i > 0 and t - a < 0.35:  # transição cruzada
                pa, pb, pf = CENAS[i - 1]; prev = pf(pb - pa - 0.001 + (t - a))
                im = Image.blend(prev.convert('RGB'), im.convert('RGB'), (t - a) / 0.35)
            return im.convert('RGB')
    return CENAS[-1][2](CENAS[-1][1] - CENAS[-1][0] - 0.001).convert('RGB')

if __name__ == '__main__':
    out = sys.argv[1]
    if out.endswith('.png'):
        for k, t in enumerate([2.5, 6.5, 10.5, 14.5]): quadro(t).save(out.replace('.png', f'-{k + 1}.png'))
        sys.exit()
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-f', 'lavfi', '-t', str(DUR), '-i', 'anullsrc=r=44100:cl=stereo',
                          '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)): p.stdin.write(quadro(i / FPS).tobytes())
    p.stdin.close(); p.wait()
