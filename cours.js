/* Cours : lire de vrais cours, partie par partie, rangés dans le classeur.
   Format : le même que le site de révisions (MATIERE:, CHAPITRE:, ## parties, EXERCICES:).
   En plus pour l'app : SCHEMA: nom (schéma de la bibliothèque, ex. osi)
   ou SCHEMA: <svg ...>...</svg> (schéma dessiné, sur une seule ligne).
   Les QCM et SAISIE deviennent le quiz « Chapitre - Exercices », dans le même chapitre.
   Les QUESTION et CARTE sont gardées pour le futur mode Cartes.
   Données : quizrev_cours (prises automatiquement par la Sauvegarde). */
(function(){
if(typeof ajouterAuClasseur!=='function'||typeof ajouterImporteur!=='function'){ console.warn('cours.js : index.html trop ancien'); return; }
const CLE_C='quizrev_cours';
const el=id=>document.getElementById(id);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'").toLowerCase().trim();

/* ---------- Données ---------- */
let st={v:1,cours:[]};
try{ const s=JSON.parse(localStorage.getItem(CLE_C)); if(s&&Array.isArray(s.cours)) st=Object.assign(st,s); }catch(e){}
function garde(){ try{ localStorage.setItem(CLE_C,JSON.stringify(st)); }catch(e){ toast('Stockage plein'); } }
const titreCours=c=>c.chapitre||c.matiere||'Cours';
const estLue=(c,i)=>c.lues.includes(norm(c.parties[i].titre));
const nbLues=c=>c.parties.filter((p,i)=>estLue(c,i)).length;
function aLire(c){ const i=c.parties.findIndex((p,k)=>!estLue(c,k)); return i<0?0:i; }
function marquer(c,i){ const k=norm(c.parties[i].titre); if(!c.lues.includes(k)){ c.lues.push(k); garde(); } }
const quizDe=c=>data.quizzes.find(x=>x.coursId===c.id);

/* ---------- Lecture du format ---------- */
const RE_CLE=/^(MATI[EÈ]RE|CHAPITRE|EXERCICES|NOTION|QCM|SAISIE|QUESTION|CARTE|R[EÉ]PONSE|EXPLICATION|TERMINAL|SCH[EÉ]MA):\s*(.*)$/;
function lireBlocs(texte){
  const res={blocs:[],erreurs:[],ignores:0};
  let b=null, partie=null, mode='texte', exo=null, notion='', saute=false;
  function finExo(){
    if(!exo) return;
    const n=exo.ligne, rep=exo.reponse.trim();
    if(exo.type==='qcm'){
      const k='ABCD'.indexOf(rep.toUpperCase().charAt(0));
      if(exo.choix.length<2) res.erreurs.push(`Ligne ${n} : QCM avec moins de 2 choix.`);
      else if(k<0||k>=exo.choix.length) res.erreurs.push(`Ligne ${n} : REPONSE du QCM manquante ou fausse.`);
      else b.questions.push({q:exo.q,rep:exo.choix,bonne:k,temps:20,image:'',svg:'',expl:exo.expl,avant:[],saisie:false,reponses:[]});
    } else if(exo.type==='saisie'){
      const R=rep.split('|').map(s=>s.trim()).filter(Boolean);
      if(!R.length) res.erreurs.push(`Ligne ${n} : REPONSE de la SAISIE manquante.`);
      else b.questions.push({q:exo.q,rep:[],bonne:-1,temps:30,image:'',svg:'',expl:exo.expl,avant:[],saisie:true,reponses:R});
    } else if(!rep) res.erreurs.push(`Ligne ${n} : REPONSE manquante.`);
    else b.cartes.push({type:exo.type,recto:exo.q,verso:rep,notion});
    exo=null;
  }
  texte.replace(/\r/g,'').split('\n').forEach((brutL,i)=>{
    const l=brutL.trim(), n=i+1;
    if(!l) return;
    const m=l.match(RE_CLE);
    const cle=m?m[1].normalize('NFD').replace(/[\u0300-\u036f]/g,''):'', val=m?m[2].trim():'';
    if(cle==='MATIERE'){ finExo(); b={matiere:val,chapitre:'',parties:[],questions:[],cartes:[]}; res.blocs.push(b); partie=null; mode='texte'; notion=''; saute=false; return; }
    if(!b){ res.erreurs.push(`Ligne ${n} : MATIERE: manquant avant.`); return; }
    if(cle==='CHAPITRE'){ b.chapitre=val; return; }
    if(l.startsWith('##')){ finExo(); mode='texte'; saute=false; partie={titre:l.replace(/^#+\s*/,'')||'Partie',lignes:[]}; b.parties.push(partie); return; }
    if(cle==='EXERCICES'){ finExo(); mode='exo'; partie=null; return; }
    if(mode==='texte'){
      if(!partie){ res.erreurs.push(`Ligne ${n} : texte avant le premier titre ##.`); return; }
      partie.lignes.push(l); return;
    }
    if(cle==='TERMINAL'){ finExo(); saute=true; res.ignores++; return; }
    if(cle==='NOTION'){ finExo(); saute=false; notion=val; return; }
    if(cle==='QCM'||cle==='SAISIE'||cle==='QUESTION'||cle==='CARTE'){ finExo(); saute=false; exo={type:cle.toLowerCase(),q:val,choix:[],reponse:'',expl:'',ligne:n}; return; }
    if(saute) return;
    if(!exo){ res.erreurs.push(`Ligne ${n} : pas comprise.`); return; }
    const ch=l.match(/^([A-D])\)\s*(.*)$/);
    if(ch&&exo.type==='qcm'){
      if('ABCD'.indexOf(ch[1])!==exo.choix.length) res.erreurs.push(`Ligne ${n} : choix dans l'ordre A), B), C), D).`);
      else exo.choix.push(ch[2]);
      return;
    }
    if(cle==='REPONSE'){ exo.reponse=val; return; }
    if(cle==='EXPLICATION'){ exo.expl=val; return; }
    if(!m&&exo.reponse&&(exo.type==='question'||exo.type==='carte')){ exo.reponse+='\n'+l; return; }
    res.erreurs.push(`Ligne ${n} : pas comprise.`);
  });
  finExo();
  return res;
}

/* ---------- Import ---------- */
function ranger(b){
  let c=st.cours.find(x=>norm(x.matiere)===norm(b.matiere)&&norm(x.chapitre)===norm(b.chapitre));
  if(!c){ c={id:nouvelId(),matiere:b.matiere,chapitre:b.chapitre,parties:[],cartes:[],lues:[]}; st.cours.push(c); }
  b.parties.forEach(p=>{ const i=c.parties.findIndex(x=>norm(x.titre)===norm(p.titre)); if(i>=0) c.parties[i]=p; else c.parties.push(p); });
  b.cartes.forEach(k=>{ const i=c.cartes.findIndex(x=>x.recto===k.recto); if(i>=0) c.cartes[i]=k; else c.cartes.push(k); });
  return c;
}
function quizExercices(c,qs){
  let qz=quizDe(c);
  if(!qz){
    const titre=`${titreCours(c)} - Exercices`;
    qz=data.quizzes.find(x=>x.titre.toLowerCase()===titre.toLowerCase());
    if(!qz){ qz={id:nouvelId(),titre,matiere:c.matiere,chapitre:c.chapitre,questions:[],fin:[],mots:[]}; data.quizzes.push(qz); }
    qz.coursId=c.id;
  }
  qs.forEach(q=>{ const i=qz.questions.findIndex(x=>x.q===q.q); if(i>=0) qz.questions[i]=q; else qz.questions.push(q); });
  return qz;
}
function importerCours(texte){
  const r=lireBlocs(texte), L=[];
  let ok=0;
  r.blocs.forEach(b=>{
    if(!b.parties.length&&!b.questions.length&&!b.cartes.length){ r.erreurs.push(`« ${b.chapitre||b.matiere} » : aucune partie ni exercice.`); return; }
    if(!b.chapitre) r.erreurs.push(`« ${b.matiere} » : CHAPITRE: manquant, rangé dans « Sans chapitre ».`);
    ok++;
    const c=ranger(b), d=[`${b.parties.length} partie(s)`];
    if(b.questions.length){ const qz=quizExercices(c,b.questions); d.push(`${b.questions.length} exercice(s) dans « ${qz.titre} »`); }
    if(b.cartes.length) d.push(`${b.cartes.length} carte(s) gardée(s) pour le mode Cartes`);
    L.push(`${c.matiere||'Sans matière'} > ${c.chapitre||'Sans chapitre'} : ${d.join(', ')}.`);
  });
  garde(); sauver();
  if(r.ignores) L.push(`${r.ignores} TP terminal ignoré(s) : ils marchent seulement sur le site.`);
  if(r.erreurs.length) L.push(`\nProblèmes (${r.erreurs.length}) :\n- `+r.erreurs.join('\n- '));
  return {ok:ok>0,probleme:r.erreurs.length>0,texte:L.join('\n')||'Rien trouvé.'};
}

/* ---------- Mise en forme d'une partie (mêmes règles que le site) ---------- */
const ENCADRES=[['Attention','#f87171'],['Sécurité','#f87171'],["Piège d'examen",'#fb923c'],['Exemple','#4ade80'],
  ['Astuce','#facc15'],['Bonne pratique','#2dd4bf'],['Résumé','#60a5fa'],['À retenir','#60a5fa']];
const enLigne=t=>formater(t).replace(/`([^`]+)`/g,'<span class="fc">$1</span>');
function encadre(l){
  const n=norm(l);
  for(const e of ENCADRES){ const k=norm(e[0]); if(n.startsWith(k)&&/^\s*:/.test(n.slice(k.length))) return e; }
  return null;
}
function srcSchema(v){
  v=v.trim();
  if(/^<svg[\s>]/i.test(v)) return svgData(v);
  const f=SVG_LIB[norm(v).replace(/^svg:/,'')];
  return svgData(f?f():svgTexte('Schéma inconnu : '+v));
}
function rendreTexte(lignes){
  const z=el('coTexte'); z.innerHTML='';
  let liste=null, type='';
  lignes.forEach((l,i)=>{
    let m;
    if((m=l.match(/^SCH[EÉ]MA:\s*(.*)$/))){
      liste=null;
      const box=document.createElement('div'); box.className='schema'; z.appendChild(box);
      mettreImage(box,srcSchema(m[1])); return;
    }
    const puce=l.match(/^[-•]\s+(.*)$/), num=l.match(/^\d+[.)]\s+(.*)$/);
    if(puce||num){
      const t=num?'ol':'ul';
      if(!liste||type!==t){ liste=document.createElement(t); liste.className='coListe'; z.appendChild(liste); type=t; }
      const li=document.createElement('li'); li.innerHTML=enLigne((num||puce)[1]); liste.appendChild(li); return;
    }
    liste=null;
    const e=encadre(l);
    if(e){
      const d=document.createElement('div'); d.className='encadre'; d.style.background=e[1]+'1f';
      d.innerHTML=`<span class="lab" style="color:${e[1]}">${esc(e[0])} :</span> ${enLigne(l.slice(l.indexOf(':')+1).trim())}`;
      z.appendChild(d); return;
    }
    const p=document.createElement('p');
    if(i===0) p.classList.add('idee');
    if(/:\s*$/.test(l)){ p.classList.add('annonce'); p.innerHTML=enLigne(l); }
    else if((m=l.match(/^([^:{}`]{2,40}?)\s:\s(.+)$/))) p.innerHTML=`<span class="terme">${enLigne(m[1])}</span> : ${enLigne(m[2])}`;
    else p.innerHTML=enLigne(l);
    z.appendChild(p);
  });
  if(!lignes.length) z.innerHTML='<p class="mut">Partie vide.</p>';
}

