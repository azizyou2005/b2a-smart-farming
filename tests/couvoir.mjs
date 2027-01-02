// Couvoir : œufs achetés, de la ferme ou mixtes ; dépenses de la couvée ; bénéfice ; anciennes couvées ; bilan annuel.
import { launch, openApp } from "./harness.mjs";
const fails = [], eq = (a, b, m) => { if (Math.abs(a - b) > 0.01) fails.push(`${m} : ${a} au lieu de ${b}`); }, ok = (c, m) => { if (!c) fails.push(m); };
const browser = await launch();
try {
  const { page, errors, ctx } = await openApp(browser, { lang: "fr" });
  const W = t => page.waitForTimeout(t);
  const cost = id => page.evaluate(id => { const C = window.B2A_COUV, b = C.batches().find(x => x.id === id), s = C.sale(b); return { ...s.c, benef: s.benefReel ?? s.benef, src: C.src(b), b }; }, id);
  await page.evaluate(() => document.getElementById("tab-couvoir").click()); await W(500);
  // couvée mixte 500 × 300 + 200 × 87, 5 000 F de frais
  let c = await cost("B1"); eq(c.achat, 150000, "achat"); eq(c.ferme, 17400, "valeur ferme"); eq(c.frais, 5000, "frais"); eq(c.total, 172400 + c.elec, "total"); eq(c.sorti, 155000 + c.elec, "argent dépensé");
  // terminée : 624 000 F encaissés
  c = await cost("B2"); eq(c.benef, 624000 - 180000 - 34800 - c.elec, "bénéfice réalisé");
  // ancienne couvée « mes poules » : même coût qu'avant (100 × 80 + 2 000)
  c = await cost("B3"); ok(c.src.k === "ferme", "ancienne couvée mal reconnue"); eq(c.ferme, 8000, "ancien prix"); eq(c.achat, 0, "ancien achat"); eq(c.frais, 2000, "anciens frais");
  // nouvelle couvée mixte par le formulaire
  await page.locator("#cv-newbatch").click(); await page.locator("#cv-bsrc [data-s=mixte]").click();
  await page.fill("#cv-bnach", "100"); await page.fill("#cv-bnfer", "50"); await page.fill("#cv-bcout", "300"); await page.fill("#cv-bval", "90"); await W(200);
  ok(/34.500 F/.test(await page.locator("#cv-bcheck").innerText()), "coût des œufs absent du formulaire");
  if (process.env.SHOT) await page.locator("#cv-bform").screenshot({ path: process.env.SHOT + "-form.png" });
  await page.locator("#cv-bsave").click(); await W(600);
  const id = await page.evaluate(() => window.B2A_COUV.batches().slice().sort((a, b) => b.createdAt - a.createdAt)[0].id);
  c = await cost(id); ok(c.b.oeufs === 150 && c.b.source === "mixte" && c.b.oeufsFerme === 50, "couvée mixte mal enregistrée"); eq(c.oeufs, 34500, "œufs");
  // dépenses : ajouter deux, le prix de vente non enregistré ne doit pas se perdre, supprimer une
  const add = async (cat, v) => { await page.selectOption("#cv-dcat", cat); await page.fill("#cv-dmt", v); await page.locator("button:has-text('Ajouter la dépense')").click(); await W(500); };
  await page.fill("#cv-sprix", "800"); await add("transport", "4000"); await add("sante", "6000");
  c = await cost(id); eq(c.frais, 10000, "dépenses ajoutées"); eq(c.b.frais, 10000, "total pour anciennes versions"); eq(c.b.prixVente, 800, "prix perdu");
  if (process.env.SHOT) await page.locator("#cv-bdetail").screenshot({ path: process.env.SHOT + "-detail.png" });
  const del = page.locator(".cvdeps li button").first(); await del.click(); await del.click(); await W(500); eq((await cost(id)).frais, 6000, "dépense supprimée");
  // résultats par provenance
  await page.fill("#cv-r4", "80"); await page.fill("#cv-r5", "60"); await page.locator("#cv-bdetail .btnrow .btn >> nth=0").click(); await W(400);
  ok((await cost(id)).b.eclos == null, "éclos ferme > œufs de la ferme accepté");
  await page.fill("#cv-r5", "40"); await page.locator("#cv-bdetail .btnrow .btn >> nth=1").click(); await W(600);
  c = await cost(id); ok(c.b.eclos === 120 && c.b.statut === "terminee", "résultats mixtes " + JSON.stringify(c.b));
  const t = await page.locator("#cv-srccmp").innerText(); ok(/83 %/.test(t) && /de moins/.test(t), "comparaison : " + t); // (500+80)/700 = 83 %
  if (process.env.SHOT) await page.locator("#cv-sales-card").screenshot({ path: process.env.SHOT + "-ventes.png" });
  // modifier garde la provenance ; passer de mixte à achetés garde le total
  await page.locator("#cv-bdetail button:text-is('Modifier')").click(); await W(300); ok(await page.inputValue("#cv-bnfer") === "50", "modification : œufs ferme perdus");
  await page.locator("#cv-bsrc [data-s=achat]").click(); ok(await page.inputValue("#cv-boeufs") === "150", "total perdu");
  errors.forEach(e => fails.push(e)); await ctx.close();
} finally { await browser.close(); }
if (fails.length) { console.error("ÉCHEC couvoir :\n- " + fails.join("\n- ")); process.exit(1); }
console.log("Couvoir OK");
