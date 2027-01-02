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
  // dépenses générales : couveuses et aménagement (investissement), personnel (charge)
  const gl = () => page.evaluate(() => window.B2A_COUV.bilan()), yr = y => page.evaluate(y => { const S = window.B2A_BILAN.compute(y), c = S.rows.find(r => r[0] === "Couvoir"); return { amort: S.det.filter(x => x.label === "Amortissement" && x.who.startsWith("Couvoir")).reduce((p, x) => p + x.amt, 0), couv: c ? c[1].d : 0, commun: (S.rows.find(r => r[0] === "Charges communes") || [0, { d: 0 }])[1].d }; }, y);
  const somme = async () => { let t = { amort: 0, couv: 0, commun: 0 }; const y = new Date().getFullYear(); for (const k of [y - 1, y]) { const r = await yr(k); for (const x in t) t[x] += r[x]; } return t; };
  let g = await gl(); eq(g.invest, 1500000, "investissement"); eq(g.courant, 60000, "charges"); eq(g.exploit, g.enc - g.couv - 60000, "résultat avant investissements"); eq(g.total, g.exploit - 1500000, "résultat global"); eq(g.enc, 624000, "encaissé");
  const a0 = await somme(); ok(a0.amort > 25000 && a0.amort < 60000, "amortissement d'environ 50 jours sur 5 ans : " + a0.amort);
  await page.locator("#cv-gadd").click(); await page.selectOption("#cv-gposte", "perso"); await page.fill("#cv-gmt", "45000"); await page.fill("#cv-gnote", "janvier");
  if (process.env.SHOT) await page.locator("#cv-gen-card").screenshot({ path: process.env.SHOT + "-gen.png" });
  await page.locator("#cv-gsave").click(); await W(500);
  eq((await gl()).courant, 105000, "salaire ajouté"); let a1 = await somme(); eq(a1.couv - a0.couv, 45000, "salaire dans le bilan annuel, groupe Couvoir"); eq(a1.commun, a0.commun, "compté aussi en charges communes");
  await page.locator("#cv-gadd").click(); await page.selectOption("#cv-gposte", "couveuse"); await page.fill("#cv-gmt", "900000"); await page.locator("#cv-gsave").click(); await W(500);
  g = await gl(); eq(g.invest, 2400000, "couveuse ajoutée"); a1 = await somme(); eq(a1.couv - a0.couv, 45000, "couveuse comptée en charge au lieu d'être amortie"); ok(a1.amort > a0.amort - 1 && a1.amort - a0.amort < 1000, "amortissement du jour");
  await page.locator("#cv-glist li", { hasText: "janvier" }).locator("button").click(); await page.fill("#cv-gmt", "50000"); await page.locator("#cv-gsave").click(); await W(500); eq((await gl()).courant, 110000, "dépense modifiée");
  await page.locator("#cv-glist li", { hasText: "janvier" }).locator("button").click(); await page.locator("#cv-gdel").click(); await page.locator("#cv-gdel").click(); await W(500); eq((await gl()).courant, 60000, "dépense supprimée");
  // sans le droit « argent » : carte cachée
  await page.evaluate(() => { const B = window.B2A, c = B.can; B.can = k => k === "argent" ? false : c(k); window.renderCouvoir(); window.__can = c; }); ok(await page.locator("#cv-gen-card").isHidden(), "argent visible sans le droit");
  await page.evaluate(() => { window.B2A.can = window.__can; window.renderCouvoir(); });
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
  const del = page.locator("#cv-bdetail .cvdeps li button").first(); await del.click(); await del.click(); await W(500); eq((await cost(id)).frais, 6000, "dépense supprimée");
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