/* ---------- Styles et écran ---------- */
const css=document.createElement('style');
css.textContent=`
#coTitre{font-size:25px;line-height:1.25}
.coTexte p{font-size:18px;line-height:1.5;margin-bottom:12px}
.coTexte>:last-child{margin-bottom:0}
.coTexte .idee{font-size:19px;font-weight:700;color:#fff}
.coTexte .annonce{font-weight:700;margin-bottom:6px}
.coTexte .terme{font-weight:800;color:#fff}
.coListe{margin:0 0 12px;padding-left:24px;font-size:18px;line-height:1.5}
.coListe li{margin-bottom:6px}
.encadre{border-radius:14px;padding:12px 14px;margin-bottom:12px;font-size:17px;line-height:1.5}
.schema{display:flex;justify-content:center;background:#fff;border-radius:16px;padding:10px;margin-bottom:12px}
.schema img{max-width:100%;max-height:60vh;height:auto}
.coBar{height:100%;width:0;background:linear-gradient(90deg,#22c55e,#3b82f6);transition:width .3s}
.somItem{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;font-size:16px}
.somItem .etat{font-size:13px;font-weight:800;flex:none}`;
document.head.appendChild(css);

el('popup').insertAdjacentHTML('beforebegin',`
<section id="cours" class="ecran">
  <div class="entete"><button class="petit" id="coRetour">Retour</button><span id="coInfo" style="font-weight:800"></span><button class="petit" id="coSom">Sommaire</button></div>
  <div class="barre"><div id="coBar" class="coBar"></div></div>
  <div><span class="pmat" id="coMat"></span></div>
  <h2 id="coTitre"></h2>
  <div class="carte coTexte" id="coTexte"></div>
  <div class="rang" style="margin-top:auto">
    <button class="btn sec" id="coPrec">Précédente</button>
    <button class="btn" id="coSuite" style="flex:2"></button>
  </div>
</section>`);

