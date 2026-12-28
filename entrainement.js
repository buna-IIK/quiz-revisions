/* Entraînement : multiplications et conversions (app Quiz Révisions) */
(function(){
const el=id=>document.getElementById(id);
const CLE_E='quizrev_ent';
const TOUTES=[2,3,4,5,6,7,8,9,10,11,12];

/* ---------- Couleurs ---------- */
const VERT='#22c55e', ORANGE='#f59e0b', ROUGE='#ef4444';
const MULT='#60a5fa', CONV='#e879f9';
const GROUPES=[
 {nom:'Maths',c:'#60a5fa',pal:['#2563eb','#0891b2','#4f46e5']},
 {nom:'Info',c:'#c084fc',pal:['#7c3aed','#a21caf','#6d28d9']},
 {nom:'Physique',c:'#fb923c',pal:['#ea580c','#dc2626','#b45309']},
 {nom:'Chimie',c:'#34d399',pal:['#059669','#0d9488','#15803d']}];
const grp=nom=>GROUPES.find(g=>g.nom===nom);
const FACTEURS=[[10,'#22d3ee','× 10'],[100,'#facc15','× 100'],[1000,'#f472b6','× 1 000'],[1024,'#a3e635','× 1 024']];
const AUTRE='#f87171';
const couleurFacteur=f=>{ const x=FACTEURS.find(([v])=>v===f); return x?x[1]:AUTRE; };
const classeNote=n=>/^(Attention|Piège)/.test(n)?'n-att':/^Exemple/.test(n)?'n-ex':'';

/* ---------- Données ---------- */
function defaut(){ return {tables:[2,3,4,5,6,7,8,9],faits:{},recordChrono:0,cats:['long','masse','cap','octet'],type:'mixte',erreursConv:[]}; }
let st=defaut();
try{ const s=JSON.parse(localStorage.getItem(CLE_E)); if(s) st=Object.assign(defaut(),s); }catch(e){}
function garde(){ try{ localStorage.setItem(CLE_E,JSON.stringify(st)); }catch(e){} }

/* ---------- Unités (valeur dans l'unité de base) ---------- */
const CATS=[
 {id:'long',g:'Maths',nom:'Longueurs',u:{'km':1e3,'hm':100,'dam':10,'m':1,'dm':0.1,'cm':0.01,'mm':0.001,'µm':1e-6,'nm':1e-9},
  ch:[['km','hm','dam','m','dm','cm','mm'],['mm','µm','nm']],
  notes:['Une colonne vers la droite : × 10.','1 mm = 1 000 µm et 1 µm = 1 000 nm.']},
 {id:'masse',g:'Maths',nom:'Masses',u:{'t':1e6,'kg':1e3,'hg':100,'dag':10,'g':1,'dg':0.1,'cg':0.01,'mg':0.001,'µg':1e-6},
  ch:[['kg','hg','dag','g','dg','cg','mg'],['t','kg'],['mg','µg']],
  notes:['Une colonne vers la droite : × 10.','1 t = 1 000 kg. 1 mg = 1 000 µg.']},
 {id:'cap',g:'Maths',nom:'Capacités',u:{'hL':100,'daL':10,'L':1,'dL':0.1,'cL':0.01,'mL':0.001},
  ch:[['hL','daL','L','dL','cL','mL']],
  notes:['Une colonne vers la droite : × 10.','1 L = 100 cL = 1 000 mL.']},
 {id:'aire',g:'Maths',nom:'Aires',u:{'km²':1e6,'hm²':1e4,'ha':1e4,'dam²':100,'a':100,'m²':1,'dm²':0.01,'cm²':1e-4,'mm²':1e-6},
  ch:[['km²','hm²','dam²','m²','dm²','cm²','mm²']],
  notes:['Attention : × 100 par colonne (2 chiffres par unité).','1 ha = 1 hm² = 10 000 m². 1 a = 1 dam² = 100 m².']},
 {id:'vol',g:'Maths',nom:'Volumes',u:{'m³':1,'dm³':1e-3,'cm³':1e-6,'mm³':1e-9,'hL':0.1,'L':1e-3,'cL':1e-5,'mL':1e-6},
  ch:[['m³','dm³','cm³','mm³']],
  notes:['Attention : × 1 000 par colonne (3 chiffres par unité).','1 dm³ = 1 L. 1 cm³ = 1 mL. 1 m³ = 1 000 L.']},
 {id:'temps',g:'Maths',nom:'Temps',u:{'j':86400,'h':3600,'min':60,'s':1,'ms':0.001},
  ch:[['j','h','min','s','ms']],
  notes:['Attention : le temps ne marche pas par 10.','1 j = 24 h. 1 h = 60 min = 3 600 s.','Exemple : 1,5 h = 90 min.']},
 {id:'octet',g:'Info',nom:'Octets (× 1 000)',u:{'To':1e12,'Go':1e9,'Mo':1e6,'ko':1e3,'o':1},
  ch:[['To','Go','Mo','ko','o']],
  notes:['Unités du système international : × 1 000 par colonne.','Exemple : 1 Go = 1 000 Mo.']},
 {id:'octbin',g:'Info',nom:'Octets binaires (× 1 024)',u:{'Tio':1099511627776,'Gio':1073741824,'Mio':1048576,'Kio':1024,'o':1},
  ch:[['Tio','Gio','Mio','Kio','o']],
  notes:['Unités binaires : × 1 024 par colonne (1 024 = 2 puissance 10).','Piège : 1 ko = 1 000 o, mais 1 Kio = 1 024 o.']},
 {id:'bits',g:'Info',nom:'Bits et octets',u:{'Gbit':1e9,'Mbit':1e6,'kbit':1e3,'bit':1,'Go':8e9,'Mo':8e6,'ko':8e3,'o':8},
  ch:[['Gbit','Mbit','kbit','bit'],['Go','Mo','ko','o']],
  notes:['1 octet = 8 bits.','Octets vers bits : × 8. Bits vers octets : ÷ 8.']},
 {id:'debit',g:'Info',nom:'Débits',u:{'Gbit/s':1e9,'Mbit/s':1e6,'kbit/s':1e3,'Go/s':8e9,'Mo/s':8e6,'ko/s':8e3},
  ch:[['Gbit/s','Mbit/s','kbit/s'],['Go/s','Mo/s','ko/s']],
  notes:['Les débits réseau sont souvent donnés en bits par seconde.','Mo/s vers Mbit/s : × 8.','Exemple : une fibre à 1 Gbit/s télécharge au mieux à 125 Mo/s.']},
 {id:'vitesse',g:'Physique',nom:'Vitesses',u:{'m/s':1,'km/h':1/3.6},
  ch:[['m/s','km/h']],
  notes:['m/s vers km/h : × 3,6. km/h vers m/s : ÷ 3,6.','Car 1 m/s = 3 600 m en une heure = 3,6 km/h.']},
 {id:'energie',g:'Physique',nom:'Énergie',u:{'MJ':1e6,'kJ':1e3,'J':1,'kWh':3.6e6,'Wh':3600},
  ch:[['MJ','kJ','J'],['kWh','Wh']],
  notes:['1 Wh = 3 600 J (1 W pendant 3 600 s).','1 kWh = 3,6 MJ.']},
 {id:'puissance',g:'Physique',nom:'Puissance',u:{'MW':1e6,'kW':1e3,'W':1,'mW':1e-3},
  ch:[['MW','kW','W','mW']],
  notes:['× 1 000 par colonne.']},
 {id:'pression',g:'Physique',nom:'Pression',u:{'bar':1e5,'kPa':1e3,'hPa':100,'Pa':1},
  ch:[['bar','kPa','hPa','Pa']],
  notes:['1 bar = 1 000 hPa = 100 000 Pa.','La météo donne la pression en hPa (environ 1 013 hPa).']},
 {id:'mol',g:'Chimie',nom:'Quantité de matière',u:{'mol':1,'mmol':1e-3,'µmol':1e-6},
  ch:[['mol','mmol','µmol']],
  notes:['× 1 000 par colonne.']},
 {id:'cmass',g:'Chimie',nom:'Concentration massique',u:{'g/L':1,'mg/L':1e-3,'mg/mL':1,'kg/m³':1,'µg/mL':1e-3},
  ch:[['g/L','mg/L']],
  notes:['Piège : 1 g/L = 1 mg/mL = 1 kg/m³ (même valeur).','1 mg/L = 1 µg/mL.']},
 {id:'cmol',g:'Chimie',nom:'Concentration molaire',u:{'mol/L':1,'mmol/L':1e-3,'µmol/L':1e-6,'mmol/mL':1},
  ch:[['mol/L','mmol/L','µmol/L']],
  notes:['× 1 000 par colonne.','Piège : 1 mmol/mL = 1 mol/L.']}
];

/* ---------- Outils ---------- */
const hasard=a=>a[Math.floor(Math.random()*a.length)];
function melange(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const propre=x=>Number(x.toPrecision(12));
function nbDec(x){ const s=String(propre(x)); if(s.includes('e')) return 99; const p=s.split('.')[1]; return p?p.length:0; }
const fmt=n=>propre(n).toLocaleString('fr-FR',{maximumFractionDigits:6});
function groupe(s){ const [e,d]=s.split(','); return e.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(d!==undefined?','+d:''); }
const cat=id=>CATS.find(c=>c.id===id);

/* ---------- Style ---------- */
const css=document.createElement('style');
css.textContent=`
.puces{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}
.puce{--pc:var(--acc);border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--txt);border-radius:99px;padding:8px 12px;font-weight:700;font-size:14px}
.puce.g{border-color:var(--pc)}
.puce.on{background:var(--pc);border-color:var(--pc);color:#0b0f1a}
.carteEnt{border-left:4px solid var(--bc)}
.carteEnt>b{color:var(--bc)}
.grille2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grille2 .btn{font-size:15px;padding:13px 8px}
.groupe{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-top:10px}
.stat-v{color:#4ade80}.stat-b{color:#60a5fa}.stat-o{color:#fbbf24}
#xBar{height:100%;width:100%;background:linear-gradient(90deg,#22c55e,#3b82f6)}
.xQ{font-size:48px;font-weight:900;text-align:center;line-height:1.15;margin-top:6px}
.xop{color:#fbbf24}
.us{color:#fbbf24}.uc{color:#67e8f9}
.ops{display:none}
.op{border:2px solid var(--line);background:rgba(255,255,255,.08);color:#fff;border-radius:16px;font-size:30px;font-weight:900;padding:6px}
.op.fois.on{background:#16a34a;border-color:#16a34a}
.op.div.on{background:#ea580c;border-color:#ea580c}
.xRep{min-height:64px;border-radius:18px;background:rgba(0,0,0,.35);border:2px solid var(--line);font-size:32px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 10px;text-align:center}
.xRep.ok{border-color:var(--ok);background:rgba(34,197,94,.12)}
.xRep.ko{border-color:var(--ko);background:rgba(239,68,68,.12)}
.xMsg{min-height:48px;text-align:center;font-weight:700;line-height:1.35;white-space:pre-line}
.xMsg.ok{color:#86efac}.xMsg.ko{color:#fca5a5}
.pave{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:auto}
.pave button{border:0;border-radius:16px;min-height:58px;font-size:24px;font-weight:800;color:#fff;background:rgba(255,255,255,.12);touch-action:manipulation}
.pave button:active{transform:scale(.95);filter:brightness(1.3)}
.pave .zero{grid-column:span 2}
.pave .valider{grid-column:span 2;background:var(--acc)}
.pave .eff{background:rgba(239,68,68,.28)}
.pave .sym{background:rgba(250,204,21,.2)}
.gm{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed}
.gm th{font-size:13px;color:var(--mut);font-weight:800;height:26px}
.gm th.sel{color:#60a5fa}
.gm th[data-t]{cursor:pointer}
.gm td{height:26px;border-radius:6px;background:rgba(255,255,255,.08);cursor:pointer}
.gm td.r{background:#ef4444}.gm td.o{background:#f59e0b}.gm td.v{background:#22c55e}
.legende{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--mut)}
.legende i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:5px;vertical-align:-1px}
.legendeF{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.pill{font-size:12px;font-weight:800;padding:4px 8px;border-radius:8px;border:1px solid currentColor}
#tZone .chaine{display:flex;align-items:center;flex-wrap:wrap;row-gap:8px;overflow:visible;padding:8px 0}
#tZone .chaine .u{min-width:48px;padding:9px 6px;border-radius:12px;text-align:center;font-weight:800;font-size:15px;flex:none;color:#fff}
#tZone .chaine .u.base{box-shadow:0 0 0 3px #fff inset}
#tZone .chaine .f{flex:none;font-size:11px;font-weight:800;padding:3px 6px;margin:0 4px;border-radius:8px;border:1px solid currentColor;text-align:center;line-height:1.25}
.notes p{margin-top:6px;line-height:1.4}
.notes .n-att{color:#fca5a5}
.notes .n-ex{color:#86efac}`;
document.head.appendChild(css);

/* ---------- Écrans ---------- */
el('popup').insertAdjacentHTML('beforebegin',`
<section id="ent" class="ecran">
  <div class="entete"><h2>Entraînement</h2><button class="petit" onclick="E.retour()">Retour</button></div>
  <div class="carte carteEnt" style="--bc:${MULT}"><b>Multiplications</b>
    <p class="mut" style="margin-top:6px">Tables à travailler :</p>
    <div class="puces" id="eTables"></div>
    <p class="mut" style="font-size:12px;margin:-4px 0 10px">Le trait sous chaque table montre ta maîtrise : <span class="stat-v">vert acquis</span>, <span class="stat-o">orange moyen</span>, <span style="color:#fca5a5">rouge à revoir</span>.</p>
    <div class="grille2">
      <button class="btn" onclick="E.mult('serie')">Série de 20</button>
      <button class="btn sec" onclick="E.mult('chrono')">Chrono 60 s</button>
      <button class="btn sec" onclick="E.mult('faibles')">Mes points faibles</button>
      <button class="btn sec" onclick="E.grille()">Grille de maîtrise</button>
    </div>
    <p class="mut" id="eMultInfo" style="margin-top:10px"></p>
  </div>
  <div class="carte carteEnt" style="--bc:${CONV}"><b>Conversions</b>
    <div id="eConv"></div>
    <p class="mut" style="margin-top:10px">Type d'exercice :</p>
    <div class="puces" id="eType"></div>
    <div class="grille2">
      <button class="btn" onclick="E.conv('serie')">Série de 20</button>
      <button class="btn sec" id="eErr" onclick="E.conv('erreurs')">Mes erreurs</button>
      <button class="btn sec" style="grid-column:span 2" onclick="E.tableaux()">Voir les tableaux</button>
    </div>
  </div>
</section>
<section id="entJeu" class="ecran">
  <div class="entete"><button class="petit" onclick="E.fin()">Fin</button><span id="xInfo" style="font-weight:800"></span><span id="xScore" class="petit">0</span></div>
  <div class="barre"><div id="xBar"></div></div>
  <p id="xConsigne" class="mut" style="text-align:center;font-size:16px"></p>
  <div id="xQ" class="xQ"></div>
  <div id="xOps" class="rang ops"><button class="op fois" data-op="×">×</button><button class="op div" data-op="÷">÷</button></div>
  <div id="xRep" class="xRep"></div>
  <div id="xMsg" class="xMsg"></div>
  <div id="xPave" class="pave"></div>
</section>
<section id="entGrille" class="ecran">
  <div class="entete"><h2>Grille de maîtrise</h2><button class="petit" onclick="E.ouvrir()">Retour</button></div>
  <p class="mut">Touche une case pour voir le calcul. Touche un nombre à gauche pour voir toute sa table. <span class="stat-b">En bleu : les tables que tu travailles.</span></p>
  <div class="legende"><span><i style="background:#22c55e"></i>Acquis</span><span><i style="background:#f59e0b"></i>Moyen</span><span><i style="background:#ef4444"></i>À revoir</span><span><i style="background:rgba(255,255,255,.15)"></i>Pas vu</span></div>
  <table class="gm" id="gTable"></table>
</section>
<section id="entTab" class="ecran">
  <div class="entete"><h2>Tableaux</h2><button class="petit" onclick="E.ouvrir()">Retour</button></div>
  <div id="tZone" style="display:flex;flex-direction:column;gap:12px"></div>
</section>`);

/* Carte sur l'accueil */
const carteAcc=document.createElement('div');
carteAcc.className='carte resume carteEnt';
carteAcc.style.setProperty('--bc',MULT);
carteAcc.innerHTML='<div style="flex:1"><b style="color:#60a5fa">Entraînement</b><div class="mut">Multiplications et conversions</div></div><span class="petit">Ouvrir</span>';
carteAcc.onclick=()=>ouvrir();
el('liste').before(carteAcc);

/* Pavé */
const pave=el('xPave');
['7','8','9','⌫','4','5','6',',','1','2','3','000','0','OK'].forEach(k=>{
  const b=document.createElement('button'); b.textContent=k; b.dataset.k=k;
  if(k==='0') b.className='zero';
  else if(k==='OK') b.className='valider';
  else if(k==='⌫') b.className='eff';
  else if(k===','||k==='000') b.className='sym';
  b.onclick=()=>touche(k); pave.appendChild(b);
});
const toucheEl=k=>[...pave.children].find(b=>b.dataset.k===k);
document.querySelectorAll('#xOps .op').forEach(b=>b.onclick=()=>setOp(b.dataset.op));

/* ---------- Accueil de l'entraînement ---------- */
function ouvrir(){ rendre(); montrer('ent'); }
function puce(txt,on,action,couleur,bordure){
  const b=document.createElement('button');
  b.className='puce'+(on?' on':'')+(bordure?' g':'');
  if(couleur) b.style.setProperty('--pc',couleur);
  b.textContent=txt; b.onclick=action; return b;
}
function maitriseTable(n){
  let v=0,vus=0;
  for(let b=2;b<=12;b++){ const c=couleur(st.faits[cle(n,b)]); if(c) vus++; if(c==='v') v++; }
  if(!vus) return '';
  const r=v/11;
  return r>=.8?VERT:r>=.4?ORANGE:ROUGE;
}
function rendre(){
  const t=el('eTables'); t.innerHTML='';
  t.appendChild(puce('Toutes',st.tables.length===TOUTES.length,()=>{ st.tables=TOUTES.slice(); garde(); rendre(); },MULT));
  TOUTES.forEach(n=>{
    const b=puce(String(n),st.tables.includes(n),()=>{
      if(st.tables.includes(n)){ if(st.tables.length>1) st.tables=st.tables.filter(x=>x!==n); }
      else st.tables.push(n);
      st.tables.sort((x,y)=>x-y); garde(); rendre();
    },MULT);
    const c=maitriseTable(n); if(c) b.style.boxShadow=`inset 0 -4px 0 ${c}`;
    t.appendChild(b);
  });
  let acq=0,vus=0;
  for(let a=2;a<=12;a++) for(let b=a;b<=12;b++){ const c=couleur(st.faits[cle(a,b)]); if(c) vus++; if(c==='v') acq++; }
  el('eMultInfo').innerHTML=`<span class="stat-v">Acquis : ${acq} / 66</span> · <span class="stat-b">Vus : ${vus} / 66</span> · <span class="stat-o">Record chrono : ${st.recordChrono}</span>`;
  const z=el('eConv'); z.innerHTML='';
  GROUPES.forEach(g=>{
    const h=document.createElement('div'); h.className='groupe'; h.style.color=g.c; h.textContent=g.nom; z.appendChild(h);
    const p=document.createElement('div'); p.className='puces';
    CATS.filter(c=>c.g===g.nom).forEach(c=>p.appendChild(puce(c.nom,st.cats.includes(c.id),()=>{
      st.cats=st.cats.includes(c.id)?st.cats.filter(x=>x!==c.id):st.cats.concat(c.id); garde(); rendre();
    },g.c,true)));
    z.appendChild(p);
  });
  const ty=el('eType'); ty.innerHTML='';
  [['facteur','Par quoi multiplier ?'],['calcul','Convertir une valeur'],['mixte','Les deux']].forEach(([v,l])=>ty.appendChild(puce(l,st.type===v,()=>{ st.type=v; garde(); rendre(); },CONV)));
  el('eErr').textContent=`Mes erreurs (${st.erreursConv.length})`;
}

/* ---------- Multiplications ---------- */
const cle=(a,b)=>Math.min(a,b)+'x'+Math.max(a,b);
function couleur(f){ if(!f||!f.n) return ''; if(f.n>=3&&f.s>=.85&&f.t<=3000) return 'v'; if(f.s>=.6) return 'o'; return 'r'; }
function multObjet(a,b){ return Math.random()<.5?{kind:'mult',a,b,res:a*b}:{kind:'mult',a:b,b:a,res:a*b}; }
function faitsChoisis(){ const L=[]; st.tables.forEach(a=>{ for(let b=2;b<=12;b++) L.push([a,b]); }); return L; }
function multAuHasard(prec){
  const L=faitsChoisis(); let o;
  do{ const [a,b]=hasard(L); o=multObjet(a,b); }while(prec&&prec.kind==='mult'&&L.length>1&&cle(o.a,o.b)===cle(prec.a,prec.b));
  return o;
}
function noteFait(c,bon,dt){
  const k=cle(c.a,c.b); const f=st.faits[k]||(st.faits[k]={n:0,s:0,t:0});
  f.n++; f.s=f.n===1?(bon?1:0):f.s*.7+(bon?.3:0); f.t=f.n===1?dt:f.t*.7+dt*.3; garde();
}
function multLancer(mode){
  if(mode==='chrono') return demarrer('mult','chrono',[]);
  let file=[];
  if(mode==='faibles'){
    const L=[];
    for(let a=2;a<=12;a++) for(let b=a;b<=12;b++){ const f=st.faits[cle(a,b)], c=couleur(f); if(c==='r'||c==='o') L.push({a,b,w:(1-f.s)*2+Math.min(f.t,10000)/5000}); }
    if(!L.length) return popup({titre:'Pas de point faible',texte:"Fais d'abord quelques séries. Les calculs ratés ou lents apparaîtront ici."});
    L.sort((x,y)=>y.w-x.w);
    const base=L.slice(0,10), total=Math.min(20,base.length*3);
    for(let i=0;i<total;i++){ const x=base[i%base.length]; file.push(multObjet(x.a,x.b)); }
    file=melange(file);
  } else {
    file=melange(faitsChoisis()).slice(0,20).map(([a,b])=>multObjet(a,b));
    while(file.length<20){ const [a,b]=hasard(faitsChoisis()); file.push(multObjet(a,b)); }
  }
  demarrer('mult',mode,file);
}
function grille(){
  const T=el('gTable');
  const sel=n=>st.tables.includes(n)?' class="sel"':'';
  let h='<tr><th>×</th>'+TOUTES.map(n=>`<th${sel(n)}>${n}</th>`).join('')+'</tr>';
  TOUTES.forEach(a=>{ h+=`<tr><th data-t="${a}"${sel(a)}>${a}</th>`+TOUTES.map(b=>`<td class="${couleur(st.faits[cle(a,b)])}" data-a="${a}" data-b="${b}"></td>`).join('')+'</tr>'; });
  T.innerHTML=h;
  T.onclick=ev=>{
    const td=ev.target.closest('td'), th=ev.target.closest('th[data-t]');
    if(td){
      const a=+td.dataset.a, b=+td.dataset.b, f=st.faits[cle(a,b)];
      popup({titre:`${a} × ${b} = ${a*b}`,texte:f&&f.n?`Réussite : ${Math.round(f.s*100)} %\nTemps moyen : ${(f.t/1000).toFixed(1).replace('.',',')} s\nVu ${f.n} fois`:'Pas encore travaillé.'});
    } else if(th){
      const a=+th.dataset.t;
      popup({titre:`Table de ${a}`,texte:TOUTES.map(b=>`${a} × ${b} = ${a*b}`).join('\n'),boutons:[
        {label:`M'entraîner sur la table de ${a}`,action:()=>{ st.tables=[a]; garde(); multLancer('serie'); }},
        {label:'Fermer',style:'sec'}]});
    }
  };
  montrer('entGrille');
}

/* ---------- Conversions ---------- */
const POOL=[1,2,3,4,5,6,7,8,9,10,12,15,20,25,50,75,100,150,250,500,0.5,1.5,2.5,0.25,0.75,1.2,4.5,3.6,7.2,18,36,72];
function convObjet(id,a,b,type,v){
  const C=cat(id); if(!C||!(a in C.u)||!(b in C.u)) return null;
  const r=propre(C.u[a]/C.u[b]);
  const o={kind:'conv',cat:id,a,b,type,r,k:r>=1?r:propre(1/r),op:r>=1?'×':'÷'};
  if(type==='calcul'){ o.v=v; o.res=propre(v*r); } else o.res=o.k;
  return o;
}
function convNouvelle(type){
  const cats=CATS.filter(c=>st.cats.includes(c.id)); if(!cats.length) return null;
  for(let i=0;i<300;i++){
    const C=hasard(cats), us=Object.keys(C.u), a=hasard(us), b=hasard(us);
    if(a===b) continue;
    const r=propre(C.u[a]/C.u[b]); if(r>1e9||r<1e-9) continue;
    if(type==='facteur') return convObjet(C.id,a,b,'facteur');
    for(const v of melange(POOL)){ const res=propre(v*r); if(nbDec(res)<=4&&res<1e10&&res>=1e-4) return convObjet(C.id,a,b,'calcul',v); }
  }
  return null;
}
function convLancer(mode){
  let file=[];
  if(mode==='erreurs'){
    file=st.erreursConv.map(e=>convObjet(e.c,e.a,e.b,e.t,e.v)).filter(Boolean);
    if(!file.length) return popup({titre:'Aucune erreur',texte:"Tu n'as pas d'erreur à revoir en conversions."});
    file=melange(file).slice(0,20);
  } else {
    if(!st.cats.length) return toast('Choisis au moins un thème');
    for(let i=0;i<20;i++){ const t=st.type==='mixte'?(Math.random()<.5?'facteur':'calcul'):st.type; const o=convNouvelle(t); if(o) file.push(o); }
  }
  if(!file.length) return toast('Rien à générer');
  demarrer('conv',mode,file);
}
function cleConv(c){ return `${c.cat}|${c.a}|${c.b}|${c.type}|${c.v===undefined?'':c.v}`; }
function noteConv(c,bon){
  const k=cleConv(c);
  st.erreursConv=st.erreursConv.filter(e=>e.key!==k);
  if(!bon){ st.erreursConv.push({key:k,c:c.cat,a:c.a,b:c.b,t:c.type,v:c.v}); if(st.erreursConv.length>40) st.erreursConv.shift(); }
  garde();
}
function regle(c){ return `${c.a} → ${c.b} : ${c.k===1?'× 1 (même valeur)':c.op+' '+fmt(c.k)}`; }
function pourquoi(c){ if(c.r>1) return `1 ${c.a} = ${fmt(c.r)} ${c.b}`; if(c.r<1) return `1 ${c.b} = ${fmt(c.k)} ${c.a}`; return `1 ${c.a} = 1 ${c.b}`; }
function correction(c){
  if(c.kind==='mult') return `${c.a} × ${c.b} = ${c.res}`;
  if(c.type==='facteur') return `${regle(c)}\ncar ${pourquoi(c)}`;
  return `${fmt(c.v)} ${c.a} = ${fmt(c.res)} ${c.b}\n${regle(c)}, car ${pourquoi(c)}`;
}
function tableaux(){
  const z=el('tZone'); z.innerHTML='';
  const regleC=document.createElement('div'); regleC.className='carte';
  regleC.innerHTML='<b>La règle</b><p class="mut" style="margin-top:6px">Vers une unité plus petite (vers la droite) : <span style="color:#4ade80;font-weight:800">on multiplie</span>.<br>Vers une unité plus grande (vers la gauche) : <span style="color:#fb923c;font-weight:800">on divise</span>.</p>';
  z.appendChild(regleC);
  const lg=document.createElement('div'); lg.className='carte';
  lg.innerHTML='<b>Les couleurs</b><div class="legendeF">'+
    FACTEURS.map(([,c,t])=>`<span class="pill" style="color:${c};background:${c}22">${t}</span>`).join('')+
    `<span class="pill" style="color:${AUTRE};background:${AUTRE}22">Autre (× 8, × 24, × 60...)</span></div>`+
    '<p class="mut" style="margin-top:8px">Unité avec un cadre blanc : l\'unité de base (m, g, L, o, s...).</p>'+
    '<p class="mut" style="margin-top:4px">Deux couleurs de cases dans un tableau : deux familles d\'unités différentes.</p>';
  z.appendChild(lg);
  GROUPES.forEach(g=>{
    const h=document.createElement('h2'); h.textContent=g.nom; h.style.color=g.c; z.appendChild(h);
    CATS.filter(c=>c.g===g.nom).forEach(c=>{
      let html=`<b style="color:${g.c}">${c.nom}</b>`;
      c.ch.forEach((ch,ci)=>{
        const fond=g.pal[ci%g.pal.length];
        html+='<div class="chaine">';
        ch.forEach((u,i)=>{
          html+=`<div class="u${c.u[u]===1?' base':''}" style="background:${fond}">${u}</div>`;
          if(i<ch.length-1){
            const f=propre(c.u[u]/c.u[ch[i+1]]), col=couleurFacteur(f);
            html+=`<div class="f" style="color:${col};background:${col}22">× ${fmt(f)}<br>→</div>`;
          }
        });
        html+='</div>';
      });
      html+='<div class="notes">'+c.notes.map(n=>`<p class="mut ${classeNote(n)}">${n}</p>`).join('')+'</div>';
      const d=document.createElement('div'); d.className='carte'; d.style.borderLeft=`4px solid ${g.c}`; d.innerHTML=html; z.appendChild(d);
    });
    if(g.nom==='Physique'){
      const d=document.createElement('div'); d.className='carte'; d.style.borderLeft=`4px solid ${g.c}`;
      d.innerHTML=`<b style="color:${g.c}">Températures</b><div class="notes"><p class="mut n-att">Attention : ce n'est pas une multiplication, on ajoute ou on enlève 273,15.</p><p class="mut">°C vers K : + 273,15. K vers °C : - 273,15.</p><p class="mut n-ex">Exemple : 20 °C = 293,15 K.</p></div>`;
      z.appendChild(d);
    }
  });
  montrer('entTab');
}

/* ---------- Moteur d'exercice ---------- */
let ex=null;
function demarrer(kind,mode,file){
  ex={kind,mode,file,fait:0,bons:0,premier:0,distinct:0,cur:null,saisie:'',op:null,attente:false,t0:0,restant:60000,dernier:performance.now(),timer:null};
  const m=kind==='mult';
  toucheEl(',').style.visibility=m?'hidden':'visible';
  toucheEl('000').style.visibility=m?'hidden':'visible';
  el('xBar').style.width='100%';
  if(mode==='chrono'){ el('xInfo').textContent='60 s'; ex.timer=setInterval(tic,100); }
  montrer('entJeu');
  suivante();
}
function tic(){
  if(!ex) return;
  const now=performance.now();
  if(!document.hidden) ex.restant-=now-ex.dernier;
  ex.dernier=now;
  el('xBar').style.width=Math.max(0,ex.restant/600)+'%';
  el('xInfo').textContent=Math.max(0,Math.ceil(ex.restant/1000))+' s';
  if(ex.restant<=0) terminer(false);
}
function suivante(){
  if(!ex) return;
  if(ex.mode==='chrono'){ if(ex.restant<=0) return terminer(false); ex.cur=multAuHasard(ex.cur); }
  else { if(!ex.file.length) return terminer(false); ex.cur=ex.file.shift(); }
  ex.saisie=''; ex.op=null; ex.attente=false; ex.t0=performance.now();
  const c=ex.cur, q=el('xQ'), cons=el('xConsigne');
  if(c.kind==='mult'){
    cons.textContent='Calcule';
    q.innerHTML=`${c.a} <span class="xop">×</span> ${c.b}`; q.style.fontSize='52px';
  } else {
    const C=cat(c.cat), g=grp(C.g);
    const etiquette=`<span style="color:${g.c};font-weight:800">${C.nom}</span> · `;
    if(c.type==='facteur'){
      cons.innerHTML=etiquette+'Pour convertir, je fais :';
      q.innerHTML=`<span class="us">${c.a}</span> → <span class="uc">${c.b}</span>`; q.style.fontSize='40px';
    } else {
      cons.innerHTML=etiquette+'Convertis';
      q.innerHTML=`${fmt(c.v)} <span class="us">${c.a}</span> = ? <span class="uc">${c.b}</span>`; q.style.fontSize='32px';
    }
  }
  el('xOps').style.display=(c.kind==='conv'&&c.type==='facteur')?'flex':'none';
  majOps(); majRep();
  el('xMsg').textContent=''; el('xMsg').className='xMsg';
  el('xRep').className='xRep';
  toucheEl('OK').textContent='OK';
  if(ex.mode!=='chrono'){
    const tot=ex.fait+1+ex.file.length;
    el('xInfo').textContent=`${ex.fait+1} / ${tot}`;
    el('xBar').style.width=(ex.fait/tot*100)+'%';
  }
  el('xScore').textContent=ex.bons;
}
function majRep(){
  const c=ex.cur, s=ex.saisie?groupe(ex.saisie):'?', r=el('xRep');
  if(c.kind==='conv'&&c.type==='facteur'){
    const o=ex.op?`<span style="color:${ex.op==='×'?'#4ade80':'#fb923c'}">${ex.op}</span>`:'?';
    r.innerHTML=`${o} ${s}`;
  } else if(c.kind==='conv') r.innerHTML=`${s} <span class="uc">${c.b}</span>`;
  else r.textContent=s;
}
function majOps(){ document.querySelectorAll('#xOps .op').forEach(b=>b.classList.toggle('on',!!ex&&ex.op===b.dataset.op)); }
function setOp(o){ if(!ex||ex.attente) return; ex.op=o; majOps(); majRep(); }
function msg(t,cls){ el('xMsg').textContent=t; el('xMsg').className='xMsg '+cls; }
function touche(k){
  if(!ex||!ex.cur) return;
  if(ex.attente){ if(k==='OK') suivante(); return; }
  if(k==='OK') return verifier();
  if(k==='⌫') ex.saisie=ex.saisie.slice(0,-1);
  else if(k===','){ if(ex.cur.kind==='mult'||ex.saisie.includes(',')) return; ex.saisie=(ex.saisie||'0')+','; }
  else {
    if(ex.saisie.replace(',','').length>=13) return;
    if(k==='000'&&(ex.saisie===''||ex.saisie==='0')) return;
    if(ex.saisie==='0') ex.saisie='';
    ex.saisie+=k;
  }
  majRep();
  if(ex.cur.kind==='mult'&&ex.saisie.length===String(ex.cur.res).length) verifier();
}
function verifier(){
  const c=ex.cur;
  if(!ex.saisie) return;
  const facteur=c.kind==='conv'&&c.type==='facteur';
  if(facteur&&c.k!==1&&!ex.op){ msg('Choisis × ou ÷','ko'); return; }
  const x=parseFloat(ex.saisie.replace(',','.'));
  let bon=Math.abs(x-c.res)<=1e-9*Math.max(1,Math.abs(c.res));
  if(facteur&&c.k!==1&&ex.op!==c.op) bon=false;
  const dt=Math.min(15000,performance.now()-ex.t0);
  ex.fait++;
  if(!c.vu){ ex.distinct++; if(bon) ex.premier++; }
  c.vu=true;
  if(bon) ex.bons++;
  if(c.kind==='mult') noteFait(c,bon,dt); else noteConv(c,bon);
  if(typeof noter==='function'){ const j=noter(bon); if(j&&j.q===data.objectif) toast('Objectif du jour atteint'); }
  el('xScore').textContent=ex.bons;
  el('xRep').className='xRep '+(bon?'ok':'ko');
  ex.attente=true;
  if(bon){
    msg(c.kind==='mult'?'Juste':'Juste. '+regle(c),'ok');
    const cur=c; setTimeout(()=>{ if(ex&&ex.cur===cur&&ex.attente) suivante(); },c.kind==='mult'?350:1100);
  } else {
    msg(correction(c),'ko');
    toucheEl('OK').textContent='Suivant';
    if(ex.mode!=='chrono'&&(c.fois||0)<2){ c.fois=(c.fois||0)+1; ex.file.splice(Math.min(3,ex.file.length),0,c); }
  }
}
function terminer(manuel){
  if(!ex) return;
  const e=ex; ex=null; clearInterval(e.timer);
  if(!e.fait){ ouvrir(); return; }
  const L=[];
  if(e.mode==='chrono'){
    const rec=!manuel&&e.bons>st.recordChrono;
    if(rec){ st.recordChrono=e.bons; garde(); }
    L.push(`${e.bons} calculs justes sur ${e.fait}.`, rec?'Nouveau record !':`Record : ${st.recordChrono}`);
  } else {
    L.push(`${e.bons} bonnes réponses sur ${e.fait}.`, `${e.premier} / ${e.distinct} justes du premier coup.`);
    if(manuel) L.push('Série arrêtée avant la fin.');
  }
  ouvrir();
  const b=[{label:'Recommencer',action:()=>e.kind==='mult'?multLancer(e.mode):convLancer(e.mode)}];
  if(e.kind==='mult') b.push({label:'Grille de maîtrise',style:'sec',action:grille});
  b.push({label:'Fermer',style:'sec'});
  popup({type:'ok',titre:e.mode==='chrono'?(manuel?'Chrono arrêté':'Temps écoulé'):'Série terminée',texte:L.join('\n'),boutons:b});
}

/* Clavier du PC (pour tester) */
document.addEventListener('keydown',ev=>{
  if(!ex||!el('entJeu').classList.contains('actif')) return;
  const k=ev.key;
  if(/^[0-9]$/.test(k)) touche(k);
  else if(k===','||k==='.') touche(',');
  else if(k==='Backspace') touche('⌫');
  else if(k==='Enter') touche('OK');
  else if(k==='*'||k==='x') setOp('×');
  else if(k==='/') setOp('÷');
  else return;
  ev.preventDefault();
});

window.E={mult:multLancer,conv:convLancer,grille,tableaux,ouvrir,fin:()=>terminer(true),retour:()=>{ rendreAccueil(); montrer('accueil'); }};
})();
