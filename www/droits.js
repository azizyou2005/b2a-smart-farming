/* B2A Smart Farming : droits des employés — B2A-HIGH-TECHNOLOGY-AUTOMATION · Bayere Abdoul Aziz
   Le propriétaire choisit, pour chaque employé, les parties de l'application qu'il voit
   (Réglages > Partager avec l'équipe > « Ce qu'il voit »).
   - Les droits sont dans farms/<code>/members/<uid>.perms ; liste et valeurs par défaut dans shim.js (B2A.PERMS).
   - Par défaut un employé ne voit pas l'argent (ventes, factures, caisse, bilan, rentabilité, prix, simulation).
   - Sans le droit « argent », les règles Firebase refusent aussi la lecture des factures, dépenses et prévisions.
   - Le propriétaire et l'application sans ferme partagée voient tout. */
(function(){
const B=window.B2A;if(!B||!B.can)return;
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* ---------- traductions ---------- */
const TR={
"Ce qu'il voit":["What they can see","Cosa vede","Lo que ve"],
"Fermer la liste":["Close the list","Chiudi l'elenco","Cerrar la lista"],
"Cochez ce que cet employé peut voir. Le changement arrive sur son téléphone dès qu'il a internet.":["Tick what this staff member can see. The change reaches their phone as soon as it is online.","Spunta ciò che questo dipendente può vedere. La modifica arriva sul suo telefono appena è connesso a internet.","Marque lo que este empleado puede ver. El cambio llega a su teléfono en cuanto tenga internet."],
"Enregistré.":["Saved.","Salvato.","Guardado."],
"Échec. Vérifiez la connexion.":["Failed. Check the connection.","Non riuscito. Controlla la connessione.","Error. Compruebe la conexión."],
"Argent caché":["Money hidden","Soldi nascosti","Dinero oculto"],
"Voit l'argent":["Sees money","Vede i soldi","Ve el dinero"],
"Argent et rentabilité":["Money and profitability","Soldi e redditività","Dinero y rentabilidad"],
"Ventes, factures, cahier de caisse, bilan de l'année, rentabilité des lots, prix et simulation":["Sales, invoices, cash book, year review, batch profitability, prices and simulation","Vendite, fatture, libro cassa, bilancio dell'anno, redditività dei lotti, prezzi e simulazione","Ventas, facturas, libro de caja, balance del año, rentabilidad de los lotes, precios y simulación"],
"Caméras de la ferme":["Farm cameras","Telecamere dell'azienda","Cámaras de la granja"],
"Voir les caméras en direct":["Watch the cameras live","Vedere le telecamere in diretta","Ver las cámaras en directo"],
"Personnel et équipe":["Staff and team","Personale e squadra","Personal y equipo"],
"Ses tâches du jour":["Their tasks for the day","I suoi compiti del giorno","Sus tareas del día"],
"Trouver un vétérinaire ou un technicien":["Find a vet or technician","Trovare un veterinario o un tecnico","Encontrar un veterinario o un técnico"],
"Saisie du jour":["Daily entry","Inserimento del giorno","Registro del día"],
"Couveuses, couvées et vente des poussins":["Incubators, batches and chick sales","Incubatrici, covate e vendita dei pulcini","Incubadoras, nidadas y venta de pollitos"],
"Fabriquer l'aliment et calculer son coût":["Make feed and work out its cost","Prepara il mangime e calcolane il costo","Fabricar el pienso y calcular su coste"],
"Œufs, morts, aliment et eau du jour":["Today's eggs, deaths, feed and water","Uova, morti, mangime e acqua di oggi","Huevos, bajas, pienso y agua del día"],
"Vaccins, traitements et rappels":["Vaccines, treatments and reminders","Vaccini, trattamenti e promemoria","Vacunas, tratamientos y recordatorios"],
"Signes de maladie, causes probables, analyse photo":["Disease signs, likely causes, photo analysis","Segni di malattia, cause probabili, analisi foto","Signos de enfermedad, causas probables, análisis de fotos"],
"Aliment, eau, lumière, ventilation et alertes à distance":["Feed, water, light, ventilation and remote alerts","Mangime, acqua, luce, ventilazione e avvisi a distanza","Pienso, agua, luz, ventilación y alertas a distancia"],
"Acheter et vendre œufs, volailles, aliment, matériel":["Buy and sell eggs, poultry, feed, equipment","Comprare e vendere uova, pollame, mangime, attrezzature","Comprar y vender huevos, aves, pienso, equipos"]};
{const D=window.B2A_DICT=window.B2A_DICT||{};["en","it","es"].forEach((lg,i)=>{D[lg]=D[lg]||{};for(const k in TR)if(D[lg][k]==null)D[lg][k]=TR[k][i]})}

/* ---------- ce qui est caché pour chaque droit retiré ---------- */
const COUTS=["prixVente","prixSemence","coutPlants","coutLabour","coutEngrais","coutPhyto","coutMO","coutIrrigation","coutAutres","investissement"];
const SEL={
 argent:["#tab-ventes",'.np-item[data-p="ventes"]','.np-item[data-p="@bilan"]',"#sim-home",".perm-argent",...COUTS.map(f=>`.wiz .field[data-f="${f}"]`)],
 saisie:["#tab-saisie",'.np-item[data-p="saisie"]'],
 calendrier:["#tab-calendrier",'.np-item[data-p="calendrier"]',"#goCal"],
 diagnostic:["#tab-diagnostic",'.np-item[data-p="diagnostic"]'],
 formules:["#tab-formules",'.np-item[data-p="formules"]'],
 couvoir:["#tab-couvoir",'.np-item[data-p="couvoir"]'],
 poulailler:["#tab-poulailler",'.np-item[data-p="poulailler"]'],
 cameras:['.np-item[data-p="@cameras"]',"#cam-home"],
 personnel:["#tab-personnel",'.np-item[data-p="personnel"]'],
 marche:["#tab-marche",'.np-item[data-p="marche"]'],
 services:['.np-item[data-p="@services"]']};
const css=el("style");
css.textContent=Object.entries(SEL).map(([k,a])=>a.map(x=>`html.pno-${k} ${x}`).join(",")+"{display:none!important}").join("\n")+`
.np-cat.np-vide{display:none!important}
.dr-box{flex-basis:100%;display:grid;gap:8px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
.dr-box[hidden]{display:none}
.dr-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;align-items:start;cursor:pointer}
.dr-row input{width:22px;height:22px;margin:2px 0 0}
.dr-row b{font-size:15px}.dr-row small{grid-column:2;color:var(--muted);font-size:13px;line-height:1.3}
.dr-pill{font-size:12px;padding:2px 8px;border-radius:99px;background:var(--bg);border:1px solid var(--line)}`;
document.head.append(css);

/* ---------- application des droits sur ce téléphone ---------- */
function apply(){const H=document.documentElement;
  B.PERMS.forEach(([k])=>H.classList.toggle("pno-"+k,!B.can(k)));
  /* catégorie du menu sans aucune fonction visible : bouton caché */
  let n=0;document.querySelectorAll(".np-cat").forEach(g=>{
    const vis=[...g.querySelectorAll(".np-item")].some(b=>getComputedStyle(b).display!=="none");g.classList.toggle("np-vide",!vis);
    const cb=$("tab-cat-"+g.dataset.cat);if(cb){cb.style.display=vis?"":"none";if(vis)n++}});
  const nav=document.querySelector("nav.tabs.nav5");if(nav)nav.style.setProperty("--navn",String(n+1));
  /* écran ouvert qui n'est plus autorisé : retour à l'accueil */
  const cur=Object.keys(B.TAB_PERM).find(t=>{const v=$("v-"+t);return v&&!v.hidden&&!B.tabOk(t)});
  if(cur){const h=$("tab-tableau");if(h)h.click()}}
apply();addEventListener("b2a-team",apply);setTimeout(apply,0);

/* ---------- écran du propriétaire : droits de chaque employé ---------- */
const openIds=new Set();
B.droitsBtn=(li,m,fsP)=>{
  const P=B.permsOf(m);
  li.append(el("span","dr-pill",P.argent?"Voit l'argent":"Argent caché"));
  const b=el("button","btn small ghost",openIds.has(m.id)?"Fermer la liste":"Ce qu'il voit");b.type="button";li.append(b);
  const box=el("div","dr-box");box.hidden=!openIds.has(m.id);
  box.append(el("p","note","Cochez ce que cet employé peut voir. Le changement arrive sur son téléphone dès qu'il a internet."));
  const msg=el("span","msg");msg.setAttribute("aria-live","polite");
  B.PERMS.forEach(([k,t,d])=>{const r=el("label","dr-row");const cb=el("input");cb.type="checkbox";cb.checked=P[k];
    cb.onchange=async()=>{cb.disabled=true;msg.className="msg";msg.textContent="";const nv=Object.assign({},B.permsOf(m),{[k]:cb.checked});
      try{await (await fsP()).doc("farms/"+B.farm+"/members/"+m.id).update({perms:nv});m.perms=nv;msg.className="msg good";msg.textContent="Enregistré."}
      catch(e){cb.checked=!cb.checked;msg.className="msg err";msg.textContent="Échec. Vérifiez la connexion."}cb.disabled=false};
    r.append(cb,el("b",null,t),el("small",null,d));box.append(r)});
  box.append(msg);li.append(box);
  b.onclick=()=>{const o=box.hidden;box.hidden=!o;if(o)openIds.add(m.id);else openIds.delete(m.id);b.textContent=o?"Fermer la liste":"Ce qu'il voit"}};
})();