/* ---------- Lecteur ---------- */
let ouvert=null, page=0;
function ouvrir(c,i){
  if(!c.parties.length){ popup({titre:'Pas de partie',texte:"Ce cours n'a que des exercices."}); return; }
  ouvert=c; page=Math.max(0,Math.min(i,c.parties.length-1)); afficher(); montrer('cours');
}
function afficher(){
  const c=ouvert, p=c.parties[page], tot=c.parties.length, col=couleurMatiere(c.matiere);
  el('coInfo').textContent=`Partie ${page+1} / ${tot}`;
  el('coBar').style.width=(nbLues(c)/tot*100)+'%';
  const mat=el('coMat'); mat.textContent=[c.matiere,c.chapitre].filter(Boolean).join(' · '); mat.style.color=col; mat.style.background=col+'22';
  el('coTitre').innerHTML=formater(p.titre); el('coTitre').style.color=col;
  rendreTexte(p.lignes);
  el('coPrec').style.visibility=page>0?'visible':'hidden';
  el('coSuite').textContent=page<tot-1?"J'ai lu, partie suivante":"J'ai lu, terminer";
  scrollTo(0,0);
}
function terminer(c){
  ouvert=null; retourClasseur();
  const qz=quizDe(c), tot=c.parties.length, lu=nbLues(c), B=[];
  if(qz) B.push({label:`Faire les exercices (${qz.questions.length})`,action:()=>lancer(qz,'jeu')});
  B.push({label:'Plus tard',style:'sec'});
  popup({type:'ok',titre:'Cours terminé',texte:lu<tot
    ?`Tu as lu ${lu} partie(s) sur ${tot}. Les autres sont dans le Sommaire.`
    :'Tu as lu toutes les parties.'+(qz?' Teste-toi maintenant avec les exercices.':''),boutons:B});
}
el('coSuite').onclick=()=>{ const c=ouvert; marquer(c,page); if(page<c.parties.length-1){ page++; afficher(); } else terminer(c); };
el('coPrec').onclick=()=>{ if(page>0){ page--; afficher(); } };
el('coRetour').onclick=()=>{ ouvert=null; retourClasseur(); };
el('coSom').onclick=()=>sommaire(ouvert);

