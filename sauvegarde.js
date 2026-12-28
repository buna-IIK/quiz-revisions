/* Sauvegarde complète de l'app Quiz Révisions
   Prend TOUT ce que l'app garde sur le téléphone : quiz, suivi, séries, entraînement.
   Toutes les données dont le nom commence par "quizrev" sont prises :
   les prochains modules seront donc sauvegardés sans rien changer ici. */
(function(){
const PREFIXE='quizrev';
const META='quizrev_meta';          // date de la dernière sauvegarde (jamais restaurée)
const SECURITE='quizrev_securite';  // copie faite juste avant une restauration
const MESSAGE='quizrev_message';    // message à montrer après le rechargement
const TYPE='QUIZREV-SAUVEGARDE';
const FORMAT=1;
const RAPPEL_JOURS=7;
const GARDE_SECURITE_JOURS=30;

/* ---------- Outils ---------- */
function lireJSON(texte){ try{ return JSON.parse(texte); }catch(e){ return null; } }
function meta(){ return lireJSON(localStorage.getItem(META))||{}; }
function setMeta(m){ try{ localStorage.setItem(META,JSON.stringify(m)); }catch(e){} }
function clesApp(){
  const L=[];
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(k&&k.startsWith(PREFIXE)&&k!==META&&k!==SECURITE) L.push(k);
  }
  return L.sort();
}
function photo(){ const o={}; clesApp().forEach(k=>{ o[k]=localStorage.getItem(k); }); return o; }
function ecrire(cles){
  clesApp().forEach(k=>localStorage.removeItem(k));
  Object.entries(cles).forEach(([k,v])=>localStorage.setItem(k,v));
}
function dateFr(iso){
  const d=new Date(iso); if(isNaN(d)) return 'date inconnue';
  return d.toLocaleDateString('fr-FR')+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
}
function joursDepuis(iso){ const d=new Date(iso); return isNaN(d)?Infinity:Math.floor((Date.now()-d.getTime())/864e5); }
function depuisTexte(iso){
  if(!iso) return 'jamais';
  const n=joursDepuis(iso);
  return n<=0?"aujourd'hui":n===1?'hier':`il y a ${n} jours`;
}
function resume(cles){
  const d=lireJSON(cles.quizrev_v1)||{}, e=lireJSON(cles.quizrev_ent)||{};
  let rep=0; Object.values(d.journal||{}).forEach(j=>{ rep+=j.q||0; });
  return `${(d.quizzes||[]).length} quiz · ${rep} réponses dans le suivi · ${Object.keys(e.faits||{}).length} calculs dans la grille`;
}
function nomFichier(){
  const d=new Date(), z=n=>String(n).padStart(2,'0');
  return `quiz-sauvegarde-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.txt`;
}

/* ---------- Faire une sauvegarde ---------- */
function fabriquer(){
  if(typeof sauver==='function') sauver();
  return JSON.stringify({type:TYPE,format:FORMAT,date:new Date().toISOString(),cles:photo()});
}
function marquer(){ const m=meta(); m.derniere=new Date().toISOString(); setMeta(m); majBandeau(); }
function partager(){
  const txt=fabriquer();
  let fichier=null;
  try{ fichier=new File([txt],nomFichier(),{type:'text/plain'}); }catch(e){}
  if(fichier&&navigator.canShare&&navigator.canShare({files:[fichier]})){
    navigator.share({files:[fichier]})
      .then(()=>{ marquer(); toast('Sauvegarde envoyée'); })
      .catch(err=>{ if(!err||err.name!=='AbortError') afficherTexte(txt); });
  } else copier(txt);
}
function copier(txt){
  txt=txt||fabriquer();
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(
      ()=>{ marquer(); popup({type:'ok',titre:'Sauvegarde copiée',texte:'Colle-la maintenant dans Notes ou OneDrive, dans une note avec la date du jour.'}); },
      ()=>afficherTexte(txt));
  } else afficherTexte(txt);
}
function afficherTexte(txt){
  const ta=document.createElement('textarea'); ta.value=txt; ta.readOnly=true; ta.style.minHeight='30vh';
  popup({titre:'Copie à la main',texte:'Appui long dans le cadre, Tout sélectionner, puis Copier.',noeud:ta,boutons:[
    {label:"C'est copié",action:marquer},
    {label:'Fermer',style:'sec'}]});
}

