// Page d'administration, onglet Contacts : e-mails et téléphones des inscrits, filtres, recherche et export (Firebase simulé).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { launch, ROOT } from "./harness.mjs";

const dir = process.argv[2] || join(ROOT, "www");
const T = { js: "text/javascript", html: "text/html", png: "image/png" };
const DB = { inscriptions: {
  a: { prenom: "Awa", nom: "Exemple", ville: "Koudougou", pays: "Burkina Faso", elevage: "Volaille", statut: "approuve", email: "awa@exemple.com", creeLe: 3 },
  b: { prenom: "Issa", nom: "Exemple", ville: "Bamako", pays: "Mali", elevage: "Porcs", statut: "approuve", creeLe: 2 },
  c: { prenom: "=1+1", nom: "Test", ville: "Lomé", pays: "Togo", elevage: "Volaille", statut: "bloque", creeLe: 1 } },
  marche_vendeurs: { a: { tel: "70 00 00 01", statut: "actif", taux: 5 } }, marche_contacts: { o1: { acheteur: "a", tel: "+22670000001" }, o2: { acheteur: "b", tel: "60000002" } } };
const STUB = `(()=>{const DB=${JSON.stringify(DB)};const ts=n=>({seconds:n*1e6+1.79e9,toMillis:()=>(n*1e6+1.79e9)*1e3,toDate(){return new Date(this.toMillis())}});
const docs=c=>Object.entries(DB[c]||{}).map(([id,d])=>({id,exists:true,data:()=>({...d,...(d.creeLe?{creeLe:ts(d.creeLe)}:{})})}));
const q=c=>({where:()=>q(c),orderBy:()=>q(c),limit:()=>q(c),get:async()=>({docs:docs(c),size:docs(c).length}),onSnapshot(f){setTimeout(()=>f({docs:docs(c),size:docs(c).length,forEach:g=>docs(c).forEach(g)}),20);return()=>{}}});
const fs=()=>({collection:q,doc:()=>({onSnapshot(f){setTimeout(()=>f({exists:false,data:()=>({})}),20);return()=>{}},get:async()=>({exists:false,data:()=>({})})})});
const auth=()=>({onAuthStateChanged(f){setTimeout(()=>f({uid:"x",email:"b2a@exemple.com",isAnonymous:false}),10)},signOut(){}});
window.firebase={initializeApp(){},firestore:fs,auth,storage:()=>({ref:()=>({})})}})();`;

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
await ctx.route("**/*", r => { const u = r.request().url();
  if (u.includes("config.js")) return r.fulfill({ body: "window.B2A_FIREBASE={};", contentType: T.js });
  if (u.includes("firebase-app-compat")) return r.fulfill({ body: STUB, contentType: T.js });
  if (!u.startsWith("https://app/")) return r.abort();
  try { const p = u.slice(12).split("?")[0]; return r.fulfill({ body: readFileSync(join(dir, p)), contentType: T[p.split(".").pop()] || "text/plain" }); } catch { return r.fulfill({ status: 404 }); } });
const page = await ctx.newPage(); const errors = []; page.on("pageerror", e => errors.push(String(e)));
await page.goto("https://app/utilisateurs.html"); await page.waitForTimeout(500);
await page.click('.an-tab[data-k="contacts"]'); await page.waitForTimeout(500);
const n = () => page.locator(".ct-u").count();
assert.equal(await n(), 3);
const A = page.locator(".ct-u").nth(0);
assert.match(await A.innerText(), /awa@exemple\.com/);
assert.equal(await A.locator(".ct-v").count(), 2); // même numéro donné deux fois : affiché une fois
assert.equal(await A.locator('a[href^="mailto:"]').getAttribute("href"), "mailto:awa@exemple.com");
assert.equal(await page.locator(".ct-u").nth(1).locator('a[href*="wa.me"]').getAttribute("href"), "https://wa.me/22360000002");
for (const [f, k] of [["mail", 1], ["tel", 2], ["sans", 1], ["tous", 3]]) { await page.click(`#ct-filter [data-f=${f}]`); assert.equal(await n(), k, f); }
await page.fill("#ct-q", "bamako"); assert.equal(await n(), 1); await page.fill("#ct-q", "");
const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#ct-csv")]);
const csv = readFileSync(await dl.path(), "utf8");
assert.equal(csv.split("\r\n").length, 4); assert.ok(csv.includes(`"'=1+1 Test"`)); assert.ok(csv.includes('"+226 700 000 01"'));
assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "débordement horizontal");
if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE, fullPage: true });
assert.deepEqual(errors, []);
await browser.close();
console.log("Page d'administration, onglet Contacts : OK");