function sommaire(c){
  const box=document.createElement('div'); box.style.cssText='display:flex;flex-direction:column;gap:8px';
  c.parties.forEach((p,i)=>{
    const lu=estLue(c,i), b=document.createElement('button'); b.className='btn sec somItem';
    const t=document.createElement('span'); t.textContent=`${i+1}. ${brut(p.titre)}`;
    const e=document.createElement('span'); e.className='etat'; e.textContent=lu?'Lue':'À lire'; e.style.color=lu?'#4ade80':'#9aa3b5';
    b.append(t,e); b.onclick=()=>{ fermerPopup(); ouvrir(c,i); };
    box.appendChild(b);
  });
  const B=[];
  if(nbLues(c)) B.push({label:'Tout remettre « à lire »',style:'sec',action:()=>{ c.lues=[]; garde(); if(ouvert===c) afficher(); else rendreAccueil(); }});
  B.push({label:'Fermer',style:'sec'});
  popup({titre:titreCours(c),texte:`${nbLues(c)} / ${c.parties.length} parties lues`,noeud:box,boutons:B});
}

/* ---------- Dans le classeur ---------- */
function carteCours(c){
  const col=couleurMatiere(c.matiere), tot=c.parties.length, lu=nbLues(c);
  const b=document.createElement('button'); b.className='carte quiz';
  const tag=document.createElement('span'); tag.className='pmat'; tag.textContent='Cours'; tag.style.color=col; tag.style.background=col+'22';
  const t=document.createElement('b'); t.textContent=titreCours(c);
  const m=document.createElement('span'); m.className='mut';
  m.textContent=!tot?'Exercices seulement':lu===0?`${tot} partie(s) · pas encore lu`:lu<tot?`${lu} / ${tot} parties lues · suite : ${brut(c.parties[aLire(c)].titre)}`:`${tot} parties · tout lu`;
  const pr=document.createElement('div'); pr.className='prog'; const pi=document.createElement('div'); pi.style.width=(tot?lu/tot*100:0)+'%'; pr.appendChild(pi);
  b.append(tag,t,m,pr); b.onclick=()=>menuCours(c);
  return b;
}
function menuCours(c){
  const tot=c.parties.length, lu=nbLues(c), qz=quizDe(c), B=[];
  if(tot){
    B.push({label:lu===0?'Commencer':lu<tot?`Reprendre : partie ${aLire(c)+1}`:'Relire depuis le début',action:()=>ouvrir(c,lu<tot?aLire(c):0)});
    B.push({label:'Sommaire',style:'sec',action:()=>sommaire(c)});
  }
  if(qz) B.push({label:`Exercices (${qz.questions.length} questions)`,style:'sec',action:()=>lancer(qz,'jeu')});
  B.push({label:'Supprimer le cours',style:'rouge',action:()=>popup({type:'ko',titre:'Supprimer ce cours ?',
    texte:`${titreCours(c)}\nLe quiz d'exercices reste dans le classeur.`,boutons:[
    {label:'Oui, supprimer',style:'rouge',action:()=>{ st.cours=st.cours.filter(x=>x!==c); garde(); retourClasseur(); toast('Cours supprimé'); }},
    {label:'Annuler',style:'sec'}]})});
  B.push({label:'Annuler',style:'sec'});
  const info=[c.matiere,`${tot} partie(s)`,`${lu} lue(s)`].filter(Boolean).join(' · ');
  popup({titre:titreCours(c),texte:info+(c.cartes.length?`\n${c.cartes.length} carte(s) gardée(s) pour le futur mode Cartes`:''),boutons:B});
}

/* ---------- Branchements ---------- */
ajouterAuClasseur(()=>st.cours.map(c=>({type:'cours',matiere:c.matiere,chapitre:c.chapitre,ordre:1,carte:()=>carteCours(c)})));
ajouterImporteur({reconnait:l=>/^MATI[EÈ]RE:/.test(l),importer:importerCours});
rendreAccueil();
})();
