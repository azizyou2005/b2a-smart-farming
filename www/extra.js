/* B2A Smart Farming : réglages, code d'accès IA et guide santé hors ligne */
(function(){
const B=window.B2A;const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
let db=null,lots=[];
B.getDb().then(d=>{db=d;db.collection("lots").onSnapshot(s=>{lots=s.docs.map(x=>({id:x.id,...x.data()})).filter(l=>l.actif!==false);fillLots()},()=>{});
  if(B.cloudFail)msg("La ferme partagée n'a pas pu se connecter (première ouverture sans internet ?). Les saisies restent sur ce téléphone en attendant.");
  if(B.team.statut==="attente")msg("Votre demande est en attente : le propriétaire de la ferme doit vous accepter. L'application s'ouvrira dès qu'il aura accepté.");
  if(B.team.statut==="retire")msg("Le propriétaire vous a retiré de cette ferme. Vous pouvez quitter la ferme dans Réglages.")});
addEventListener("b2a-full",()=>msg("La mémoire du téléphone est pleine : téléchargez une sauvegarde dans Réglages."));
function msg(t){const m=$("dbmsg");if(!m)return;m.textContent=t;m.className="msg err";m.hidden=false}

/* ================= Réglages ================= */
const band=document.querySelector(".band-in");
const gear=el("button","gearbtn");gear.type="button";gear.setAttribute("aria-label","Réglages");
gear.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
if(band)band.append(gear);
const sheet=el("div","sheet");sheet.id="x-set";sheet.hidden=true;sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-labelledby","x-set-t");
sheet.innerHTML=`<div class="sheet-in">
  <div class="row between sheet-head"><button class="back" type="button" id="x-back">‹ Retour</button><h2 class="sec" id="x-set-t">Réglages</h2><button class="btn small" type="button" id="x-close">Fermer</button></div>
  <section class="card">
    <h3 class="sec">Votre nom</h3>
    <p class="note">Il s'affiche à côté de vos saisies pour que l'équipe sache qui a fait quoi.</p>
    <div class="row"><input type="text" id="x-nom" placeholder="ex. Moussa" style="max-width:240px"><button class="btn small" id="x-nsave" type="button">Enregistrer</button><span class="msg" id="x-nmsg"></span></div>
  </section>
  <section class="card" id="x-compte" hidden><h3 class="sec">Mon compte (e-mail)</h3><div id="x-cbox" style="display:grid;gap:10px"></div></section>
  <section class="card"><h3 class="sec">Partager avec l'équipe</h3><p class="note" id="x-sst"></p><div id="x-sync" style="display:grid;gap:10px"></div></section>
  <section class="card">
    <h3 class="sec">Sauvegarde</h3>
    <div class="x-warn"><b>Attention avant de désinstaller l'application</b>
      <span>La désinstallation efface toutes les données remplies sur ce téléphone (lots, saisies, soins, formules, factures).</span>
      <ol><li>Avant de désinstaller : touchez « Télécharger une sauvegarde » et gardez le fichier (ou envoyez-le-vous par WhatsApp).</li>
      <li>Après la réinstallation : ouvrez Réglages, puis « Importer une sauvegarde » et choisissez ce fichier.</li></ol></div>
    <p class="note" id="x-blast"></p>
    <div class="row"><button class="btn small" id="x-export" type="button">Télécharger une sauvegarde</button>
      <label class="btn small ghost" for="x-import">Importer une sauvegarde</label><input type="file" id="x-import" accept="application/json,.json" hidden></div>
    <span class="msg" id="x-bmsg"></span>
  </section>
  <section class="card" id="x-inst">
    <h3 class="sec">Installer l'application</h3>
    <p class="note">Android (Chrome) : menu ⋮ puis “Ajouter à l'écran d'accueil”. iPhone (Safari) : bouton Partager puis “Sur l'écran d'accueil”. Après la première ouverture, l'application marche sans internet.</p>
    <div class="row"><button class="btn small" id="x-install" type="button" hidden>Installer maintenant</button>
      <button class="btn small ghost" id="x-apk" type="button">Installer depuis Google Play (Android)</button></div>
    <span class="msg" id="x-amsg" aria-live="polite"></span>
    <div class="x-ios" id="x-ios"><b>iPhone et iPad (Apple)</b>
      <span>L'application n'est pas encore sur l'App Store. Installez-la en raccourci, c'est la même application :</span>
      <ol><li>Ouvrez le lien de l'application dans Safari (pas dans WhatsApp ni Chrome).</li>
      <li>Touchez le bouton Partager (carré avec une flèche vers le haut), en bas de l'écran.</li>
      <li>Descendez et touchez “Sur l'écran d'accueil”, puis “Ajouter”.</li>
      <li>Lancez l'application avec son icône sur l'écran d'accueil.</li></ol>
      <div class="row"><button class="btn small ghost" id="x-ioscopy" type="button">Copier le lien pour Safari</button><span class="msg" id="x-iosmsg" aria-live="polite"></span></div></div>
  </section>
  <section class="card owner" id="x-owner">
    <h3 class="sec">Propriétaire de l'application</h3>
    <dl class="ownl">
      <div><dt>Entreprise</dt><dd data-notr>B2A-HIGH-TECHNOLOGY-AUTOMATION</dd></div>
      <div><dt>Propriétaire et gérant</dt><dd data-notr>Bayere Abdoul Aziz</dd></div>
      <div><dt>Siège</dt><dd>Ouagadougou, Burkina Faso (RCCM 2024)</dd></div>
      <div><dt>Numéro D-U-N-S</dt><dd data-notr>850426983</dd></div>
      <div><dt>Contact</dt><dd data-notr>${window.B2A_CONTACT_EMAIL||""}</dd></div>
    </dl>
    <p class="note">B2A Smart Farming est une application privée, propriété exclusive de B2A-HIGH-TECHNOLOGY-AUTOMATION et de Bayere Abdoul Aziz. Le code, les textes, les guides, le nom, le logo et le slogan B2A sont protégés. Toute copie, revente ou réutilisation sans autorisation écrite est interdite. L'utilisation gratuite de l'application publiée par B2A reste autorisée pour votre propre élevage.</p>
    <p class="note">© 2026 B2A-HIGH-TECHNOLOGY-AUTOMATION · Bayere Abdoul Aziz. Tous droits réservés.</p>
  </section>
  <section class="card" id="x-del"><h3 class="sec">Supprimer mon compte</h3>
    <p class="note">Demande à B2A de supprimer votre inscription et, si vous vendez sur le Marché, votre boutique, votre pièce d'identité et vos annonces (sous 30 jours). Les commandes conclues et les commissions peuvent être gardées le temps exigé par la loi.</p>
    <div class="row"><button class="btn small ghost danger" id="x-delbtn" type="button">Supprimer mon compte</button><span class="msg" id="x-delmsg"></span></div>
  </section>
  <p class="note" style="text-align:center">B2A Smart Farming<span id="x-ver" data-notr></span> · version gratuite · <a href="https://azizyou2005.github.io/b2a-smart-farming/confidentialite.html" target="_blank" rel="noopener">Confidentialité</a> · <a href="https://azizyou2005.github.io/b2a-smart-farming/suppression-compte.html" target="_blank" rel="noopener">Suppression du compte</a></p>
</div>`;
document.body.append(sheet);
/* numéro de la version installée, en bas des Réglages */
fetch("version.json").then(r=>r.ok?r.json():null).then(v=>{const e=document.getElementById("x-ver");if(v&&v.v&&e)e.textContent=" · v"+v.v}).catch(()=>{});
let lastFocus=null;
/* Le bouton « retour » du téléphone ferme les Réglages au lieu de quitter l'application */
let setHist=false;
function openSet(){lastFocus=document.activeElement;renderSet();sheet.hidden=false;document.body.style.overflow="hidden";$("x-close").focus();
  try{history.pushState({b2aSet:1},"");setHist=true}catch(e){}}
function hideSet(){sheet.hidden=true;document.body.style.overflow="";if(lastFocus&&lastFocus.focus)lastFocus.focus()}
function closeSet(){if(sheet.hidden)return;if(setHist){setHist=false;history.back()}else hideSet()}
addEventListener("popstate",()=>{if(!sheet.hidden){setHist=false;hideSet()}});
gear.onclick=openSet;$("x-close").onclick=closeSet;$("x-back").onclick=closeSet;
{const f=document.createElement("button");f.type="button";f.className="btn ghost";f.textContent="Fermer les réglages";f.style.width="100%";f.onclick=closeSet;sheet.querySelector(".sheet-in").append(f)}
sheet.addEventListener("click",e=>{if(e.target===sheet)closeSet()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!sheet.hidden)closeSet()});
/* ---------- sauvegarde : rappel avant une désinstallation ---------- */
function lastTs(){try{return Number(localStorage.getItem("b2a-last-backup"))||0}catch(e){return 0}}
function lastBackup(){const t=lastTs(),x=$("x-blast");if(!x)return;
  x.textContent=t?"Dernière sauvegarde : "+new Date(t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})+".":"Aucune sauvegarde téléchargée sur ce téléphone pour l'instant."}
