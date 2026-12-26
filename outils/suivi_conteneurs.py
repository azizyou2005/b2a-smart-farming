"""B2A Smart Container : met à jour chaque jour les dates (départ, arrivée prévue) des conteneurs en route.
Lit les envois dans Firestore, demande les dates à Traqo (secret TRAQO_API_KEY), écrit l'envoi et le lien des clients.
Le dépôt est PUBLIC : ne jamais afficher de numéro de conteneur, de nom, d'e-mail, ni le corps d'une réponse."""
import json, os, re, sys, time
from datetime import date, datetime, timedelta

P = "b2a-smart-farming"
FS = f"https://firestore.googleapis.com/v1/projects/{P}/databases/(default)/documents"
TQ = "https://traqocontainer.com/api/v1/container/"
PROPRIETAIRES = {"bayereabdoulaziz@gmail.com", "azizyou2005@yahoo.fr"}   # la clé Traqo ne sert qu'à ces entreprises
SCAC = {"maersk": "MAEU", "msc": "MSCU", "cma": "CMDU", "cosco": "COSU", "hapag": "HLCU", "one": "ONEY",
        "pil": "PCIU", "ever": "EGLV", "zim": "ZIMU"}
EXEMPLE = "CSQU3054383"


def jour(x):
    m = re.match(r"(20\d\d)-(\d\d)-(\d\d)", str(x or ""))
    try:
        return date(*map(int, m.groups())) if m else None
    except ValueError:
        return None


def lire(v):
    """valeur Firestore REST -> Python"""
    k, x = next(iter(v.items()))
    if k == "mapValue":
        return {a: lire(b) for a, b in x.get("fields", {}).items()}
    if k == "arrayValue":
        return [lire(b) for b in x.get("values", [])]
    return int(x) if k == "integerValue" else None if k == "nullValue" else x


def ecrire(x):
    if isinstance(x, dict):
        return {"mapValue": {"fields": {k: ecrire(v) for k, v in x.items()}}}
    return {"integerValue": str(x)} if isinstance(x, int) else {"stringValue": x}


def nc_ok(x):
    """chiffre de contrôle ISO 6346"""
    if not re.fullmatch(r"[A-Z]{4}\d{7}", x):
        return False
    val, m = 10, {}
    for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        if val % 11 == 0:
            val += 1
        m[c] = val
        val += 1
    s = sum((m[c] if c in m else int(c)) * 2 ** i for i, c in enumerate(x[:10]))
    return s % 11 % 10 == int(x[10])


def dates(d):
    """réponse Traqo -> (départ, arrivée au port, déjà arrivé)"""
    ev = [e for e in d.get("events_table") or [] if isinstance(e, dict)]
    dep = [jour(e.get("timestamp") or e.get("date") or e.get("timestamp_utc")) for e in ev if e.get("status") == "VDL"]
    dep = min([x for x in dep if x], default=None)
    ata = jour(d.get("ata"))
    return dep, ata or jour(d.get("eta")), bool(ata)


def plausible(sh, dep, arr, auj):
    """un conteneur sert à plusieurs voyages : on refuse les dates d'un autre voyage"""
    if not arr or arr < auj - timedelta(days=60) or arr > auj + timedelta(days=200):
        return False
    if dep and not timedelta(0) <= arr - dep <= timedelta(days=200):
        return False
    manuel = jour(sh.get("etd"))
    return not (manuel and dep and abs((manuel - dep).days) > 45) and not (manuel and arr < manuel)


def a_suivre(sh):
    n = str((sh.get("trk") or {}).get("nc") or "").replace(" ", "").upper()
    arr = jour(sh.get("arr"))   # une date future n'est qu'une prévision : on continue à suivre
    if sh.get("sample") or sh.get("id") == "esempio" or (arr and arr <= date.today()) or n == EXEMPLE or not nc_ok(n):
        return None
    return None if (sh.get("etaS") or {}).get("fin") == n else n


