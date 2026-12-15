import re, sys, urllib.parse, subprocess, os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, "..", "site")
W = "https://n3w-meta.othon-rdss.workers.dev/m/natal/kit/"
PIXEL = "1825115638683940"  # pixel da EG (padrão atual dos funis em teste); trocar aqui se o Othon escolher outro
DEMO = open(os.path.join(D, "demo-token.txt")).read().strip()
def img(m): n, w = m.group(1), m.group(2); return "/_vercel/image?url=" + urllib.parse.quote(W + n + ".png", safe="") + "&w=" + w + "&q=75"
def build(src, dst):
    h = open(os.path.join(D, src), encoding="utf-8").read()
    h = re.sub(r"\{\{IMG:(\d\d):(\d+)\}\}", img, h)
    h = re.sub(r"\{\{RAW:(\d\d)\}\}", lambda m: W + m.group(1) + ".png", h)
    h = h.replace("{{PIXEL}}", PIXEL).replace("{{DEMO}}", DEMO)
    assert "{{" not in h, re.findall(r"\{\{[^}]*\}\}", h)[:3]
    tmp = dst + ".tmp"; open(tmp, "w", encoding="utf-8").write(h)
    subprocess.run([sys.executable, "/mnt/project-files/protecao/kit/bloco.py", "Kit Noite Feliz", tmp, dst], check=True); os.remove(tmp)
build("index.src.html", os.path.join(S, "index.html"))
os.makedirs(os.path.join(S, "kit"), exist_ok=True)
build("kit.src.html", os.path.join(S, "kit", "index.html"))