/* sur l'accueil : rappel si les données sont seulement sur ce téléphone et pas sauvegardées depuis 7 jours */
async function backupNudge(){if(document.documentElement.classList.contains("acces-on")||$("x-bkp"))return;const home=$("home");if(!home||!db||db.kind!=="local")return;
  let n=0;try{n=(await db.collection("lots").get()).size}catch(e){}if(!n)return;
  if(Date.now()-lastTs()<7*864e5)return;let snooze=0;try{snooze=Number(localStorage.getItem("b2a-bkp-off"))||0}catch(e){}if(Date.now()<snooze)return;
  const c=el("section","card x-bkp");c.id="x-bkp";c.append(el("h2","sec","Sauvegardez vos données"));
  c.append(el("p","note",lastTs()?"Votre dernière sauvegarde date de plus de 7 jours.":"Vos données sont seulement sur ce téléphone et n'ont jamais été sauvegardées."));
  c.append(el("p","note","Si vous désinstallez l'application ou changez de téléphone, tout ce que vous avez rempli est perdu. Téléchargez une sauvegarde, gardez le fichier, puis après la réinstallation : Réglages, « Importer une sauvegarde »."));
  const r=el("div","row");const go=el("button","btn","Télécharger une sauvegarde maintenant");go.type="button";go.onclick=()=>$("x-export").click();
  const later=el("button","btn ghost","Plus tard");later.type="button";later.onclick=()=>{try{localStorage.setItem("b2a-bkp-off",String(Date.now()+3*864e5))}catch(e){}c.remove()};r.append(go,later);c.append(r);
  home.insertBefore(c,home.children[1]||null)}
