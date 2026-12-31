/* Clavier de l'iPhone : l'écran ne part plus en haut quand on tape,
   et tout revient à sa place quand le clavier se ferme (bug iOS 26). */
(function(){
const vv=window.visualViewport;
const R=document.documentElement;
const CHAMP=/^(INPUT|TEXTAREA|SELECT)$/;
let posAvant=0, ecranAvant=null, minuteur=null, minuteur2=null;

/* ---------- Styles pendant que le clavier est ouvert ---------- */
const css=document.createElement('style');
css.textContent=`
html.clavier body{min-height:0}
html.clavier .ecran.actif{min-height:calc(var(--hv,100dvh) - env(safe-area-inset-top) - 40px - env(safe-area-inset-bottom))}
html.clavier #zone{min-height:110px}
html.clavier #popup{bottom:auto;height:var(--hv,100%)}
html.clavier .popupBox{max-height:calc(var(--hv,100dvh) - 24px)}
html.recale body{min-height:calc(100dvh + 2px)}
:where(input,textarea,select){font-size:16px}`;
document.head.appendChild(css);

/* ---------- Outils ---------- */
function champActif(){
  const a=document.activeElement;
  return a&&CHAMP.test(a.tagName)&&!a.disabled&&!a.readOnly?a:null;
}
const ecranActif=()=>document.querySelector('.ecran.actif');
function hauteur(){ R.style.setProperty('--hv',Math.round(vv?vv.height:innerHeight)+'px'); }
/* Petit mouvement de 1 pixel : débloque l'écran resté décalé */
function remettre(y){
  R.classList.add('recale');
  scrollTo(0,y+1); scrollTo(0,y);
  requestAnimationFrame(()=>R.classList.remove('recale'));
}

/* ---------- Clavier ouvert : l'écran reste en place si la case est visible ---------- */
function caler(){
  const a=champActif(); if(!a) return;
  hauteur(); R.classList.add('clavier');
  requestAnimationFrame(()=>{
    if(champActif()!==a||!vv) return;
    const r=a.getBoundingClientRect();
    const bas=a.closest('#popup')?r.bottom:r.bottom+scrollY;
    if(bas<=vv.height-8&&(scrollY||vv.offsetTop)) scrollTo(0,0);
  });
}

/* ---------- Clavier fermé : tout revient à sa place ---------- */
function relacher(){
  clearTimeout(minuteur); clearTimeout(minuteur2);
  minuteur=setTimeout(()=>{
    if(champActif()) return; /* on passe juste d'une case à une autre */
    R.classList.remove('clavier'); hauteur();
    const y=ecranActif()===ecranAvant?posAvant:0;
    remettre(y);
    minuteur2=setTimeout(()=>{
      if(champActif()) return;
      if((vv&&vv.offsetTop>0)||scrollY!==y) remettre(y);
    },400);
  },120);
}

/* ---------- Branchements ---------- */
document.addEventListener('focusin',e=>{
  if(!CHAMP.test(e.target.tagName)) return;
  clearTimeout(minuteur); clearTimeout(minuteur2);
  if(!R.classList.contains('clavier')){ posAvant=scrollY; ecranAvant=ecranActif(); }
  caler(); setTimeout(caler,150); setTimeout(caler,400);
});
document.addEventListener('focusout',relacher);
if(vv) vv.addEventListener('resize',()=>{
  hauteur();
  if(champActif()) caler();
  else if(R.classList.contains('clavier')) relacher();
});
/* Retour dans l'app : si l'écran est resté décalé, on le remet */
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||champActif()) return;
  R.classList.remove('clavier'); hauteur();
  if(vv&&vv.offsetTop>0) remettre(scrollY);
});
hauteur();
})();
