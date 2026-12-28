/* Révision du jour : répétition espacée (boîtes de Leitner, même principe qu'Anki)
   Réussie : la question revient dans 1, 3, 7, 30 puis 60 jours.
   Ratée : elle revient le lendemain et repart du début.
   Réussie AVANT sa date : elle ne monte pas (seule la révision au bon moment compte). */
(function(){
const CLE_R='quizrev_rev';
const PALIERS=[1,3,7,30,60];
const MAX_BOITE=PALIERS.length;
const PAR_SERIE=20;
const NIVEAUX=[['À revoir','#f87171'],['En apprentissage','#fbbf24'],['Solides','#60a5fa'],['Maîtrisées','#4ade80']];

/* ---------- Données ---------- */
let st={v:1,cartes:{},migre:false};
try{ const s=JSON.parse(localStorage.getItem(CLE_R)); if(s&&s.cartes) st=Object.assign(st,s); }catch(e){}
function garde(){ try{ localStorage.setItem(CLE_R,JSON.stringify(st)); }catch(e){} }

const auj=()=>jour();
function dansJours(n){ const d=new Date(); d.setDate(d.getDate()+n); return jour(d); }
const cleCarte=(id,texte)=>id+'::'+texte;
const niveau=b=>b===0?0:b<=2?1:b===3?2:3;

/* ---------- Après chaque réponse ---------- */
function noterReponse(id,texte,bon){
  const k=cleCarte(id,texte), c=st.cartes[k];
  if(!bon) st.cartes[k]={qz:id,q:texte,b:0,d:dansJours(1),n:(c?c.n:0)+1};
  else if(!c) st.cartes[k]={qz:id,q:texte,b:1,d:dansJours(PALIERS[0]),n:1};
  else if(c.d<=auj()){ c.b=Math.min(c.b+1,MAX_BOITE); c.d=dansJours(PALIERS[c.b-1]); c.n++; }
  else c.n++;
  garde();
}

/* ---------- Questions existantes ---------- */
function indexQuestions(){
  const m=new Map();
  data.quizzes.forEach(qz=>qz.questions.forEach(q=>m.set(cleCarte(qz.id,q.q),{qz,q})));
  return m;
}
function nettoyer(ix){
  let change=false;
  Object.keys(st.cartes).forEach(k=>{ if(!ix.has(k)){ delete st.cartes[k]; change=true; } });
  if(change) garde();
}
function aRevoir(){
  const ix=indexQuestions(); nettoyer(ix);
  const a=auj();
  return Object.entries(st.cartes)
    .filter(([,c])=>c.d<=a)
    .sort((x,y)=>x[1].d.localeCompare(y[1].d)||x[1].b-y[1].b)
    .map(([k])=>ix.get(k)).filter(Boolean);
}
function compter(){
  const a=auj(), dem=dansJours(1), sem=dansJours(7);
  const r={dues:0,demain:0,semaine:0,niv:[0,0,0,0],total:0};
  Object.values(st.cartes).forEach(c=>{
    r.total++;
    if(c.d<=a) r.dues++;
    else { if(c.d===dem) r.demain++; if(c.d<=sem) r.semaine++; }
    r.niv[niveau(c.b)]++;
  });
  return r;
}

/* ---------- Reprise de l'historique (une seule fois) ---------- */
function migrer(){
  if(st.migre) return;
  data.quizzes.forEach(qz=>{
    const s=data.stats[qz.id]; if(!s||!s.parties) return;
    qz.questions.forEach((q,i)=>{
      const k=cleCarte(qz.id,q.q); if(st.cartes[k]) return;
      st.cartes[k]=(s.erreurs||[]).includes(q.q)
        ?{qz:qz.id,q:q.q,b:0,d:auj(),n:1}
        :{qz:qz.id,q:q.q,b:1,d:dansJours(1+i%3),n:1};
    });
  });
  st.migre=true; garde();
}

/* ---------- Lancer une série ---------- */
function reviser(){
  const L=aRevoir();
  if(!L.length){ infos(); return; }
  const questions=L.slice(0,PAR_SERIE).map(({qz,q})=>({...q,src:qz.id,avant:[]}));
  lancer({id:'__revision',titre:'Révision du jour',questions,fin:[]},'revision');
}
function infos(){
  const r=compter();
  popup({titre:'Ta mémoire',texte:NIVEAUX.map((n,i)=>`${n[0]} : ${r.niv[i]}`).join('\n')+
    `\n\nÀ revoir demain : ${r.demain}\nDans les 7 jours : ${r.semaine}\n\nRéussie, une question revient dans 1, 3, 7, 30 puis 60 jours. Ratée, elle revient le lendemain.`});
}

/* ---------- Carte sur l'accueil ---------- */
const carte=document.createElement('div');
carte.className='carte resume';
carte.innerHTML='<div style="flex:1"><b style="color:#4ade80">Révision du jour</b><div class="mut"></div></div><span class="petit"></span>';
carte.onclick=reviser;
const ancre=document.querySelector('#accueil .bandeauSauv')||document.querySelector('#accueil .resume');
if(ancre) ancre.after(carte);
function majCarte(){
  const dues=aRevoir().length, r=compter();
  const txt=carte.querySelector('.mut'), btn=carte.querySelector('.petit');
  if(dues){
    txt.textContent=dues>PAR_SERIE?`${dues} questions à revoir (séries de ${PAR_SERIE})`:`${dues} question(s) à revoir`;
    btn.textContent='Réviser';
  } else {
    txt.textContent=r.total?`Rien à revoir aujourd'hui. Demain : ${r.demain}.`:'Joue un quiz : tes questions arriveront ici.';
    btn.textContent='Détails';
  }
}

/* ---------- Carte dans le Suivi ---------- */
const carteSuivi=document.createElement('div');
carteSuivi.className='carte';
const titreParQuiz=document.querySelector('#suivi > h2');
if(titreParQuiz) titreParQuiz.before(carteSuivi);
function majSuivi(){
  aRevoir(); const r=compter();
  carteSuivi.innerHTML='<b>Mémoire (révision espacée)</b><div class="chiffres" style="margin-top:10px">'+
    NIVEAUX.map((n,i)=>`<div><b style="display:block;font-size:26px;font-weight:900;color:${n[1]}">${r.niv[i]}</b><span class="mut">${n[0]}</span></div>`).join('')+
    `</div><p class="mut" style="margin-top:10px">À revoir aujourd'hui : ${r.dues} · demain : ${r.demain} · dans 7 jours : ${r.semaine}</p>`;
}

/* ---------- Branchements ---------- */
document.addEventListener('quiz:reponse',e=>{ const d=e.detail; noterReponse(d.quiz,d.question,d.bon); });
document.addEventListener('quiz:rendu',majCarte);
document.addEventListener('quiz:suivi',majSuivi);
document.addEventListener('quiz:finRevision',()=>{
  const n=aRevoir().length; if(!n) return;
  popup({titre:`Encore ${n} à revoir`,texte:"Tu peux faire la série suivante maintenant ou plus tard aujourd'hui.",boutons:[
    {label:'Série suivante',action:reviser},{label:'Plus tard',style:'sec'}]});
});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) majCarte(); });

migrer(); majCarte();
window.reviser=reviser;
})();
