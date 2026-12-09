#!/usr/bin/env python3
# Convertit la sauvegarde « gazette » d'Acquisitor (CSV) en fichier d'import de la Gazette (JSON).
# Usage : python3 aq-vers-gazette.py entree.csv sortie.json
import csv, json, sys
rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8-sig"), delimiter=";"))
out = []
for x in rows:
    nom = (x.get("company") or "").strip()
    if not nom or (x.get("stage") or "") in ("hors_cible", "bloque", "stop"):
        continue
    try:
        if float(x.get("distance_km") or 0) > 20: continue
    except ValueError:
        pass
    pro = x.get("category") == "artisan_pro"
    out.append({"nom": nom, "genre": "pro" if pro else "commerce", "commune": (x.get("city") or "").strip(),
                # artisans : souvent installés chez eux, donc commune seule, jamais la rue (vie privée)
                "adresse": "" if pro else (x.get("address") or "").strip(),
                "telephone": (x.get("phone") or "").strip(), "site": (x.get("website") or "").strip(),
                "email": (x.get("email") or "").strip(), "entrepreneur_individuel": False, "source": "acquisitor"})
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False)
print(len(rows), "lus,", len(out), "gardés")
