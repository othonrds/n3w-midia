import re, sys, urllib.parse, subprocess, os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, "..", "site")
W = "https://n3w-meta.othon-rdss.workers.dev/m/natal/kit/"
PIXEL = "1226670590022207"  # Pixel de Testes (BM Bruno, 15/12): padrão dos funis em teste
DEMO = open(os.path.join(D, "demo-token.txt")).read().strip()
def img(m): n, w = m.group(1), m.group(2); return "/_vercel/image?url=" + urllib.parse.quote(W + n + ".png", safe="") + "&w=" + w + "&q=75"
from variantes import ADVENTO
def build(src, dst, troca=(), versao="familia", secf="natal", marca="Kit Noite Feliz"):
    h = open(os.path.join(D, src), encoding="utf-8").read()
    for a, b in troca:
        assert h.count(a) == 1, ("troca", h.count(a), a[:60]); h = h.replace(a, b)
    h = h.replace("{{VERSAO}}", versao).replace("{{SECF}}", secf)
    h = re.sub(r"\{\{IMG:(\d\d):(\d+)\}\}", img, h)
    h = re.sub(r"\{\{RAW:(\d\d)\}\}", lambda m: W + m.group(1) + ".png", h)
    h = h.replace("{{PIXEL}}", PIXEL).replace("{{DEMO}}", DEMO)
    assert "{{" not in h, re.findall(r"\{\{[^}]*\}\}", h)[:3]
    tmp = dst + ".tmp"; open(tmp, "w", encoding="utf-8").write(h)
    subprocess.run([sys.executable, "/mnt/project-files/protecao/kit/bloco.py", marca, tmp, dst], check=True); os.remove(tmp)
build("index.src.html", os.path.join(S, "index.html"))
os.makedirs(os.path.join(S, "advento"), exist_ok=True)
build("index.src.html", os.path.join(S, "advento", "index.html"), ADVENTO, "advento", "natal-advento", "Kit Advento e Natal")
os.makedirs(os.path.join(S, "kit"), exist_ok=True)
build("kit.src.html", os.path.join(S, "kit", "index.html"))