setTimeout(()=>backupNudge().catch(()=>{}),2500);
/* sur l'accueil : ferme partagée sans propriétaire (créée avec une ancienne version) → inviter à en devenir propriétaire */
function ownerNudge(){const T=B.team;if($("x-own")||!T||T.role!=="libre"||!T.uid||!db||db.kind!=="cloud")return;
  if(document.documentElement.classList.contains("acces-on"))return;const home=$("home");if(!home)return;
  const c=el("section","card x-bkp");c.id="x-own";c.append(el("h2","sec","Protégez votre ferme"));
  c.append(el("p","note","Votre ferme n'a pas encore de propriétaire : vous ne pouvez ni accepter ni retirer les membres de l'équipe. Si c'est votre ferme, devenez-en propriétaire."));
  const r=el("div","row");const go=el("button","btn","Devenir propriétaire");go.type="button";
  go.onclick=()=>{openSet();setTimeout(()=>{const s=$("x-sync");if(s)s.scrollIntoView({block:"center"})},300)};r.append(go);c.append(r);
  home.insertBefore(c,home.children[1]||null)}
addEventListener("b2a-team",()=>{const T=B.team;if(T&&T.role!=="libre"){const x=$("x-own");if(x)x.remove()}else setTimeout(ownerNudge,500)});
setTimeout(ownerNudge,3000);
function renderSet(){
  lastBackup();
  if(B.renderCompte)B.renderCompte($("x-compte"),$("x-cbox"));
  $("x-nom").value=B.lsGet("b2a-my-name")||"";
  const st=$("x-sst"),box=$("x-sync");box.innerHTML="";
  if(!B.CFG){st.textContent="Vos données sont enregistrées sur ce téléphone. Le partage entre téléphones n'est pas encore activé pour cette installation.";return}
  const T=B.team;
  if(B.farm){
    st.textContent=db&&db.kind==="cloud"?"Ce téléphone partage les données de la ferme ci-dessous. Hors connexion, les saisies sont gardées et envoyées au retour du réseau.":"Ferme enregistrée, connexion en attente.";
    if(T.statut==="attente")st.textContent="Votre demande est en attente : le propriétaire de la ferme doit vous accepter.";
    if(T.statut==="retire")st.textContent="Le propriétaire vous a retiré de cette ferme.";
    const code=el("div","farmcode",B.farm);code.setAttribute("data-notr","");box.append(code);
    const r=el("div","row");
    if(T.statut!=="retire"){
      const cp=el("button","btn small","Copier le code");cp.type="button";cp.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(B.farm).then(()=>cp.textContent="Copié",()=>{})};
      const wa=el("a","btn small ghost","Envoyer par WhatsApp");wa.href="https://wa.me/?text="+encodeURIComponent(`B2A Smart Farming\nhttps://azizyou2005.github.io/b2a-smart-farming/\nRéglages > Rejoindre une ferme > ${B.farm}`);wa.target="_blank";wa.rel="noopener";
      r.append(cp,wa)}
    const q=el("button","btn small ghost","Quitter la ferme");q.type="button";q.onclick=()=>{if(q.dataset.c!=="1"){q.dataset.c="1";q.textContent="Confirmer : quitter";return}B.lsSet(B.LS_FARM,null);location.reload()};
    r.append(q);box.append(r);
    if(db&&db.resync){const rs=el("button","btn small ghost","Resynchroniser les données");rs.type="button";rs.title="Relire toutes les fiches de la ferme depuis Internet";
      rs.onclick=()=>{if(!navigator.onLine){st.textContent="Il faut internet pour resynchroniser.";return}db.resync();location.reload()};
      box.append(rs,el("p","note","L'application ne télécharge que ce qui a changé. Si une fiche semble manquer, touchez « Resynchroniser les données »."))}
    if(T.role==="proprietaire")renderOwner(box);
    else{
      if(T.role==="libre"&&T.uid&&db&&db.kind==="cloud"){
        box.append(el("p","note","Cette ferme n'a pas encore de propriétaire. Le propriétaire peut accepter ou retirer les employés."));
        const cl=el("button","btn small","Devenir propriétaire de cette ferme");cl.type="button";
        cl.onclick=async()=>{if(cl.dataset.c!=="1"){cl.dataset.c="1";cl.textContent="Confirmer : je suis le propriétaire";return}
          cl.disabled=true;try{const fs=firebase.firestore();
            await fs.doc("farms/"+B.farm).set({owner:T.uid,approbation:false,creeLe:firebase.firestore.FieldValue.serverTimestamp()});
            await fs.doc("farms/"+B.farm+"/members/"+T.uid).set({name:B.lsGet("b2a-my-name")||"",dev:B.me,role:"proprietaire",statut:"actif",vu:today()},{merge:true});
            location.reload()}catch(e){cl.disabled=false;cl.textContent="Devenir propriétaire de cette ferme";st.textContent="Échec. Vérifiez la connexion."}};
        box.append(cl)}
      const ms=Object.entries(B.members);if(ms.length&&T.statut!=="retire"){box.append(el("span","label","Membres"));const ul=el("ul","members");ms.forEach(([id,n])=>{const li=el("li",null,(n||"Sans nom")+(id===B.me?" (vous)":""));li.setAttribute("data-notr","");ul.append(li)});box.append(ul)}
    }
  }else{
    st.textContent="Vos données sont sur ce téléphone. Créez une ferme pour les partager avec votre équipe, ou rejoignez une ferme avec son code.";
    const c=el("button","btn small","Créer une ferme et y envoyer mes données");c.type="button";
    c.onclick=async()=>{if(!navigator.onLine){st.textContent="Il faut internet pour créer la ferme la première fois.";return}
      c.disabled=true;c.textContent="Création…";const local=B.makeLocal();
      const code=Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x&31]).join("");
      try{const cloud=await B.makeCloud(B.CFG,code);const u=await B.ensureUser(B.CFG);const fs=firebase.firestore();
        /* le téléphone qui crée la ferme en devient le propriétaire */
        /* si les nouvelles règles Firebase ne sont pas encore publiées, la ferme est créée sans propriétaire (comme avant) */
        try{await fs.doc("farms/"+code).set({owner:u.uid,approbation:false,creeLe:firebase.firestore.FieldValue.serverTimestamp()});
          await fs.doc("farms/"+code+"/members/"+u.uid).set({name:B.lsGet("b2a-my-name")||"",dev:B.me,role:"proprietaire",statut:"actif",vu:today(),creeLe:firebase.firestore.FieldValue.serverTimestamp()})}catch(e){}
        for(const n of B.COLS){if(n==="members")continue;const sn=await local.collection(n).get();for(const d of sn.docs)await cloud.doc(n+"/"+d.id).set(d.data())}
        B.lsSet(B.LS_FARM,code);location.reload()}catch(e){c.disabled=false;c.textContent="Créer une ferme et y envoyer mes données";st.textContent="La création a échoué. Vérifiez la connexion."}};
    box.append(c);
    const j=el("div","row");const inp=el("input");inp.type="text";inp.placeholder="Code de la ferme";inp.style.maxWidth="200px";inp.style.textTransform="uppercase";inp.setAttribute("aria-label","Code de la ferme");
    const jb=el("button","btn small ghost","Rejoindre");jb.type="button";jb.onclick=()=>{const v=inp.value.trim().toUpperCase().replace(/[^A-Z0-9]/g,"");if(v.length!==10){st.textContent="Code invalide.";return}B.lsSet(B.LS_FARM,v);location.reload()};
    j.append(inp,jb);box.append(el("span","label","Rejoindre une ferme"),j);
  }
}
/* gestion de l'équipe, réservée au propriétaire */
const ST_TXT={actif:"Actif",attente:"En attente",retire:"Retiré"};
function renderOwner(box){
  const T=B.team;
  /* le SDK Firebase est chargé à la demande : ne pas l'appeler avant (sinon « Can't find variable: firebase ») */
  const fsP=async()=>{await B.loadFirebase(B.CFG);return firebase.firestore()};
  box.append(el("p","note good","Vous êtes le propriétaire de cette ferme. Vous voyez en direct ce que l'équipe enregistre."));
  const lab=el("label","row");const cb=el("input");cb.type="checkbox";cb.checked=!!T.approbation;
  cb.onchange=async()=>{cb.disabled=true;try{await (await fsP()).doc("farms/"+B.farm).update({approbation:cb.checked})}catch(e){cb.checked=!cb.checked}cb.disabled=false};
  lab.append(cb,el("span",null,"J'accepte moi-même chaque nouveau membre"));box.append(lab);
  const list=T.list.filter(m=>m.statut);
  box.append(el("span","label","Équipe"));
  if(!list.length){box.append(el("p","note","Personne n'a encore rejoint la ferme. Envoyez le code à vos employés."));return}
  const order={attente:0,actif:1,retire:2};list.sort((a,b)=>(order[a.statut]-order[b.statut])||((a.name||"").localeCompare(b.name||"")));
  const ul=el("ul","members");ul.style.cssText="display:grid;gap:8px;list-style:none;padding:0";
  list.forEach(m=>{const li=el("li");li.style.cssText="display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px";
    const nm=el("strong",null,(m.name||"Sans nom")+(m.id===T.uid?" (vous)":""));nm.setAttribute("data-notr","");
    li.append(nm,el("span","note",m.role==="proprietaire"?"Propriétaire":"Employé"),el("span","note",ST_TXT[m.statut]||""));
    if(m.vu){const v=el("span","note",m.vu);v.setAttribute("data-notr","");li.append(el("span","note","Vu le"),v)}
    /* droits de l'employé : ce qu'il voit dans l'application (droits.js) */
    if(m.id!==T.uid&&m.role!=="proprietaire"&&m.statut!=="retire"&&B.droitsBtn)B.droitsBtn(li,m,fsP);
    const act=(t,s,ghost)=>{const b=el("button","btn small"+(ghost?" ghost":""),t);b.type="button";
      b.onclick=async()=>{if(s==="retire"&&b.dataset.c!=="1"){b.dataset.c="1";b.textContent="Confirmer : retirer";return}
        b.disabled=true;try{await (await fsP()).doc("farms/"+B.farm+"/members/"+m.id).update({statut:s})}catch(e){b.disabled=false}};li.append(b)};
    if(m.id!==T.uid){
      if(m.statut==="attente"){act("Accepter","actif");act("Refuser","retire",true)}
      else if(m.statut==="actif")act("Retirer","retire",true);
      else act("Réintégrer","actif",true)}
    ul.append(li)});
  box.append(ul);
}
addEventListener("b2a-team",()=>{if(!sheet.hidden)renderSet()});
$("x-nsave").onclick=async()=>{const n=$("x-nom").value.trim();B.lsSet(B.LS_NAME,n||null);$("x-nmsg").textContent="Enregistré.";if(!db||!n)return;
  try{if(db.kind==="cloud"&&B.team.uid)await db.doc("members/"+B.team.uid).update({name:n,vu:today()});else await db.doc("members/"+B.me).set({name:n,vu:today()})}catch(e){}};
