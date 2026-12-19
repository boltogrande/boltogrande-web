#!/usr/bin/env python3
"""Genera les claus d'accés de la pàgina /regal.

Cada comanda (número + nom) xifra l'enllaç del reproductor amb AES-GCM i una clau
derivada amb PBKDF2. A la web només hi ha dades xifrades: sense un número i un nom
vàlids no es pot treure l'enllaç.

Ús:
  python3 tools/regal_claus.py comandes.json "https://untitled.stream/embed/XXXX" > assets/regal-claus.json

comandes.json: [{"num": "#1001", "noms": ["Nom Cognom", "Altre nom de l'enviament"]}, ...]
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

def b64(b): return base64.b64encode(b).decode()

def main():
    comandes = json.load(open(sys.argv[1]))
    url = sys.argv[2]
    out = []
    for c in comandes:
        num = norm_num(c["num"])
        if not num: continue
        ident = hashlib.sha256(("bg-regal|" + num).encode()).hexdigest()[:16]
        for nom in sorted({norm_nom(n) for n in c["noms"] if norm_nom(n)}):
            salt, iv = os.urandom(16), os.urandom(12)
            key = hashlib.pbkdf2_hmac("sha256", (num + "|" + nom).encode(), salt, ITER, 32)
            ct = AESGCM(key).encrypt(iv, json.dumps({"u": url}).encode(), None)
            out.append({"id": ident, "s": b64(salt), "iv": b64(iv), "c": b64(ct)})
    json.dump({"it": ITER, "e": out}, sys.stdout, separators=(",", ":"))

if __name__ == "__main__":
    main()
