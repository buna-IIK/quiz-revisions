/* Binaire et réseau (module de l'Entraînement, app Quiz Révisions)
   Puissances de 2, binaire, hexadécimal, masques, nombre d'hôtes, réseau et broadcast.
   Données : quizrev_bin (prises automatiquement par la Sauvegarde). */
(function(){
const el=id=>document.getElementById(id);
if(!el('ent')) return;
const CLE_B='quizrev_bin';
const CYAN='#22d3ee';

/* ---------- Données ---------- */
function defaut(){ return {types:['puiss','bindec','decbin'],faits:{},stats:{},record:0,erreurs:[]}; }
let st=defaut();
try{ const s=JSON.parse(localStorage.getItem(CLE_B)); if(s) st=Object.assign(defaut(),s); }catch(e){}
function garde(){ try{ localStorage.setItem(CLE_B,JSON.stringify(st)); }catch(e){} }

/* ---------- Outils ---------- */
const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const hasard=a=>a[Math.floor(Math.random()*a.length)];
function melange(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup=n=>String(n).replace(/\d/g,d=>SUP[d]);
const bin8=n=>n.toString(2).padStart(8,'0');
const grp4=s=>s.replace(/(.{4})(?=.)/g,'$1 ');
const hex2=n=>n.toString(16).toUpperCase().padStart(2,'0');
const nb=n=>n.toLocaleString('fr-FR');
const POIDS=[128,64,32,16,8,4,2,1];
const decompo=n=>{ const p=POIDS.filter(w=>n&w); return p.length?p.join(' + '):'0'; };
const OCT_MASQUE=[0,128,192,224,240,248,252,254,255];
const octetUtile=()=>Math.random()<.4?hasard(OCT_MASQUE.slice(1)):r(0,255);
const P32=2**32;
const versIP=x=>[Math.floor(x/16777216)%256,Math.floor(x/65536)%256,Math.floor(x/256)%256,x%256].join('.');
const masqueInt=n=>P32-2**(32-n);
const masque=n=>versIP(masqueInt(n));
function bitsParOctet(n){ const L=[]; let reste=n; for(let i=0;i<4;i++){ const b=Math.max(0,Math.min(8,reste)); L.push(b); reste-=b; } return L; }
function detailMasque(n){
  const L=bitsParOctet(n), i=L.findIndex(b=>b>0&&b<8);
  let t=`/${n} = ${n} bits à 1 : ${L.join(' + ')}\n→ ${masque(n)}`;
  if(i>=0) t+=`\n${L[i]} bits à 1 dans l'octet : ${grp4('1'.repeat(L[i]).padEnd(8,'0'))} = ${OCT_MASQUE[L[i]]}`;
  return t;
}
function tirerPrefixe(){ const x=Math.random(); return x<.5?r(24,30):x<.85?r(16,23):r(8,15); }

/* ---------- Exercices ---------- */
const TYPES=[
 {id:'puiss',nom:'Puissances de 2'},
 {id:'bindec',nom:'Binaire → décimal'},
 {id:'decbin',nom:'Décimal → binaire'},
 {id:'hex',nom:'Hexadécimal'},
 {id:'masque',nom:'Masques /n'},
 {id:'hotes',nom:"Nombre d'hôtes"},
 {id:'reseau',nom:'Réseau et broadcast'}];

const GEN={
 puiss(){
  const k=r(0,16), v=2**k;
  if(Math.random()<.65) return {t:'puiss',fait:'p'+k,consigne:'Calcule',q:`2<sup>${k}</sup>`,rep:String(v),clav:'dec',
    expl:`2${sup(k)} = ${nb(v)}`+(k?`\nC'est le double de 2${sup(k-1)} = ${nb(v/2)}`:'\nTout nombre à la puissance 0 vaut 1')};
  return {t:'puiss',fait:'p'+k,consigne:'2 puissance combien ?',q:`${nb(v)} = 2<sup>?</sup>`,rep:String(k),clav:'dec',
    expl:`${nb(v)} = 2${sup(k)}`};
 },
 bindec(){
  const n=octetUtile();
  return {t:'bindec',consigne:'Binaire → décimal',q:grp4(bin8(n)),rep:String(n),clav:'dec',
    expl:`${grp4(bin8(n))}\n= ${decompo(n)}\n= ${n}`};
 },
 decbin(){
  const n=octetUtile();
  return {t:'decbin',consigne:'Décimal → binaire (8 bits)',q:String(n),rep:bin8(n),clav:'bin',
    expl:`${n} = ${decompo(n)}\n→ ${grp4(bin8(n))}`};
 },
 hex(){
  const n=r(0,255), h=hex2(n), hi=n>>4, lo=n&15;
  const chiffres=`${h[0]} = ${hi}, ${h[1]} = ${lo}`;
  const s=Math.random();
  if(s<.34) return {t:'hex',consigne:'Hexadécimal → décimal',q:`${h}<small style="font-size:.4em"> hexa</small>`,rep:String(n),clav:'dec',
    expl:`${chiffres}\n${hi} × 16 + ${lo} = ${n}`};
  if(s<.67) return {t:'hex',consigne:'Décimal → hexadécimal (2 chiffres)',q:String(n),rep:h,clav:'hex',
    expl:`${n} = ${hi} × 16 + ${lo}\n${chiffres} → ${h}`};
  const b=bin8(n);
  return {t:'hex',consigne:'Binaire → hexadécimal',q:grp4(b),rep:h,clav:'hex',
    expl:`${b.slice(0,4)} = ${hi} → ${h[0]}\n${b.slice(4)} = ${lo} → ${h[1]}\nRésultat : ${h}`};
 },
 masque(){
  const n=tirerPrefixe();
  if(Math.random()<.5) return {t:'masque',fait:'c'+n,consigne:'Écris le masque',q:`/${n}`,rep:masque(n),clav:'ip',expl:detailMasque(n)};
  return {t:'masque',fait:'c'+n,consigne:'Quel préfixe /n ?',q:masque(n),rep:String(n),clav:'dec',expl:detailMasque(n)};
 },
 hotes(){
  if(Math.random()<.6){
    const n=Math.random()<.85?r(16,30):r(8,15), h=32-n, v=2**h-2;
    return {t:'hotes',fait:'c'+n,consigne:"Combien d'hôtes utilisables ?",q:`/${n}`,rep:String(v),clav:'dec',
      expl:`32 - ${n} = ${h} bits d'hôte\n2${sup(h)} - 2 = ${nb(2**h)} - 2 = ${nb(v)}\nOn enlève l'adresse réseau et le broadcast.`};
  }
  const besoin=hasard([2,5,10,12,20,25,30,40,50,60,100,120,200,250,300,500,1000,2000]);
  let b=2; while(2**b-2<besoin) b++;
  const n=32-b;
  return {t:'hotes',fait:'c'+n,consigne:'Plus petit réseau possible : /?',q:`${nb(besoin)} hôtes`,rep:String(n),clav:'dec',
    expl:`2${sup(b)} - 2 = ${nb(2**b-2)} ≥ ${nb(besoin)}`+(b>2?`\n2${sup(b-1)} - 2 = ${nb(2**(b-1)-2)} : pas assez`:'')+`\n${b} bits d'hôte → 32 - ${b} = /${n}`};
 },
 reseau(){
  const n=tirerPrefixe();
  let o;
  if(n>=24&&Math.random()<.6) o=[192,168,r(0,255),r(1,254)];
  else if(n>=16&&Math.random()<.5) o=[172,r(16,31),r(0,255),r(1,254)];
  else o=[10,r(0,255),r(0,255),r(1,254)];
  const ip=o[0]*16777216+o[1]*65536+o[2]*256+o[3];
  const taille=2**(32-n), net=ip-ip%taille, bc=net+taille-1;
  const i=Math.min(3,Math.floor(n/8)), mo=Math.floor(masqueInt(n)/2**(8*(3-i)))%256, pas=256-mo, base=Math.floor(o[i]/pas)*pas;
  const [consigne,rep]=hasard([
    ['Adresse réseau ?',versIP(net)],
    ['Adresse de broadcast ?',versIP(bc)],
    ['Première adresse utilisable ?',versIP(net+1)],
    ['Dernière adresse utilisable ?',versIP(bc-1)]]);
  return {t:'reseau',fait:'c'+n,consigne,q:`${o.join('.')}<span class="xop">/${n}</span>`,rep,clav:'ip',
    expl:`Masque /${n} = ${masque(n)}\nOctet n°${i+1} : pas = 256 - ${mo} = ${pas}\n${o[i]} est dans le bloc ${base} à ${base+pas-1}\nRéseau ${versIP(net)} · Broadcast ${versIP(bc)}\nUtilisables : ${versIP(net+1)} à ${versIP(bc-1)}`};
 }
};
function nouvelItem(prec){
  let it;
  for(let i=0;i<10;i++){ it=GEN[hasard(st.types)](); if(!prec||it.q!==prec.q||it.consigne!==prec.consigne) break; }
  return it;
}

/* ---------- Maîtrise ---------- */
const SEUIL={p:4000,c:15000};
function couleur(f,cle){ if(!f||!f.n) return ''; if(f.n>=3&&f.s>=.85&&f.t<=SEUIL[cle[0]]) return 'v'; if(f.s>=.6) return 'o'; return 'r'; }
const cleItem=c=>c.consigne+'|'+c.q;
function noteStats(c,bon,dt){
  const s=st.stats[c.t]||(st.stats[c.t]={n:0,s:0});
  s.n++; s.s=s.n===1?(bon?1:0):s.s*.8+(bon?.2:0);
  if(c.fait){
    const f=st.faits[c.fait]||(st.faits[c.fait]={n:0,s:0,t:0});
    f.n++; f.s=f.n===1?(bon?1:0):f.s*.7+(bon?.3:0); f.t=f.n===1?dt:f.t*.7+dt*.3;
  }
  const k=cleItem(c);
  st.erreurs=st.erreurs.filter(e=>cleItem(e)!==k);
  if(!bon){
    st.erreurs.push({t:c.t,fait:c.fait,consigne:c.consigne,q:c.q,rep:c.rep,clav:c.clav,expl:c.expl});
    if(st.erreurs.length>40) st.erreurs.shift();
  }
  garde();
}

/* ---------- Style ---------- */
const css=document.createElement('style');
css.textContent=`
#bBar{height:100%;width:100%;background:linear-gradient(90deg,#22c55e,#3b82f6)}
.pave.hex{grid-template-columns:repeat(5,1fr)}
.pave.hex button{font-size:21px;min-height:54px}
.pave.bin{grid-template-columns:1fr 1fr}
.pave.bin button{min-height:76px;font-size:34px}
.pave .lettre{background:rgba(192,132,252,.25)}
.bCases{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.bCase{min-width:46px;padding:8px 4px;border-radius:10px;text-align:center;font-weight:800;font-size:14px;background:rgba(255,255,255,.08);color:#fff;border:0}
.bCase.v{background:#22c55e}.bCase.o{background:#f59e0b}.bCase.r{background:#ef4444}
.bOct{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-top:10px;text-align:center}
.bOct div{padding:7px 0;border-radius:8px;font-weight:800;font-size:13px;background:rgba(255,255,255,.08)}
.bOct .un{background:#0891b2;color:#fff}
.bGrille3,.bGrille4{display:grid;gap:6px;margin-top:10px}
.bGrille3{grid-template-columns:repeat(3,1fr)}
.bGrille4{grid-template-columns:repeat(4,1fr)}
.bGrille3 div,.bGrille4 div{background:rgba(255,255,255,.06);border-radius:10px;padding:8px 4px;font-size:13px;text-align:center;line-height:1.35}
.bTab{width:100%;border-collapse:collapse;margin-top:8px;font-size:14px}
.bTab td,.bTab th{padding:7px 4px;text-align:left;border-bottom:1px solid var(--line)}
.bTab th{color:var(--mut);font-size:12px}
.bAide p{margin-top:8px;line-height:1.45}`;
document.head.appendChild(css);

/* ---------- Carte dans l'Entraînement ---------- */
const carte=document.createElement('div');
carte.className='carte';
carte.innerHTML=`<b class="titreEnt" style="--bc:${CYAN}">Binaire et réseau</b>
<p class="mut" style="margin-top:6px">Exercices :</p>
<div class="puces" id="bTypes"></div>
<div class="grille2">
  <button class="btn" id="bSerie">Série de 20</button>
  <button class="btn sec" id="bChrono">Chrono 60 s</button>
  <button class="btn sec" id="bErr">Mes erreurs</button>
  <button class="btn sec" id="bMaitBtn">Maîtrise</button>
  <button class="btn sec" id="bAideBtn" style="grid-column:span 2">Aide : les tableaux</button>
</div>
<p class="mut" id="bInfo" style="margin-top:10px"></p>`;
el('ent').appendChild(carte);

/* Sous-titre de la carte Entraînement sur l'accueil */
const titreAcc=document.querySelector('#accueil .titreEnt');
if(titreAcc&&titreAcc.nextElementSibling) titreAcc.nextElementSibling.textContent='Multiplications, conversions, binaire et réseau';

/* ---------- Écrans ---------- */
el('popup').insertAdjacentHTML('beforebegin',`
<section id="binJeu" class="ecran">
  <div class="entete"><button class="petit" id="bFin">Fin</button><span id="bInfoJeu" style="font-weight:800"></span><span id="bScore" class="petit">0</span></div>
  <div class="barre"><div id="bBar"></div></div>
  <p id="bConsigne" class="mut" style="text-align:center;font-size:16px"></p>
  <div id="bQ" class="xQ"></div>
  <div id="bRep" class="xRep"></div>
  <div id="bMsg" class="xMsg"></div>
  <div id="bPave" class="pave"></div>
</section>
<section id="binMait" class="ecran">
  <div class="entete"><h2>Maîtrise</h2><button class="petit" id="bRetourMait">Retour</button></div>
  <div id="bMaitZone" style="display:flex;flex-direction:column;gap:12px"></div>
</section>
<section id="binAide" class="ecran">
  <div class="entete"><h2>Aide</h2><button class="petit" id="bRetourAide">Retour</button></div>
  <div id="bAideZone" class="bAide" style="display:flex;flex-direction:column;gap:12px"></div>
</section>`);

function retourEnt(){ rendre(); montrer('ent'); }
el('bSerie').onclick=()=>lancer('serie');
el('bChrono').onclick=()=>lancer('chrono');
el('bErr').onclick=()=>lancer('erreurs');
el('bMaitBtn').onclick=maitrise;
el('bAideBtn').onclick=aide;
el('bRetourMait').onclick=retourEnt;
el('bRetourAide').onclick=retourEnt;
el('bFin').onclick=()=>terminer(true);

function rendre(){
  const z=el('bTypes'); z.innerHTML='';
  TYPES.forEach(t=>{
    const b=document.createElement('button');
    b.className='puce'+(st.types.includes(t.id)?' on':'');
    b.style.setProperty('--pc',CYAN);
    b.textContent=t.nom;
    b.onclick=()=>{
      if(st.types.includes(t.id)){ if(st.types.length>1) st.types=st.types.filter(x=>x!==t.id); }
      else st.types.push(t.id);
      garde(); rendre();
    };
    z.appendChild(b);
  });
  const acquis=p=>Object.entries(st.faits).filter(([k,f])=>k[0]===p&&couleur(f,k)==='v').length;
  el('bInfo').innerHTML=`<span class="stat-v">Puissances acquises : ${acquis('p')} / 17</span> · <span class="stat-b">Préfixes acquis : ${acquis('c')} / 23</span> · <span class="stat-o">Record chrono : ${st.record}</span>`;
  el('bErr').textContent=`Mes erreurs (${st.erreurs.length})`;
}

/* ---------- Écran Maîtrise ---------- */
function maitrise(){
  const z=el('bMaitZone');
  const cases=liste=>'<div class="bCases">'+liste.map(([k,lib])=>`<button class="bCase ${couleur(st.faits[k],k)}" data-f="${k}">${lib}</button>`).join('')+'</div>';
  const P=[...Array(17).keys()].map(k=>['p'+k,'2'+sup(k)]);
  const C=[]; for(let n=8;n<=30;n++) C.push(['c'+n,'/'+n]);
  const types=TYPES.map(t=>{
    const s=st.stats[t.id];
    if(!s||!s.n) return `<p class="mut" style="margin-top:6px">${t.nom} : pas encore fait</p>`;
    const p=Math.round(s.s*100), c=p>=85?'#4ade80':p>=60?'#fbbf24':'#f87171';
    return `<p style="margin-top:6px">${t.nom} : <b style="color:${c}">${p} %</b> <span class="mut">(${s.n} réponses)</span></p>`;
  }).join('');
  z.innerHTML=`
  <div class="legende"><span><i style="background:#22c55e"></i>Acquis</span><span><i style="background:#f59e0b"></i>Moyen</span><span><i style="background:#ef4444"></i>À revoir</span><span><i style="background:rgba(255,255,255,.15)"></i>Pas vu</span></div>
  <div class="carte"><b style="color:${CYAN}">Puissances de 2</b>${cases(P)}</div>
  <div class="carte"><b style="color:${CYAN}">Préfixes /8 à /30</b><p class="mut" style="margin-top:4px">Masques, hôtes, réseau et broadcast.</p>${cases(C)}</div>
  <div class="carte"><b style="color:${CYAN}">Réussite par exercice</b>${types}</div>`;
  z.onclick=ev=>{
    const b=ev.target.closest('[data-f]'); if(!b) return;
    const k=b.dataset.f, v=Number(k.slice(1)), f=st.faits[k];
    const titre=k[0]==='p'?`2${sup(v)} = ${nb(2**v)}`:`/${v} = ${masque(v)}`;
    const plus=k[0]==='c'?`\n${nb(2**(32-v)-2)} hôtes utilisables`:'';
    popup({titre,texte:(f&&f.n?`Réussite : ${Math.round(f.s*100)} %\nTemps moyen : ${(f.t/1000).toFixed(1).replace('.',',')} s\nVu ${f.n} fois`:'Pas encore travaillé.')+plus});
  };
  montrer('binMait');
}

/* ---------- Écran Aide ---------- */
function aide(){
  const z=el('bAideZone');
  if(!z.dataset.pret){
    const t=s=>`<b style="color:${CYAN}">${s}</b>`;
    const oct='<div class="bOct">'+POIDS.map(w=>`<div>${w}</div>`).join('')+[...bin8(202)].map(b=>`<div class="${b==='1'?'un':''}">${b}</div>`).join('')+'</div>';
    const puiss='<div class="bGrille3">'+[...Array(17).keys()].map(k=>`<div>2${sup(k)} = <b>${nb(2**k)}</b></div>`).join('')+'</div>';
    const hex='<div class="bGrille4">'+[...Array(16).keys()].map(n=>`<div><b style="color:#c084fc">${n.toString(16).toUpperCase()}</b> = ${n}<br><span class="mut">${n.toString(2).padStart(4,'0')}</span></div>`).join('')+'</div>';
    const octM='<div class="bGrille4">'+[1,2,3,4,5,6,7,8].map(b=>`<div>${b} bit${b>1?'s':''} à 1<br><b>${OCT_MASQUE[b]}</b></div>`).join('')+'</div>';
    const lignes=[8,16,24,25,26,27,28,29,30].map(n=>`<tr><td style="color:${CYAN};font-weight:800">/${n}</td><td>${masque(n)}</td><td>${nb(2**(32-n)-2)}</td></tr>`).join('');
    z.innerHTML=`
    <div class="carte">${t("Les 8 bits d'un octet")}${oct}
      <div class="notes"><p class="mut">Un octet = 8 bits, de 0 à 255.</p>
      <p class="mut">Lire : additionne les poids des bits à 1.</p>
      <p class="mut">Écrire : enlève le plus grand poids possible, puis recommence.</p>
      <p class="mut n-ex">Exemple : 1100 1010 = 128 + 64 + 8 + 2 = 202.</p></div></div>
    <div class="carte">${t('Puissances de 2')}${puiss}
      <div class="notes"><p class="mut n-ex">Astuce : 2¹⁰ = 1 024, c'est le Kio des conversions.</p></div></div>
    <div class="carte">${t('Hexadécimal')}${hex}
      <div class="notes"><p class="mut">Un chiffre hexa = 4 bits.</p>
      <p class="mut n-ex">Exemple : C8 = 12 × 16 + 8 = 200 = 1100 1000.</p></div></div>
    <div class="carte">${t("Valeurs d'un octet de masque")}${octM}
      <div class="notes"><p class="mut">Les bits à 1 d'un masque sont toujours collés à gauche.</p></div></div>
    <div class="carte">${t('Masques courants')}<table class="bTab"><tr><th>Préfixe</th><th>Masque</th><th>Hôtes</th></tr>${lignes}</table></div>
    <div class="carte">${t('Méthode : réseau et broadcast')}
      <div class="notes"><p class="mut n-ex">Exemple : 192.168.1.77/26</p>
      <p class="mut">1. Masque : /26 = 255.255.255.192.</p>
      <p class="mut">2. Octet du masque qui n'est ni 255 ni 0 : le 4e (192).</p>
      <p class="mut">3. Pas = 256 - 192 = 64. Blocs : 0, 64, 128, 192.</p>
      <p class="mut">4. 77 est dans le bloc 64 à 127.</p>
      <p class="mut">5. Réseau 192.168.1.64 · Broadcast 192.168.1.127.</p>
      <p class="mut">6. Utilisables : .65 à .126, soit 62 hôtes.</p>
      <p class="mut n-att">Attention : avec /8, /16 ou /24, on met 0 (réseau) ou 255 (broadcast) dans tous les octets après les 255.</p></div></div>
    <div class="carte">${t("Nombre d'hôtes")}
      <div class="notes"><p class="mut">Bits d'hôte = 32 - préfixe.</p>
      <p class="mut">Hôtes = 2 puissance (bits d'hôte) - 2.</p>
      <p class="mut">On enlève 2 : l'adresse réseau et le broadcast.</p>
      <p class="mut n-ex">Exemple : /27 → 5 bits → 2⁵ - 2 = 30 hôtes.</p></div></div>`;
    z.dataset.pret='1';
  }
  montrer('binAide');
}

/* ---------- Pavés ---------- */
const PAVES={
  dec:{cls:'',touches:['7','8','9','⌫','4','5','6','.','1','2','3','OK','0']},
  hex:{cls:'hex',touches:['7','8','9','A','B','4','5','6','C','D','1','2','3','E','F','0','⌫','OK']},
  bin:{cls:'bin',touches:['0','1','⌫','OK']}};
const AUTORISE={dec:/^[0-9]$/,ip:/^[0-9.]$/,hex:/^[0-9A-F]$/,bin:/^[01]$/};
let paveActuel='';
function construirePave(clav){
  const modele=clav==='ip'?'dec':clav, p=el('bPave');
  if(paveActuel!==modele){
    p.innerHTML=''; p.className='pave'+(PAVES[modele].cls?' '+PAVES[modele].cls:'');
    PAVES[modele].touches.forEach(k=>{
      const b=document.createElement('button'); b.textContent=k; b.dataset.k=k;
      if(k==='OK') b.className='valider';
      else if(k==='⌫') b.className='eff';
      else if(k==='.') b.className='sym';
      else if(/[A-F]/.test(k)) b.className='lettre';
      if(modele==='dec'){ if(k==='OK'){ b.style.gridColumn='span 1'; b.style.gridRow='span 2'; } if(k==='0') b.style.gridColumn='span 3'; }
      if(modele==='hex'){ if(k==='0'||k==='OK') b.style.gridColumn='span 2'; }
      if(modele==='bin') b.style.gridColumn='span 1';
      b.onclick=()=>touche(k); p.appendChild(b);
    });
    paveActuel=modele;
  }
  const pt=p.querySelector('[data-k="."]');
  if(pt) pt.style.visibility=clav==='ip'?'visible':'hidden';
}
const boutonOK=()=>el('bPave').querySelector('[data-k="OK"]');

/* ---------- Moteur d'exercice ---------- */
let ex=null;
function lancer(mode){
  if(mode==='chrono') return demarrer('chrono',[]);
  let file=[];
  if(mode==='erreurs'){
    file=melange(st.erreurs).slice(0,20).map(e=>({...e}));
    if(!file.length) return popup({titre:'Aucune erreur',texte:"Tu n'as pas d'erreur à revoir ici."});
  } else {
    let prec=null;
    for(let i=0;i<20;i++){ prec=nouvelItem(prec); file.push(prec); }
  }
  demarrer(mode,file);
}
function demarrer(mode,file){
  ex={mode,file,fait:0,bons:0,premier:0,distinct:0,cur:null,saisie:'',attente:false,t0:0,restant:60000,dernier:performance.now(),timer:null};
  el('bBar').style.width='100%';
  if(mode==='chrono'){ el('bInfoJeu').textContent='60 s'; ex.timer=setInterval(tic,100); }
  montrer('binJeu');
  suivante();
}
function tic(){
  if(!ex) return;
  const now=performance.now();
  if(!document.hidden) ex.restant-=now-ex.dernier;
  ex.dernier=now;
  el('bBar').style.width=Math.max(0,ex.restant/600)+'%';
  el('bInfoJeu').textContent=Math.max(0,Math.ceil(ex.restant/1000))+' s';
  if(ex.restant<=0) terminer(false);
}
function suivante(){
  if(!ex) return;
  if(ex.mode==='chrono'){ if(ex.restant<=0) return terminer(false); ex.cur=nouvelItem(ex.cur); }
  else { if(!ex.file.length) return terminer(false); ex.cur=ex.file.shift(); }
  ex.saisie=''; ex.attente=false; ex.t0=performance.now();
  const c=ex.cur, q=el('bQ');
  el('bConsigne').textContent=c.consigne;
  q.innerHTML=c.q;
  const lg=q.textContent.length;
  q.style.fontSize=lg<=6?'52px':lg<=11?'40px':lg<=16?'30px':'25px';
  construirePave(c.clav);
  majRep();
  msg('','');
  el('bRep').className='xRep';
  boutonOK().textContent='OK';
  if(ex.mode!=='chrono'){
    const tot=ex.fait+1+ex.file.length;
    el('bInfoJeu').textContent=`${ex.fait+1} / ${tot}`;
    el('bBar').style.width=(ex.fait/tot*100)+'%';
  }
  el('bScore').textContent=ex.bons;
}
function majRep(){
  const c=ex.cur;
  el('bRep').textContent=ex.saisie?(c.clav==='bin'?grp4(ex.saisie):ex.saisie):'?';
}
function msg(t,cls){ el('bMsg').textContent=t; el('bMsg').className='xMsg '+cls; }
function touche(k){
  if(!ex||!ex.cur) return;
  if(ex.attente){ if(k==='OK') suivante(); return; }
  if(k==='OK') return verifier();
  if(k==='⌫'){ ex.saisie=ex.saisie.slice(0,-1); majRep(); return; }
  if(!AUTORISE[ex.cur.clav].test(k)) return;
  if(ex.saisie.length>=ex.cur.rep.length) return;
  ex.saisie+=k; majRep();
  if(ex.saisie.length===ex.cur.rep.length) verifier();
}
function verifier(){
  const c=ex.cur;
  if(!ex.saisie) return;
  const bon=ex.saisie.toUpperCase()===c.rep;
  const dt=Math.min(30000,performance.now()-ex.t0);
  ex.fait++;
  if(!c.vu){ ex.distinct++; if(bon) ex.premier++; }
  c.vu=true;
  if(bon) ex.bons++;
  noteStats(c,bon,dt);
  if(typeof noter==='function'){ const j=noter(bon); if(j&&j.q===data.objectif) toast('Objectif du jour atteint'); }
  el('bScore').textContent=ex.bons;
  el('bRep').className='xRep '+(bon?'ok':'ko');
  ex.attente=true;
  if(bon){
    msg('Juste','ok');
    const cur=c; setTimeout(()=>{ if(ex&&ex.cur===cur&&ex.attente) suivante(); },500);
  } else {
    msg(`Réponse : ${c.clav==='bin'?grp4(c.rep):c.rep}\n${c.expl}`,'ko');
    boutonOK().textContent='Suivant';
    if(ex.mode!=='chrono'&&(c.fois||0)<2){ c.fois=(c.fois||0)+1; ex.file.splice(Math.min(3,ex.file.length),0,c); }
  }
}
function terminer(manuel){
  if(!ex) return;
  const e=ex; ex=null; clearInterval(e.timer);
  retourEnt();
  if(!e.fait) return;
  const L=[];
  if(e.mode==='chrono'){
    const rec=!manuel&&e.bons>st.record;
    if(rec){ st.record=e.bons; garde(); rendre(); }
    L.push(`${e.bons} réponses justes sur ${e.fait}.`, rec?'Nouveau record !':`Record : ${st.record}`);
  } else {
    L.push(`${e.bons} bonnes réponses sur ${e.fait}.`, `${e.premier} / ${e.distinct} justes du premier coup.`);
    if(manuel) L.push('Série arrêtée avant la fin.');
  }
  popup({type:'ok',titre:e.mode==='chrono'?(manuel?'Chrono arrêté':'Temps écoulé'):'Série terminée',texte:L.join('\n'),boutons:[
    {label:'Recommencer',action:()=>lancer(e.mode)},
    {label:'Maîtrise',style:'sec',action:maitrise},
    {label:'Fermer',style:'sec'}]});
}

/* Clavier du PC (pour tester) */
document.addEventListener('keydown',ev=>{
  if(!ex||!el('binJeu').classList.contains('actif')) return;
  let k=ev.key;
  if(k==='Enter') k='OK';
  else if(k==='Backspace') k='⌫';
  else if(k===',') k='.';
  else k=k.toUpperCase();
  if(k==='OK'||k==='⌫'||AUTORISE[ex.cur.clav].test(k)){ touche(k); ev.preventDefault(); }
});

rendre();
})();