/* demande de suppression du compte (exigence Google Play) : enregistrée pour B2A, sinon e-mail */
$("x-delbtn").onclick=async()=>{const b=$("x-delbtn"),m=$("x-delmsg");
  if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent="Confirmer : supprimer mon compte";m.textContent="Pensez à télécharger une sauvegarde avant.";m.className="msg";return}
  b.disabled=true;let ok=false,uid="";
  if(B.CFG&&navigator.onLine){try{const u=await B.ensureUser(B.CFG);uid=u.uid;
    await Promise.race([firebase.firestore().doc("suppressions/"+u.uid).set({demandeLe:firebase.firestore.FieldValue.serverTimestamp(),appareil:B.me,ferme:B.farm||"",nom:B.lsGet("b2a-my-name")||"",statut:"demande"}),
      new Promise((_,r)=>setTimeout(()=>r(new Error("lent")),10000))]);ok=true}catch(e){console.warn(e)}}
  if(ok){m.textContent="Demande envoyée. B2A supprime votre compte sous 30 jours.";m.className="msg good";b.textContent="Demande envoyée"}
  else{const body=`Bonjour B2A, je demande la suppression de mon compte B2A Smart Farming.\nNom : ${B.lsGet("b2a-my-name")||""}\nIdentifiant : ${uid||B.me}`;
    location.href="mailto:"+(window.B2A_CONTACT_EMAIL||"")+"?subject="+encodeURIComponent("Suppression de mon compte B2A Smart Farming")+"&body="+encodeURIComponent(body);
    m.textContent="Envoyez l'e-mail qui vient de s'ouvrir pour terminer la demande.";m.className="msg";b.disabled=false;b.dataset.c="";b.textContent="Supprimer mon compte"}};
