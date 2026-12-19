#!/usr/bin/env python3
"""Genera les claus d'accés de la pàgina /regal.

Cada comanda (número + nom) xifra l'enllaç del reproductor amb AES-GCM i una clau
derivada amb PBKDF2. A la web només hi ha dades xifrades: sense un número i un nom
vàlids no es pot treure l'enllaç.

Ús:
  python3 tools/regal_claus.py comandes.json "https://untitled.stream/embed/XXXX" > assets/regal-claus.json

comandes.json: [{"num": "#1001", "noms": [["Nom", "Cognom1 Cognom2"], "Nom Complet"]}, ...]
  Cada nom pot ser [nom, cognoms] o un text sencer. S'accepten: el nom sencer, només el nom
  de pila, i el nom de pila + el primer cognom. El número val amb # o sense.
"""
import sys, json, os, hashlib, base64, unicodedata, re
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ITER = 150000

def norm_num(s):
    return re.sub(r"\D", "", s)

def norm_nom(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^a-z0-9ñç ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def variants(noms):
    out = set()
    for n in noms:
        if isinstance(n, (list, tuple)):
            first, last = norm_nom(n[0] or ""), norm_nom(n[1] if len(n) > 1 and n[1] else "")
            if not first: first, last = last, ""
            if not first: continue
            f = first.split()
            out.add(first); out.add(f[0])
            if last:
                out.add(first + " " + last); out.add(f[0] + " " + last); out.add(f[0] + " " + last.split()[0])
        else:
            t = norm_nom(n or "").split()
            if not t: continue
            out.add(" ".join(t)); out.add(t[0])
            if len(t) > 1: out.add(" ".join(t[:2]))
    return {v for v in out if v}

def b64(b): return base64.b64encode(b).decode()

def main():
    comandes = json.load(open(sys.argv[1]))
    url = sys.argv[2]
    out = []
    for c in comandes:
        num = norm_num(c["num"])
        if not num: continue
        ident = hashlib.sha256(("bg-regal|" + num).encode()).hexdigest()[:16]
        for nom in sorted(variants(c["noms"])):
            # deterministes: si les comandes no canvien, el fitxer surt idèntic (no cal publicar res)
            salt = hashlib.sha256(("salt|" + num + "|" + nom).encode()).digest()[:16]
            iv = hashlib.sha256(("iv|" + num + "|" + nom + "|" + url).encode()).digest()[:12]
            key = hashlib.pbkdf2_hmac("sha256", (num + "|" + nom).encode(), salt, ITER, 32)
            ct = AESGCM(key).encrypt(iv, json.dumps({"u": url}).encode(), None)
            out.append({"id": ident, "s": b64(salt), "iv": b64(iv), "c": b64(ct)})
    out.sort(key=lambda e: (e["id"], e["s"]))
    json.dump({"it": ITER, "e": out}, sys.stdout, separators=(",", ":"))

if __name__ == "__main__":
    main()