/* ---------- Restaurer ---------- */
function lire(txt){
  const s=String(txt||'').trim();
  const pasBon={erreur:"Ce texte n'est pas une sauvegarde de l'app Quiz. Vérifie que tu as tout copié, du premier { au dernier }."};
  const a=s.indexOf('{'), b=s.lastIndexOf('}');
  if(a<0||b<a) return pasBon;
  const brut=s.slice(a,b+1);
  const o=lireJSON(brut)||lireJSON(brut.replace(/[\u201C\u201D]/g,'"'));
  if(!o||o.type!==TYPE) return pasBon;
  if(o.format>FORMAT) return {erreur:"Cette sauvegarde vient d'une version plus récente de l'app. Mets d'abord l'app à jour."};
  if(!o.cles||typeof o.cles!=='object') return {erreur:'Sauvegarde incomplète.'};
  for(const [k,v] of Object.entries(o.cles)){
    if(!k.startsWith(PREFIXE)||k===META||k===SECURITE||typeof v!=='string') return {erreur:`Sauvegarde abîmée (donnée « ${k} »).`};
  }
  const d=lireJSON(o.cles.quizrev_v1);
  if(!d||!Array.isArray(d.quizzes)) return {erreur:'Sauvegarde abîmée : les quiz sont illisibles.'};
  return {obj:o};
}
function choisirFichier(ta){
  const inp=document.createElement('input');
  inp.type='file'; inp.accept='.txt,.json,text/plain,application/json';
  inp.onchange=()=>{
    const f=inp.files&&inp.files[0]; if(!f) return;
    f.text().then(t=>{ ta.value=t; toast('Fichier chargé'); },()=>toast('Lecture impossible'));
  };
  inp.click();
}
function ecranRestaurer(){
  const box=document.createElement('div'); box.style.cssText='display:flex;flex-direction:column;gap:10px';
  const rang=document.createElement('div'); rang.className='rang';
  const ta=document.createElement('textarea'); ta.placeholder='Colle ici ta sauvegarde, ou choisis le fichier.'; ta.style.minHeight='22vh'; ta.spellcheck=false;
  const bC=document.createElement('button'); bC.className='petit'; bC.textContent='Coller';
  bC.onclick=()=>{
    if(!navigator.clipboard||!navigator.clipboard.readText){ toast('Colle à la main (appui long)'); return; }
    navigator.clipboard.readText().then(t=>{ ta.value=t; },()=>toast('Colle à la main (appui long)'));
  };
  const bF=document.createElement('button'); bF.className='petit'; bF.textContent='Choisir un fichier';
  bF.onclick=()=>choisirFichier(ta);
  rang.append(bC,bF); box.append(rang,ta);
  popup({titre:'Restaurer',texte:'Tout ce qui est sur le téléphone sera remplacé par la sauvegarde.',noeud:box,boutons:[
    {label:'Vérifier et restaurer',action:()=>restaurer(ta.value)},
    {label:'Annuler',style:'sec'}]});
}
function restaurer(txt){
  const r=lire(txt);
  if(r.erreur){ popup({type:'ko',titre:'Restauration impossible',texte:r.erreur}); return; }
  const o=r.obj;
  popup({type:'ko',titre:'Tout remplacer ?',
    texte:`Sauvegarde du ${dateFr(o.date)} :\n${resume(o.cles)}\n\nSur ce téléphone aujourd'hui :\n${resume(photo())}\n\nUne copie de tes données actuelles est gardée ${GARDE_SECURITE_JOURS} jours : tu pourras annuler.`,
    boutons:[
      {label:'Oui, restaurer',style:'rouge',action:()=>appliquer(o.cles)},
      {label:'Annuler',style:'sec'}]});
}
function appliquer(cles){
  const avant=photo();
  try{ localStorage.setItem(SECURITE,JSON.stringify({date:new Date().toISOString(),cles:avant})); }
  catch(e){ popup({type:'ko',titre:'Stockage plein',texte:"Impossible de garder une copie de sécurité. Rien n'a été changé."}); return; }
  try{ ecrire(cles); }
  catch(e){
    try{ ecrire(avant); }catch(e2){}
    popup({type:'ko',titre:'Restauration ratée',texte:"Le stockage est plein. Tes données d'avant sont remises."}); return;
  }
  sessionStorage.setItem(MESSAGE,'restaure');
  location.reload();
}
function annulerRestauration(){
  const s=lireJSON(localStorage.getItem(SECURITE)); if(!s||!s.cles) return;
  popup({type:'ko',titre:'Annuler la restauration ?',texte:`Tu retrouves tes données d'avant la restauration du ${dateFr(s.date)} :\n${resume(s.cles)}`,boutons:[
    {label:'Oui, revenir en arrière',style:'rouge',action:()=>{
      try{ ecrire(s.cles); localStorage.removeItem(SECURITE); }
      catch(e){ popup({type:'ko',titre:'Impossible',texte:'Le stockage est plein.'}); return; }
      sessionStorage.setItem(MESSAGE,'annule'); location.reload();
    }},
    {label:'Non',style:'sec'}]});
}

