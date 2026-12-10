#!/usr/bin/env python3
# Convertit les sauvegardes d'Acquisitor (CSV) en fichier d'import de Kokoricool Vendôme (JSON).
# Karl, 10/12/2026 : on prend les entreprises de TOUTES les marques (pas seulement « gazette »),
# jamais les clients particuliers (source « client »), jamais les désinscrits / bloqués / hors cible.
# Usage : python3 aq-vers-gazette.py sortie.json entree1.csv [entree2.csv ...]
import csv, json, sys, re
PRO = {"artisan_pro", "btp", "nettoyage", "bureaux", "conciergerie", "Services aux entreprises"}
COM = {"commerces", "commercant", "restos", "hebergement", "loisirs", "alimentaire", "Restauration rapide", "Restauration", "Prêt à porter"}
STOP_STAGE = {"hors_cible", "bloque", "stop"}
rows = []
for f in sys.argv[2:]:
    rows += list(csv.DictReader(open(f, encoding="utf-8-sig"), delimiter=";"))
stop = {(x.get("email") or "").strip().lower() for x in rows if (x.get("stage") or "") in STOP_STAGE}
vus, out = set(), []
for x in rows:
    nom = (x.get("company") or "").strip()
    cat = (x.get("category") or "").strip()
    email = (x.get("email") or "").strip().lower()
    if not nom or (x.get("source") or "") == "client" or (x.get("stage") or "") in STOP_STAGE: continue
    if cat not in PRO and cat not in COM: continue
    if email in stop: email = ""
    try:
        if x.get("distance_km") and float(x["distance_km"]) > 20: continue
    except ValueError:
        pass
    cle = re.sub(r"\W+", "", (nom + (x.get("city") or "")).lower())
    if cle in vus:
        if email:  # garder l'e-mail si la 1re ligne n'en avait pas
            for o in out:
                if o["_k"] == cle and not o["email"]: o["email"] = email
        continue
    vus.add(cle)
    pro = cat in PRO
    out.append({"_k": cle, "nom": nom, "genre": "pro" if pro else "commerce", "commune": (x.get("city") or "").strip(),
                # artisans : souvent installés chez eux, donc commune seule, jamais la rue (vie privée)
                "adresse": "" if pro else (x.get("address") or "").strip(),
                "telephone": (x.get("phone") or "").strip(), "site": (x.get("website") or "").strip(),
                "email": email, "entrepreneur_individuel": False, "source": "acquisitor"})
for o in out: o.pop("_k")
json.dump(out, open(sys.argv[1], "w"), ensure_ascii=False)
print(len(rows), "lus,", len(out), "gardés,", sum(1 for o in out if o["email"]), "avec e-mail")