$("x-export").onclick=async()=>{
  if(!db)return;const out={app:"B2A Smart Farming",version:2,exporte:new Date().toISOString()};
  for(const n of B.COLS){try{const s=await db.collection(n).get();out[n]=s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){}}
  const blob=new Blob([JSON.stringify(out)],{type:"application/json"});
  try{const dl=await window.claude.use("downloads");await dl.save({filename:"b2a-sauvegarde-"+today()+".json",data:blob});$("x-bmsg").textContent="Sauvegarde téléchargée. Gardez-la ou envoyez-la par WhatsApp.";
    try{localStorage.setItem("b2a-last-backup",String(Date.now()))}catch(e){}lastBackup();const nd=$("x-bkp");if(nd)nd.remove()}
  catch(e){$("x-bmsg").textContent="Le téléchargement a échoué."}};
$("x-import").onchange=async e=>{const f=e.target.files[0];if(!f||!db)return;
  try{if(f.size>30*1024*1024)throw 0;const d=JSON.parse(await f.text());if(!d||typeof d!=="object"||Array.isArray(d))throw 0;
    /* contrôle du fichier : seulement nos collections, des identifiants simples et des objets ordinaires */
    const okId=v=>typeof v==="string"&&/^[A-Za-z0-9_.-]{1,150}$/.test(v)&&v!=="."&&v!=="..";
    const plain=v=>v&&typeof v==="object"&&!Array.isArray(v);
    const scrub=v=>Array.isArray(v)?v.map(scrub):plain(v)?Object.fromEntries(Object.entries(v).filter(([k])=>!/^__|^(constructor|prototype)$/.test(k)).map(([k,x])=>[k,scrub(x)])):v;
    let n=0;for(const col of B.COLS){const arr=d[col];if(!Array.isArray(arr))continue;for(const x of arr){if(!plain(x))continue;const {id,...rest}=x;if(okId(id)){try{await db.doc(col+"/"+id).set(scrub(rest));n++}catch(e){}}}}
    $("x-bmsg").textContent=n+" éléments importés. Vos données sont de retour."}catch(err){$("x-bmsg").textContent="Fichier non reconnu."}e.target.value=""};
