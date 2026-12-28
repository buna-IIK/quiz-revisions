/* Carnet de vocabulaire (app Quiz Révisions)
   Réunit les mots (MOT: / DEF: / NATURE: / EXEMPLE:) de tous les quiz importés et les mots ajoutés à la main.
   Recherche, fiche de chaque mot, et entraînement créé automatiquement :
   sens du mot (QCM), mot à retrouver (à taper), phrase à compléter (à taper).
   Données : quizrev_carnet (prises automatiquement par la Sauvegarde). */
(function(){
const el=id=>document.getElementById(id);
const CLE_C='quizrev_carnet';
const ROSE='#f472b6';
const MOTS_PAR_SERIE=10;
const STATUTS={nouveau:['Nouveau','#94a3b8'],cours:['En cours','#fbbf24'],acquis:['Acquis','#4ade80']};

/* ---------- Données ---------- */
function defaut(){ return {perso:[],suivi:{},tri:'travail'}; }
let st=defaut();
try{ const s=JSON.parse(localStorage.getItem(CLE_C)); if(s) st=Object.assign(defaut(),s); }catch(e){}
function garde(){ try{ localStorage.setItem(CLE_C,JSON.stringify(st)); }catch(e){} }

function melange(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const cleMot=m=>String(m||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function statut(w){ const s=st.suivi[cleMot(w.mot)]; if(!s||!s.n) return 'nouveau'; return s.serie>=3?'acquis':'cours'; }
function tousLesMots(){
  const map=new Map();
  data.quizzes.forEach(qz=>(qz.mots||[]).forEach(w=>map.set(cleMot(w.mot),{...w,source:qz.titre,perso:false})));
  st.perso.forEach(w=>{ const k=cleMot(w.mot); if(!map.has(k)) map.set(k,{...w,source:'Ajouté à la main',perso:true}); });
  return [...map.values()];
}

/* ---------- Style ---------- */
const css=document.createElement('style');
css.textContent=`
.cRech{font-size:17px;font-weight:600;text-align:left;padding:12px 14px}
.cHaut{display:flex;align-items:center;justify-content:space-between;gap:8px}
.cMot{font-size:19px;font-weight:800;color:${ROSE}}
.cDef{font-size:15px;line-height:1.4;font-weight:500}
.cForm{display:flex;flex-direction:column;gap:8px}
.cForm .champ{font-size:16px;font-weight:600;text-align:left;padding:10px 12px}`;
document.head.appendChild(css);

/* ---------- Carte sur l'accueil ---------- */
const carte=document.createElement('div');
carte.className='carte resume';
carte.innerHTML=`<div style="flex:1"><b style="color:${ROSE}">Carnet de vocabulaire</b><div class="mut"></div></div><span class="petit">Ouvrir</span>`;
carte.onclick=ouvrir;
const titreEnt=document.querySelector('#accueil .titreEnt');
const ancre=titreEnt?titreEnt.closest('.carte'):null;
if(ancre) ancre.before(carte); else el('liste').before(carte);
function majCarte(){
  const L=tousLesMots(), a=L.filter(w=>statut(w)==='acquis').length;
  carte.querySelector('.mut').textContent=L.length?`${L.length} mot(s) · ${a} acquis`:'Les mots de tes quiz du jour arriveront ici.';
}

/* ---------- Écran Carnet ---------- */
el('popup').insertAdjacentHTML('beforebegin',`
<section id="carnet" class="ecran">
  <div class="entete"><h2>Carnet</h2><button class="petit" id="cRetour">Retour</button></div>
  <input id="cRech" class="champ cRech" type="search" placeholder="Chercher un mot ou une définition" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
  <div class="puces" id="cTri" style="margin:0"></div>
  <div class="grille2"><button class="btn" id="cEntr">S'entraîner</button><button class="btn sec" id="cAjout">Ajouter un mot</button></div>
  <p class="mut" id="cInfo"></p>
  <div id="cListe" style="display:flex;flex-direction:column;gap:10px"></div>
</section>`);
el('cRetour').onclick=()=>{ rendreAccueil(); montrer('accueil'); };
el('cEntr').onclick=entrainer;
el('cAjout').onclick=()=>ajouter();
el('cRech').addEventListener('input',rendre);

function ouvrir(){ rendre(); montrer('carnet'); }
function rendre(){
  const L=tousLesMots();
  const n={nouveau:0,cours:0,acquis:0}; L.forEach(w=>n[statut(w)]++);
  el('cInfo').textContent=L.length
    ?`${L.length} mot(s) · ${n.acquis} acquis · ${n.cours} en cours · ${n.nouveau} nouveau(x)`
    :'Ton carnet est vide. Les mots des quiz du jour arrivent ici tout seuls. Tu peux aussi en ajouter à la main.';
  const tri=el('cTri'); tri.innerHTML='';
  [['travail','À travailler'],['az','A à Z']].forEach(([v,lib])=>{
    const b=document.createElement('button'); b.className='puce'+(st.tri===v?' on':''); b.style.setProperty('--pc',ROSE); b.textContent=lib;
    b.onclick=()=>{ st.tri=v; garde(); rendre(); }; tri.appendChild(b);
  });
  const f=cleMot(el('cRech').value);
  const ordre={cours:0,nouveau:1,acquis:2};
  const V=L.filter(w=>!f||cleMot(w.mot).includes(f)||cleMot(w.def).includes(f))
    .sort(st.tri==='az'?(a,b)=>a.mot.localeCompare(b.mot,'fr'):(a,b)=>ordre[statut(a)]-ordre[statut(b)]||a.mot.localeCompare(b.mot,'fr'));
  const z=el('cListe'); z.innerHTML='';
  if(L.length&&!V.length){ z.innerHTML='<div class="carte vide mut">Aucun mot trouvé.</div>'; return; }
  V.forEach(w=>{
    const b=document.createElement('button'); b.className='carte quiz';
    const haut=document.createElement('div'); haut.className='cHaut';
    const mot=document.createElement('span'); mot.className='cMot'; mot.textContent=w.mot;
    const [lib,c]=STATUTS[statut(w)];
    const p=document.createElement('span'); p.className='pmat'; p.textContent=lib; p.style.color=c; p.style.background=c+'22';
    haut.append(mot,p); b.appendChild(haut);
    if(w.nature){ const nat=document.createElement('span'); nat.className='mut'; nat.textContent=w.nature; b.appendChild(nat); }
    const def=document.createElement('span'); def.className='cDef'; def.textContent=w.def; b.appendChild(def);
    b.onclick=()=>fiche(w);
    z.appendChild(b);
  });
}

/* ---------- Fiche, ajout, suppression ---------- */
function fiche(w){
  const s=st.suivi[cleMot(w.mot)];
  const parties=[];
  if(w.nature) parties.push(w.nature);
  parties.push(w.def);
  if(w.exemple) parties.push('Exemple : '+w.exemple);
  parties.push(`Source : ${w.source}\n`+(s&&s.n?`Entraînement : ${s.ok} / ${s.n} réussis`:'Pas encore travaillé.'));
  const b=[];
  if(w.perso) b.push({label:'Supprimer ce mot',style:'rouge',action:()=>supprimer(w)});
  b.push({label:'Fermer',style:'sec'});
  popup({titre:w.mot,texte:parties.join('\n\n'),boutons:b});
}
function supprimer(w){
  popup({type:'ko',titre:'Supprimer ce mot ?',texte:w.mot,boutons:[
    {label:'Oui, supprimer',style:'rouge',action:()=>{
      const k=cleMot(w.mot);
      st.perso=st.perso.filter(x=>cleMot(x.mot)!==k); delete st.suivi[k];
      garde(); rendre(); majCarte(); toast('Mot supprimé');
    }},
    {label:'Annuler',style:'sec'}]});
}
function ajouter(v={}){
  const f=document.createElement('div'); f.className='cForm';
  const champ=(texte,val,corriger)=>{
    const i=document.createElement('input'); i.className='champ'; i.placeholder=texte; i.value=val||'';
    i.setAttribute('autocomplete','off');
    if(!corriger){ i.setAttribute('autocapitalize','off'); i.setAttribute('autocorrect','off'); i.spellcheck=false; }
    f.appendChild(i); return i;
  };
  const iMot=champ('Mot (obligatoire)',v.mot,false);
  const iNat=champ('Nature (ex. adjectif, nom masculin)',v.nature,true);
  const iDef=champ('Définition simple (obligatoire)',v.def,true);
  const iEx=champ("Phrase d'exemple avec le mot",v.exemple,true);
  popup({titre:'Ajouter un mot',noeud:f,boutons:[
    {label:'Ajouter',action:()=>{
      const w={mot:iMot.value.trim(),nature:iNat.value.trim(),def:iDef.value.trim(),exemple:iEx.value.trim(),date:jour()};
      if(!w.mot||!w.def){ toast('Le mot et la définition sont obligatoires'); ajouter(w); return; }
      if(tousLesMots().some(x=>cleMot(x.mot)===cleMot(w.mot))){ toast('Ce mot est déjà dans le carnet'); ajouter(w); return; }
      st.perso.push(w); garde(); rendre(); majCarte(); toast('Mot ajouté');
    }},
    {label:'Annuler',style:'sec'}]});
}

/* ---------- Entraînement automatique ---------- */
function phraseATrous(w){
  if(!w.exemple) return null;
  const e=w.mot.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const re=new RegExp(`(^|[^\\p{L}])${e}(?=$|[^\\p{L}])`,'iu');
  if(!re.test(w.exemple)) return null;
  return w.exemple.replace(re,(tout,avant)=>avant+'_____');
}
function entrainer(){
  const L=tousLesMots();
  if(!L.length){ popup({titre:'Carnet vide',texte:'Ajoute des mots ou importe un quiz du jour : ses mots arrivent ici tout seuls.'}); return; }
  const prio={cours:0,nouveau:1,acquis:2};
  const choisis=melange(L).sort((a,b)=>prio[statut(a)]-prio[statut(b)]).slice(0,MOTS_PAR_SERIE);
  const qs=[];
  choisis.forEach(w=>{
    const expl=`${w.mot}${w.nature?' ('+w.nature+')':''} : ${w.def}`+(w.exemple?`\nExemple : ${w.exemple}`:'');
    const base={image:'',svg:'',expl,avant:[],mot:cleMot(w.mot)};
    const autres=melange(L.filter(x=>x!==w&&x.def!==w.def)).slice(0,3);
    if(autres.length>=3){
      const choix=melange([w.def,...autres.map(x=>x.def)]);
      qs.push({...base,q:`Que veut dire « ${w.mot} » ?`,rep:choix,bonne:choix.indexOf(w.def),temps:25});
    }
    const parDef={...base,q:`Quel mot veut dire : ${w.def}`,saisie:true,reponses:[w.mot],rep:[],temps:30};
    const t=phraseATrous(w);
    if(t){
      const parTrou={...base,q:`Complète : ${t}`,saisie:true,reponses:[w.mot],rep:[],temps:30};
      if(autres.length>=3) qs.push(Math.random()<.5?parTrou:parDef); else qs.push(parTrou,parDef);
    } else qs.push(parDef);
  });
  lancer({id:'__carnet',titre:'Carnet de vocabulaire',questions:qs,fin:[],relancer:entrainer},'libre');
}

/* ---------- Branchements ---------- */
document.addEventListener('quiz:reponseLibre',e=>{
  const d=e.detail; if(!d||!d.mot) return;
  const s=st.suivi[d.mot]||(st.suivi[d.mot]={n:0,ok:0,serie:0});
  s.n++; if(d.bon){ s.ok++; s.serie++; } else s.serie=0;
  garde();
});
document.addEventListener('quiz:rendu',majCarte);
majCarte();
})();
