/* B2A Smart Farming : e-mails et téléphones des inscrits (page utilisateurs.html, onglet Contacts)
   E-mail : celui du compte (facultatif à l'inscription). Téléphone : l'inscription n'en demande pas ; on reprend celui que
   la personne a donné elle-même ailleurs dans l'app (boutique, Services, commande, devis, paiement).
   Lecture réservée au compte B2A par les règles Firestore. */
(function(){
if(!window.B2A_FIREBASE||!window.firebase)return;
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const fmt=n=>Number(n||0).toLocaleString("fr-FR");
const ms=v=>v==null?0:typeof v==="number"?v:v.toMillis?v.toMillis():0;
const plat=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const host=$("u-main");if(!host)return;
const sec=el("section","card");sec.id="ct-admin";sec.innerHTML=`<h2>Contacts des inscrits</h2>
  <p class="note">L'e-mail est facultatif à l'inscription et le téléphone n'y est pas demandé. Le téléphone affiché est celui donné ailleurs dans l'application : boutique, Services, commande, devis ou paiement.</p>
  <div class="kpis" id="ct-kpis"></div>
  <div class="ct-chips" id="ct-filter">
    <button type="button" data-f="tous">Tous</button><button type="button" data-f="mail">Avec e-mail</button>
    <button type="button" data-f="tel">Avec téléphone</button><button type="button" data-f="sans">Sans contact</button></div>
  <div class="field"><label for="ct-q">Rechercher</label><input type="search" id="ct-q" placeholder="Nom, e-mail, téléphone, ville, pays"></div>
  <div class="acts"><button class="btn small" type="button" id="ct-copy">Copier les e-mails</button><button class="btn small ghost" type="button" id="ct-csv">Télécharger la liste (Excel)</button></div>
  <span class="msg" id="ct-msg" aria-live="polite"></span><span class="msg err" id="ct-err" aria-live="polite"></span>
  <div class="ct-list" id="ct-list"></div>`;
host.querySelector(".wrap").append(sec);
const css=el("style");css.textContent=`.ct-chips{display:flex;flex-wrap:wrap;gap:8px}
.ct-chips button{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:8px 14px;min-height:40px;font:600 14px var(--body);cursor:pointer}
.ct-chips button[aria-pressed="true"]{background:var(--navy);color:#fff;border-color:var(--navy)}
.ct-list{display:grid}.ct-u{display:grid;gap:4px;padding:14px 0;border-top:1px solid var(--line);min-width:0}
.ct-u b{font:700 17px var(--display);overflow-wrap:anywhere}.ct-u small{color:var(--muted);font-size:14px;overflow-wrap:anywhere}
.ct-v{overflow-wrap:anywhere;font-size:16px;user-select:text;-webkit-user-select:text}.ct-u .acts{margin-top:4px}.ct-u .acts .btn{text-decoration:none}`;document.head.append(css);

/* indicatif selon le pays de l'inscription ; pays inconnu : numéro laissé tel quel, sans bouton WhatsApp */
const IND={"burkina faso":"226","burkina":"226","mali":"223","niger":"227","togo":"228","benin":"229","cote d'ivoire":"225","cote d’ivoire":"225","senegal":"221","guinee":"224","ghana":"233","nigeria":"234",
  "cameroun":"237","tchad":"235","gabon":"241","congo":"242","rd congo":"243","maroc":"212","algerie":"213","tunisie":"216","france":"33","italie":"39","italia":"39","belgique":"32","suisse":"41","espagne":"34"};
/* pays où le 0 de tête disparaît après l'indicatif */
const ZERO=["233","234","243","212","213","33","32","41"];
function intl(tel,pays){const s=String(tel||"").trim();let d=s.replace(/\D/g,"");if(!d)return "";
  if(s[0]==="+")return d;if(d.startsWith("00"))return d.slice(2);
  const i=IND[plat(pays)]||(!pays&&d.length===8?"226":"");if(!i)return "";
  if(d.startsWith(i)&&d.length>=i.length+8)return d;
  if(ZERO.includes(i))d=d.replace(/^0/,"");return i+d}

const db=firebase.firestore();
/* [collection, champ de l'identifiant (null = identifiant du document), champs du téléphone, origine affichée] : du plus sûr au moins sûr */
const SRC=[["services_pros",null,["tel","wa"],"Services"],["marche_vendeurs",null,["tel"],"Boutique du Marché"],["marche_contacts","acheteur",["tel"],"Commande"],
  ["devis_b2a","uid",["tel"],"Demande de devis"],["pro_paiements","uid",["telPayeur"],"Paiement Pro"],["services_paiements","pro",["telPayeur"],"Paiement Services"]];
let users=[],data={},ko=new Set(),offs=[],filter="tous",shown=[];
firebase.auth().onAuthStateChanged(u=>{offs.forEach(f=>f());offs=[];data={};ko=new Set();
  if(!u||u.isAnonymous){users=[];render();return}
  SRC.forEach(([c])=>offs.push(db.collection(c).onSnapshot(s=>{data[c]=s.docs.map(d=>({id:d.id,...d.data()}));ko.delete(c);render()},()=>{ko.add(c);render()})))});
document.addEventListener("b2a-inscrits",e=>{users=e.detail||[];render()});

function tels(){const T={};SRC.forEach(([c,k,champs,src])=>{[...(data[c]||[])].sort((a,b)=>ms(b.creeLe)-ms(a.creeLe)).forEach(x=>{const id=k?x[k]:x.id;if(!id)return;
  champs.forEach(f=>{const v=String(x[f]||"").trim(),n=v.replace(/\D/g,"");if(n.length<8)return;const L=T[id]=T[id]||[];if(!L.some(y=>y.n.slice(-8)===n.slice(-8)))L.push({v,n,src})})})});return T}
function kpi(l,v,s){const k=el("div","kpi");k.append(el("span",null,l),el("b",null,v));if(s)k.append(el("small",null,s));return k}
function render(){const T=tels();
  const all=users.map(u=>({id:u.id,nom:((u.prenom||"")+" "+(u.nom||"")).trim()||"Sans nom",mail:String(u.email||"").trim(),tel:T[u.id]||[],ville:u.ville||"",pays:u.pays||"",elevage:u.elevage||"",
    acces:u.statut==="approuve",cree:ms(u.creeLe)})).sort((a,b)=>b.cree-a.cree);
  const nm=all.filter(u=>u.mail).length,nt=all.filter(u=>u.tel.length).length,ns=all.filter(u=>!u.mail&&!u.tel.length).length;
  const K=$("ct-kpis");K.innerHTML="";K.append(kpi("Avec e-mail",fmt(nm),"sur "+fmt(all.length)+" inscrits"),kpi("Avec téléphone",fmt(nt),"sur "+fmt(all.length)+" inscrits"),kpi("Sans contact",fmt(ns),"ni e-mail ni téléphone"));
  document.querySelectorAll("#ct-filter button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.f===filter));
  $("ct-err").textContent=ko.size?"Certains téléphones n'ont pas pu être lus. Vérifiez la connexion et rechargez la page.":"";
  const q=plat($("ct-q").value),qn=q.replace(/\D/g,"");
  shown=all.filter(u=>filter==="mail"?u.mail:filter==="tel"?u.tel.length:filter==="sans"?!u.mail&&!u.tel.length:true)
    .filter(u=>!q||plat([u.nom,u.mail,u.ville,u.pays,u.elevage].join(" ")).includes(q)||(qn.length>2&&u.tel.some(t=>t.n.includes(qn))));
  const mails=adresses();$("ct-copy").textContent="Copier les e-mails ("+fmt(mails.length)+")";$("ct-copy").disabled=!mails.length;$("ct-csv").disabled=!shown.length;
  const L=$("ct-list");L.innerHTML="";if(!shown.length)L.append(el("p","note",all.length?"Personne dans cette liste.":"Aucun inscrit pour l'instant."));
  const lien=(A,t,h,ext)=>{const a=el("a","btn small ghost",t);a.href=h;if(ext){a.target="_blank";a.rel="noopener"}A.append(a)};
  shown.forEach(u=>{const c=el("article","ct-u"),A=el("div","acts");
    c.append(el("b",null,u.nom),el("small",null,[[u.ville,u.pays].filter(Boolean).join(", "),u.elevage,u.acces?"":"accès retiré"].filter(Boolean).join(" · ")));
    if(u.mail){c.append(el("span","ct-v",u.mail));lien(A,"Écrire un e-mail","mailto:"+encodeURIComponent(u.mail).replace("%40","@"))}
    u.tel.forEach((t,i)=>{const r=el("span","ct-v",t.v+" ");r.append(el("small",null,"("+t.src+")"));c.append(r);
      if(i)return;const p=intl(t.v,u.pays);lien(A,"Appeler","tel:"+(p?"+"+p:t.n));if(p)lien(A,"WhatsApp","https://wa.me/"+p,true)});
    if(!u.mail&&!u.tel.length)c.append(el("small",null,"Aucun e-mail ni téléphone donné"));else c.append(A);
    L.append(c)})}
function adresses(){return [...new Set(shown.map(u=>u.mail.toLowerCase()).filter(Boolean))]}
const dire=(t,err)=>{$("ct-msg").textContent=t;$("ct-msg").className="msg"+(err?" err":"")};
document.querySelectorAll("#ct-filter button").forEach(b=>b.onclick=()=>{filter=b.dataset.f;dire("");render()});
$("ct-q").addEventListener("input",()=>{dire("");render()});
$("ct-copy").onclick=async()=>{const m=adresses();try{await navigator.clipboard.writeText(m.join(", "));dire(fmt(m.length)+" adresse(s) copiée(s). Collez-les dans le champ Cci pour que personne ne voie les autres adresses.")}
  catch(e){dire("La copie n'a pas marché. Téléchargez la liste à la place.",true)}};
/* CSV lisible par Excel : séparateur « ; », accents (BOM), et aucun texte saisi par un inscrit ne peut devenir une formule */
$("ct-csv").onclick=()=>{const cel=v=>{let s=String(v==null?"":v).replace(/[\r\n\t]+/g," ").trim();if(/^[=+\-@]/.test(s)&&!/^\+[\d .-]*$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  const tf=(t,p)=>{const i=intl(t.v,p);return i?"+"+i.replace(/(\d{3})(?=\d)/g,"$1 "):t.v};
  const rows=[["Nom","E-mail","Téléphone","Origine du téléphone","Ville","Pays","Élevage","Accès","Inscrit le"],...shown.map(u=>[u.nom,u.mail,u.tel.map(t=>tf(t,u.pays)).join(" / "),u.tel.map(t=>t.src).join(" / "),u.ville,u.pays,u.elevage,u.acces?"Actif":"Retiré",u.cree?new Date(u.cree).toLocaleDateString("fr-FR"):""])];
  const a=el("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(cel).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}));a.download="contacts-b2a-smart-farming.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  dire("Liste de "+fmt(shown.length)+" personne(s) téléchargée.")};
render();
})();