let installEvt=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;$("x-install").hidden=false});
$("x-install").onclick=async()=>{if(!installEvt)return;installEvt.prompt();await installEvt.userChoice;installEvt=null;$("x-install").hidden=true};
if(window.Capacitor)$("x-inst").hidden=true;
/* iPhone : raccourci Safari (pas encore d'App Store) ; bloc mis en avant sur iPhone/iPad */
(function(){const box=$("x-ios");if(!box)return;
  const ua=navigator.userAgent||"",ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&"ontouchend" in document);
  if(ios){box.classList.add("on");const sec=$("x-inst");sec&&sec.insertBefore(box,sec.querySelector(".note"))}
  const URL_APP="https://azizyou2005.github.io/b2a-smart-farming/";
  $("x-ioscopy").onclick=async()=>{const m=$("x-iosmsg");m.className="msg";
    try{await navigator.clipboard.writeText(URL_APP);m.className="msg good";m.textContent="Lien copié : collez-le dans Safari."}catch(e){window.prompt("",URL_APP)}}})();
/* Android : une seule source, Google Play (novembre 2026, version 60.37).
   L'APK du site était signé avec une autre clé que celle de Google Play : Android refusait la mise à jour
   (« App non installata »). L'APK n'est plus proposé ; tout passe par Google Play. */
const PLAY_ID="com.b2a.smartfarming",PLAY_URL="https://play.google.com/store/apps/details?id="+PLAY_ID;
const openPlay=()=>{const ua=navigator.userAgent||"";
  if(window.Capacitor||/Android/i.test(ua)){window.location.href="market://details?id="+PLAY_ID;setTimeout(()=>{if(document.visibilityState==="visible")window.open(PLAY_URL,"_blank","noopener")},1500);return}
  window.open(PLAY_URL,"_blank","noopener")};
$("x-apk").onclick=()=>{openPlay();const m=$("x-amsg");m.className="msg good";m.textContent="Google Play s'ouvre : touchez « Installer »."};

