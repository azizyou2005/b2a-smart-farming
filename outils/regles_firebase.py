"""Compare les règles Firebase en ligne (Firestore et Storage du projet b2a-smart-farming) avec
firestore.rules et storage.rules de ce dépôt, puis les publie si PUBLIER=oui.
Utilise la clé du compte de service (secret PLAY_SERVICE_ACCOUNT_JSON)."""
import difflib, json, os, sys, requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

P = "b2a-smart-farming"
B = "https://firebaserules.googleapis.com/v1/"
PUBLIER = os.environ.get("PUBLIER", "non") == "oui"
cr = service_account.Credentials.from_service_account_info(
    json.loads(os.environ["SA"]), scopes=["https://www.googleapis.com/auth/cloud-platform"])
cr.refresh(Request())
H = {"Authorization": "Bearer " + cr.token, "Content-Type": "application/json"}


def call(m, u, ok404=False, **k):
    r = requests.request(m, B + u, headers=H, timeout=60, **k)
    print(m, u.split("?")[0], r.status_code)
    if ok404 and r.status_code == 404:
        return None
    if r.status_code >= 300:
        print(r.text[:1500])
        sys.exit(1)
    return r.json()


def norm(s):
    return [l.rstrip() for l in s.strip().splitlines()]


cibles = [("cloud.firestore", "firestore.rules")]
# Storage : la release s'appelle firebase.storage/<bucket>
rels = call("GET", f"projects/{P}/releases?pageSize=50").get("releases", [])
for r in rels:
    n = r["name"].split("/releases/", 1)[1]
    if n.startswith("firebase.storage/"):
        cibles.append((n, "storage.rules"))

change = False
for rel, fichier in cibles:
    local = open(fichier, encoding="utf8").read()
    r = call("GET", f"projects/{P}/releases/{rel}", ok404=True)
    enligne = ""
    if r:
        rs = call("GET", r["rulesetName"])
        enligne = rs["source"]["files"][0]["content"]
    d = list(difflib.unified_diff(norm(enligne), norm(local), "en ligne", fichier, lineterm=""))
    print(f"\n===== {rel} ({fichier}) : {'identique' if not d else str(len(d)) + ' lignes de différence'}")
    print("\n".join(d[:400]))
    if d and PUBLIER:
        nr = call("POST", f"projects/{P}/rulesets",
                  json={"source": {"files": [{"name": fichier, "content": local}]}})
        call("PATCH", f"projects/{P}/releases/{rel}",
             json={"release": {"name": f"projects/{P}/releases/{rel}", "rulesetName": nr["name"]}})
        print(f"PUBLIÉ : {rel} -> {nr['name']}")
        change = True
print("\nTerminé." + ("" if PUBLIER else " (simple comparaison : rien n'a été publié)"))