def main():
    import requests
    from google.auth.transport.requests import AuthorizedSession
    from google.oauth2 import service_account
    cle = os.environ.get("TRAQO_API_KEY", "").strip()
    if not cle:
        sys.exit("Secret TRAQO_API_KEY absent")
    fs = AuthorizedSession(service_account.Credentials.from_service_account_info(
        json.loads(os.environ["SA"]), scopes=["https://www.googleapis.com/auth/datastore"]))

    def docs(chemin):
        jeton = ""
        while True:
            r = fs.get(f"{FS}/{chemin}", params={"pageSize": 100, "pageToken": jeton}, timeout=60)
            if r.status_code != 200:
                sys.exit(f"Firestore : lecture refusée ({r.status_code})")
            j = r.json()
            yield from j.get("documents", [])
            jeton = j.get("nextPageToken", "")
            if not jeton:
                return

    def modifier(nom, champs, **cond):
        p = [("updateMask.fieldPaths", c) for c in champs] + list(cond.items())
        corps = {}
        for c, v in champs.items():
            a, *b = c.split(".")
            corps.setdefault(a, {}).update({b[0]: v}) if b else corps.__setitem__(a, v)
        return fs.patch("https://firestore.googleapis.com/v1/" + nom, params=p, timeout=60,
                        json={"fields": {k: ecrire(v) for k, v in corps.items()}}).status_code

    auj, vus, n = date.today(), {}, dict(entreprises=0, a_suivre=0, a_jour=0, modifies=0, en_attente=0, refuses=0, erreurs=0)
    for az in docs("sc_aziende"):
        if lire({"mapValue": az}).get("ownerEmail") not in PROPRIETAIRES:
            continue
        n["entreprises"] += 1
        for doc in docs("sc_aziende/" + az["name"].rsplit("/", 1)[1] + "/spedizioni"):
            sh = lire({"mapValue": doc})
            nc = a_suivre(sh)
            if not nc:
                continue
            n["a_suivre"] += 1
            if nc not in vus:
                sc = SCAC.get((sh.get("trk") or {}).get("car"))
                try:
                    r = requests.get(TQ + nc, params={"sealine": sc} if sc else {}, headers={"Authorization": "Bearer " + cle}, timeout=60)
                    print("Traqo :", r.status_code)
                    if r.status_code in (401, 402, 403):
                        sys.exit({401: "Clé Traqo refusée", 402: "Limite de l'offre Traqo atteinte", 403: "Developer mode non activé chez Traqo"}[r.status_code])
                    vus[nc] = (r.json().get("data") or {}) if r.status_code == 200 else {} if r.status_code == 404 else None
                except (requests.RequestException, ValueError):
                    vus[nc] = None
                time.sleep(2)
            if vus[nc] is None:
                n["erreurs"] += 1
                continue
            dep, arr, fini = dates(vus[nc])
            if not arr:
                n["en_attente"] += 1
                continue
            if not plausible(sh, dep, arr, auj):
                n["refuses"] += 1
                continue
            etd, eta = dep.isoformat() if dep else sh.get("etd") or "", arr.isoformat()
            ms = int(time.time() * 1000)
            src = {"t": ms, "n": "Traqo", **({"fin": nc} if fini else {})}
            n["modifies" if (etd, eta) != (sh.get("etd") or "", sh.get("eta") or "") else "a_jour"] += 1
            # currentDocument.updateTime : si quelqu'un modifie l'envoi en même temps, on n'écrase rien (prochain passage)
            if modifier(doc["name"], {"etd": etd, "eta": eta, "etaS": src, "upd": ms}, **{"currentDocument.updateTime": doc["updateTime"]}) != 200:
                n["erreurs"] += 1
                continue
            g = sh.get("offD")
            off = arr + timedelta(days=21 if g in (None, "") else max(0, round(float(g))))
            for c in sh.get("clients") or []:
                if c.get("tok"):
                    s = modifier(f"projects/{P}/databases/(default)/documents/sc_portale/{c['tok']}",
                                 {"ship.etd": etd, "ship.etaP": eta, "ship.eta": off.isoformat(), "upd": ms}, **{"currentDocument.exists": "true"})
                    n["erreurs"] += s not in (200, 404)
    print(json.dumps(n))
    if n["erreurs"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