/* ================= Code d'accès IA (onglet Photo IA) ================= */
const V=$("v-diagnostic");
const iaCard=el("section","card iacard");iaCard.id="x-ia";
V.insertBefore(iaCard,V.firstChild);
function renderIa(){
  iaCard.innerHTML="";const {info}=B.ia();
  const h=el("div","row between");h.append(el("h2","sec","Diagnostic photo par IA"));h.append(el("span","pill s-info","Avec code d'accès"));iaCard.append(h);
  if(!B.IA_URL){iaCard.append(el("p","note","L'analyse des photos par l'IA sera disponible avec un code d'accès B2A. En attendant, le guide santé plus bas fonctionne sans internet."));return}
  if(info){const r=el("div","row between");const t=el("span","msg good",(info.nom?"Accès « "+info.nom+" » · ":"")+(info.restant==null?"":info.restant+" analyse(s) restante(s) ce mois"));
    const f=el("button","btn small ghost","Retirer le code");f.type="button";f.onclick=()=>{B.iaForget();location.reload()};r.append(t,f);iaCard.append(r);
    if(!navigator.onLine)iaCard.append(el("p","note","Pas de connexion internet : l'analyse reprendra au retour du réseau."));return}
  iaCard.append(el("p","note","Les clients et partenaires B2A reçoivent un code d'accès qui débloque l'analyse des photos d'animaux et de plantes, et les prévisions par l'IA."));
  const r=el("div","row");const inp=el("input");inp.type="text";inp.placeholder="B2A-XXXX-XXXX";inp.autocomplete="off";inp.setAttribute("aria-label","Code d'accès");inp.style.cssText="max-width:220px;text-transform:uppercase;font-family:var(--mono)";
  const b=el("button","btn","Activer");b.type="button";const m=el("span","msg");r.append(inp,b,m);iaCard.append(r);
  b.onclick=async()=>{const c=inp.value.trim().toUpperCase();if(!c){m.textContent="Entrez votre code.";return}
    if(!navigator.onLine){m.textContent="Il faut internet pour activer le code.";return}
    b.disabled=true;m.textContent="Vérification…";
    try{await B.iaVerify(c);location.reload()}
    catch(e){b.disabled=false;m.className="msg err";m.textContent=e&&(e.status===401||e.status===403)?"Code invalide ou désactivé. Contactez B2A.":"Le serveur IA ne répond pas. Réessayez plus tard."}};
}
renderIa();addEventListener("online",renderIa);addEventListener("offline",renderIa);
setTimeout(()=>B.iaRefresh().then(renderIa),1500);

/* ================= Guide santé hors ligne ================= */
const G0=window.B2A_GUIDE;let gGroup="volaille";const gSel=new Set();
const gCard=el("section","card");gCard.innerHTML=`<h2 class="sec">Guide santé (sans internet)</h2>
  <p class="note">Touchez les signes que vous observez, puis voyez les causes probables et quoi faire.</p>
  <div class="seg4" id="g-groups" role="group" aria-label="Espèce"></div>
  <div id="g-signs" style="display:grid;gap:10px"></div>
  <div class="grid2"><div class="field"><label for="g-lot">Lot concerné (facultatif)</label><select id="g-lot"></select></div></div>
  <div class="row"><button class="btn" id="g-go" type="button" disabled>Voir les causes probables</button><button class="btn ghost" id="g-reset" type="button">Effacer</button></div>`;
const gRes=el("section");gRes.id="g-res";gRes.style.cssText="display:grid;gap:12px";gRes.setAttribute("aria-live","polite");
const note=V.querySelector(":scope > p.note:last-of-type");V.insertBefore(gCard,note);V.insertBefore(gRes,note);
function fillLots(){const ls=$("g-lot");if(!ls)return;const keep=ls.value;ls.innerHTML="";const o0=el("option",null,"Aucun");o0.value="";ls.append(o0);
  lots.forEach(l=>{const o=el("option",null,l.nom);o.value=l.id;o.setAttribute("data-notr","");ls.append(o)});ls.value=keep||""}
function renderGuide(){
  const G=G0[gGroup];const seg=$("g-groups");seg.innerHTML="";
  Object.entries(G0).forEach(([k,g])=>{const b=el("button",null,g.nom);b.type="button";b.setAttribute("aria-pressed",k===gGroup);b.onclick=()=>{gGroup=k;gSel.clear();renderGuide();gRes.innerHTML=""};seg.append(b)});
  const box=$("g-signs");box.innerHTML="";
  G.signs.forEach(([cat,list])=>{box.append(el("span","label",cat));const w=el("div","chips");
    list.forEach(([id,lb])=>{const b=el("button","chip",lb);b.type="button";b.setAttribute("aria-pressed",gSel.has(id));b.onclick=()=>{gSel.has(id)?gSel.delete(id):gSel.add(id);b.setAttribute("aria-pressed",gSel.has(id));$("g-go").disabled=!gSel.size};w.append(b)});box.append(w)});
  $("g-go").disabled=!gSel.size;fillLots()}