/* ---------- Menu Sauvegarde ---------- */
function ouvrirSauvegarde(){
  const m=meta(), s=lireJSON(localStorage.getItem(SECURITE));
  const b=[
    {label:'Partager le fichier',action:partager},
    {label:'Copier le texte',style:'sec',action:()=>copier()},
    {label:'Restaurer une sauvegarde',style:'sec',action:ecranRestaurer}];
  if(typeof exporter==='function') b.push({label:'Copier mes quiz seulement',style:'sec',action:()=>exporter()});
  if(s&&s.cles) b.push({label:'Annuler la dernière restauration',style:'rouge',action:annulerRestauration});
  b.push({label:'Fermer',style:'sec'});
  popup({titre:'Sauvegarde complète',
    texte:`Dernière sauvegarde : ${depuisTexte(m.derniere)}\nSur ce téléphone : ${resume(photo())}\n\nGarde le fichier dans Fichiers, OneDrive ou Notes. Une sauvegarde par semaine suffit.`,
    boutons:b});
}

/* ---------- Bandeau de rappel sur l'accueil ---------- */
const css=document.createElement('style');
css.textContent='.bandeauSauv{border-color:rgba(245,158,11,.6);background:rgba(245,158,11,.12)}.bandeauSauv b{color:#fbbf24}';
document.head.appendChild(css);
const bandeau=document.createElement('div');
bandeau.className='carte resume bandeauSauv';
bandeau.style.display='none';
bandeau.innerHTML='<div style="flex:1"><b>Pense à sauvegarder</b><div class="mut"></div></div><span class="petit">Sauver</span>';
bandeau.onclick=ouvrirSauvegarde;
const carteSuivi=document.querySelector('#accueil .resume');
if(carteSuivi) carteSuivi.after(bandeau);
function majBandeau(){
  let actif=false;
  try{ actif=Object.keys(data.journal||{}).length>0; }catch(e){}
  const m=meta(), n=m.derniere?joursDepuis(m.derniere):Infinity;
  const voir=actif&&n>=RAPPEL_JOURS;
  bandeau.style.display=voir?'flex':'none';
  if(voir) bandeau.querySelector('.mut').textContent=m.derniere?`Dernière sauvegarde il y a ${n} jours.`:"Tu n'as encore jamais sauvegardé tes progrès.";
}

/* ---------- Démarrage ---------- */
const sec=lireJSON(localStorage.getItem(SECURITE));
if(sec&&joursDepuis(sec.date)>GARDE_SECURITE_JOURS) localStorage.removeItem(SECURITE);
const msg=sessionStorage.getItem(MESSAGE);
if(msg){
  sessionStorage.removeItem(MESSAGE);
  setTimeout(()=>popup({type:'ok',
    titre:msg==='restaure'?'Sauvegarde restaurée':'Retour en arrière fait',
    texte:msg==='restaure'?"Tes quiz, ton suivi et ton entraînement sont revenus.\nMauvais fichier ? Sauvegarde, puis Annuler la dernière restauration.":"Tes données d'avant la restauration sont revenues."}),900);
}
majBandeau();
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) majBandeau(); });

window.ouvrirSauvegarde=ouvrirSauvegarde;
})();
