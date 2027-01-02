// Heure de saisie automatique : visible dans l'onglet Saisies, gardée après correction, à l'heure du téléphone qui a rempli.
import { launch, openApp } from "./harness.mjs";
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const browser = await launch();
try {
  const { page, errors, ctx } = await openApp(browser, { lang: "fr" });
  const open = async () => {
    await page.evaluate(() => document.getElementById("tab-tableau").click()); await page.waitForTimeout(300);
    if (!await page.locator("#lotdetail .subtabs").isVisible().catch(() => false)) await page.locator("#lots .lot").first().click();
    await page.waitForTimeout(400); await page.locator("#lotdetail .subtabs button[data-k=saisies]").click(); await page.waitForTimeout(300); };
  const row = () => page.locator("#lotdetail table.data tbody tr").first().locator("td").first().innerText();
  const key = () => page.evaluate(() => "L1_" + new Date().toISOString().slice(0, 10));
  const get = async () => { const k = await key(); return page.evaluate(k => JSON.parse(localStorage.getItem("b2a-farm-data-v1")).saisies[k], k); };
  const save = async v => { await page.evaluate(() => document.getElementById("tab-saisie").click()); await page.locator("#s-lot").selectOption("L1");
    await page.locator("#s-oeufs").fill(v); await page.locator("#s-save").click(); await page.waitForTimeout(600); };
  const edit = async f => { const k = await key(); await page.evaluate(async ([k, f]) => { const d = (await window.B2A.getDb()).doc("saisies/" + k); if (!f) return d.delete(); const x = { ...(await d.get()).data(), ...f }; Object.keys(x).forEach(n => x[n] === null && ["createdAt", "createdBy", "tz", "updatedTz"].includes(n) && delete x[n]); await d.set(x); }, [k, f]); await page.waitForTimeout(500); };
  // nouvelle fiche
  await edit(null); await save("23");
  let s = await get(); ok(s.createdAt && s.createdAt === s.updatedAt && s.createdBy && s.tz != null, "nouvelle fiche : " + JSON.stringify(s));
  await open(); ok(/\d\d:\d\d/.test(await row()) && !/corrigé/.test(await row()), "heure absente : " + await row());
  // fiche remplie il y a 2 h, à 06:30 sur le téléphone de la ferme (autre fuseau), puis corrigée : valable à toute heure
  const t = Math.floor(Date.now() / 6e4 - 120) * 6e4, tz = (Date.parse(new Date().toISOString().slice(0, 10) + "T06:30:00Z") - t) / 6e4;
  await edit({ createdAt: t, updatedAt: t, tz, updatedTz: tz, createdBy: "awa", by: "awa" }); await save("25");
  s = await get(); ok(s.createdAt === t && s.createdBy === "awa" && s.tz === tz && s.oeufs === 25, "correction : première heure perdue " + JSON.stringify(s));
  await open(); const r = await row(); ok(/06:30/.test(r) && /corrigé/.test(r), "affichage après correction : " + r);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  // ancienne fiche (version 60.42) : seulement updatedAt
  await edit({ createdAt: null, createdBy: null, tz: null, updatedTz: null }); await open(); ok(/\d\d:\d\d/.test(await row()), "ancienne fiche sans heure");
  errors.forEach(e => fails.push(e)); await ctx.close();
} finally { await browser.close(); }
if (fails.length) { console.error("ÉCHEC heure de saisie :\n- " + fails.join("\n- ")); process.exit(1); }
console.log("Heure de saisie OK");