$("g-reset").onclick=()=>{gSel.clear();renderGuide();gRes.innerHTML=""};
$("g-go").onclick=()=>{
  const G=G0[gGroup];const sel=[...gSel];
  const res=G.maladies.map(m=>{const hit=m.s.filter(x=>gSel.has(x)).length;return {m,hit,score:hit?Math.round((hit/m.s.length*0.6+hit/sel.length*0.4)*100):0}}).filter(r=>r.hit).sort((a,b)=>b.score-a.score).slice(0,4);
  gRes.innerHTML="";
  if(!res.length){gRes.append(el("p","note","Aucune maladie de la liste ne correspond. Décrivez les signes au vétérinaire."));return}
  if(res.some(r=>r.m.urg===2&&r.score>=40)){const b=el("div","urgent");b.append(el("strong",null,"Maladie grave et contagieuse possible"),el("span",null,"Isolez les animaux, ne vendez et ne déplacez rien, et appelez tout de suite le vétérinaire ou les services vétérinaires."));gRes.append(b)}
  res.forEach(r=>{const c=el("div","dis card");const h=el("div","row between");h.append(el("h3","sec",r.m.n));
    h.append(el("span","pill "+(r.m.urg===2?"s-bad":r.m.urg===1?"s-warn":"s-info"),r.m.urg===2?"Urgent":r.m.urg===1?"Vétérinaire":"Courant"));c.append(h);
    const bar=el("div","bar"),i=el("i");i.style.width=r.score+"%";i.style.background="var(--brand-green)";bar.append(i);c.append(bar);
    c.append(el("small","note",`Correspondance ${r.score} % · ${r.hit} signe(s) sur ${r.m.s.length}`));
    c.append(el("strong",null,"Que faire maintenant"));const ul=el("ul");r.m.a.forEach(x=>ul.append(el("li",null,x)));c.append(ul);
    const pv=el("p");pv.style.margin="0";pv.append(el("b",null,"Prévention"),el("span",null," : "+r.m.p));c.append(pv);
    const lotId=$("g-lot").value;if(lotId&&db){const b=el("button","btn small ghost","Noter dans le calendrier du lot");b.type="button";b.style.justifySelf="start";
      b.onclick=async()=>{const code="c"+Date.now();try{await db.doc("soins/"+lotId+"_"+code).set({lotId,code,nom:"Suspicion : "+r.m.n+" (à confirmer)",type:"traitement",datePrevue:today(),custom:true,fait:false,by:B.me});b.textContent="Noté";b.disabled=true}catch(e){b.textContent="Échec"}};c.append(b)}
    gRes.append(c)});
  gRes.append(el("p","note","Ce guide aide à réagir vite mais ne remplace pas un vétérinaire. Les doses se lisent toujours sur la notice du produit."));
  gRes.scrollIntoView({behavior:"smooth",block:"start"});
};
renderGuide();

/* fonctionnement sans internet */
if("serviceWorker" in navigator&&!window.Capacitor&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")){
  const hadCtrl=!!navigator.serviceWorker.controller;let reloaded=false;
  // nouvelle version installée : on recharge une fois pour l'afficher tout de suite
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(hadCtrl&&!reloaded){reloaded=true;location.reload()}});
  navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(reg=>{
    const chk=()=>{if(navigator.onLine)reg.update().catch(()=>{})};
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")chk()});
    setInterval(chk,30*60*1000);
  }).catch(()=>{});
}
/* application Android (APK) : prévenir quand une nouvelle version est disponible */
/* la version installée est celle du fichier version.json livré dans l'APK (avant : nombre fixe, la bannière restait après la mise à jour) */
if(window.Capacitor&&navigator.onLine){
  Promise.all([fetch("version.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null),
    fetch("https://azizyou2005.github.io/b2a-smart-farming/version.json",{cache:"no-store"}).then(r=>r.ok?r.json():null)]).then(([loc,v])=>{
    /* numéros du type 1.0.0, 1.0.1 … 1.0.10 : comparés morceau par morceau (1.0.10 est plus récent que 1.0.9) */
    const parts=x=>String(x==null?"":x).split(".").map(n=>parseInt(n,10)||0);
    const newer=(a,b)=>{const A=parts(a),B=parts(b);for(let i=0;i<Math.max(A.length,B.length);i++){if((A[i]||0)!==(B[i]||0))return (A[i]||0)>(B[i]||0)}return false};
    const APP_VERSION=(loc&&loc.v)||26;
    if(!v||!newer(v.v,APP_VERSION)||document.getElementById("x-upd"))return;
    const d=document.createElement("div");d.id="x-upd";d.setAttribute("role","status");
    d.style.cssText="position:fixed;left:12px;right:12px;bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:60;background:#1b2e4c;color:#fff;border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 8px 24px rgb(0 0 0/.3);font:600 14px/1.35 'Source Sans 3',sans-serif";
    const t=document.createElement("span");t.style.flex="1";t.textContent="Une nouvelle version de l'application est disponible sur Google Play.";
    /* mise à jour toujours par Google Play (même signature que l'application installée) */
    const a=document.createElement("a");a.href=PLAY_URL;a.target="_blank";a.rel="noopener";a.onclick=e=>{e.preventDefault();openPlay()};
    a.textContent="Mettre à jour";a.style.cssText="background:#72ac48;color:#fff;text-decoration:none;padding:8px 12px;border-radius:10px;font-weight:700;white-space:nowrap";
    const x=document.createElement("button");x.textContent="✕";x.setAttribute("aria-label","Fermer");x.style.cssText="background:none;border:0;color:#fff;font-size:18px;cursor:pointer";x.onclick=()=>d.remove();
    d.append(t,a,x);document.body.append(d);
  }).catch(()=>{});
}
})();
