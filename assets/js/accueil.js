/* Accueil du site : une même pièce, seule à l'arrivée, puis cinq états, un par offre (bridée, dessinée, comptée, repérée, démontée).
   Aucune offre n'est choisie d'office : le visiteur choisit, ou l'adresse le fait (/#outillage, #plans, #tableau, #fai, #qualite).
   Three.js est chargé à part ; sans WebGL, une image fixe prend la place de la pièce. */
{
const can=document.getElementById('piece'),ouv=can.parentNode,rep=document.querySelector('.rep'),FOND=0x1D3BEA;
const mots={outillage:['Je dessine le montage qui tient votre pièce.','400 à 2 000 €'],plans:['Vos plans, prêts pour l’atelier.','60 €/h'],tableau:['Vos chiffres d’atelier sur un seul écran.','Dès 1 250 €'],fai:['Chaque cote repérée, le dossier rempli.','Dès 300 €'],qualite:['On démonte le problème et on trouve la cause.','250 € la demi-journée']};
const sujet={outillage:'outillage',plans:'plans',tableau:'powerbi',fai:'fai',qualite:'qualite'};
const bts=[...document.querySelectorAll('.cinq button')],mot=document.getElementById('mot');
let va=()=>{},courant='';
function demarre(T){
let rd;try{rd=new T.WebGLRenderer({canvas:can,antialias:true,alpha:true})}catch(e){ouv.classList.add('sans3d')}
if(!rd)return;
rd.setPixelRatio(Math.min(devicePixelRatio,2));rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.1;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(22,1,10,6000);
const st=new T.Scene();st.background=new T.Color(.34,.36,.44);
[[-260,300,-260,420,8,420,3],[60,340,120,300,8,120,4.4],[-300,-60,300,460,8,380,1],[-160,20,380,260,120,8,2.6],[330,-60,-220,320,8,360,.6],[380,80,-60,8,200,320,2],[-60,190,360,360,26,8,6]].forEach(([x,y,z,a,b,c,i])=>{const m=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshBasicMaterial({color:new T.Color(i,i,i)}));m.position.set(x,y,z);st.add(m)});
sc.environment=new T.PMREMGenerator(rd).fromScene(st,.02).texture;
const so=new T.DirectionalLight(0xffffff,2);so.position.set(-180,420,200);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.radius=6;Object.assign(so.shadow.camera,{left:-300,right:300,top:300,bottom:-300,near:50,far:1000});sc.add(so);
const met=(c,r,m=.8)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,envMapIntensity:1.7});
const gris=met(0xf2f3f5,.34),clair=met(0xffffff,.2,.9),sombre=met(0x3b4252,.4,.7),rouge=new T.MeshStandardMaterial({color:0xff3b2f,metalness:.15,roughness:.35}),roul=gris.clone(),blanc=new T.MeshStandardMaterial({color:0xf4f6ff,roughness:.55});
const sol=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({opacity:.28,color:0x04104a}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;sc.add(sol);
const pt=new T.Group();sc.add(pt);const parts={};
const aj=(n,g,m,p)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;(p||(parts[n]??=(()=>{const q=new T.Group();pt.add(q);return q})())).add(o);return o};
const rond=(s,r,x=0,y=0)=>{const p=new T.Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p)};
const ext=(s,h,b=1.2)=>{const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:48});g.rotateX(-Math.PI/2);g.translate(0,b,0);return g};
const tour=p=>{const g=new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),80).toNonIndexed();const P=g.attributes.position;g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),l=Math.hypot(x,z)||1,nr=Math.hypot(N.getX(i),N.getZ(i)),s=Math.sign(N.getX(i)*x+N.getZ(i)*z);N.setXYZ(i,s*nr*x/l,N.getY(i),s*nr*z/l)}return g};
/* embase */
{const s=new T.Shape(),A=62,R=16;s.moveTo(-A+R,-A);s.lineTo(A-R,-A);s.absarc(A-R,-A+R,R,-Math.PI/2,0);s.lineTo(A,A-R);s.absarc(A-R,A-R,R,0,Math.PI/2);s.lineTo(-A+R,A);s.absarc(-A+R,A-R,R,Math.PI/2,Math.PI);s.lineTo(-A,-A+R);s.absarc(-A+R,-A+R,R,Math.PI,Math.PI*1.5);rond(s,20);[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(q=>rond(s,6.5,q[0]*46,q[1]*46));aj('emb',ext(s,14),gris);
aj('emb',tour([[31,14],[46,14],[46,46],[44.5,47.5],[32.5,47.5],[31,46],[31,14]]),gris)}
/* roulement */
aj('rou',tour([[24.5,0],[30.8,0],[30.8,18],[24.5,18],[25.8,9],[24.5,0]]),roul);aj('rou',tour([[14.2,0],[20,0],[18.8,9],[20,18],[14.2,18],[14.2,0]]),roul);
for(let i=0;i<10;i++){const a=i*Math.PI/5,o=aj('rou',new T.SphereGeometry(3.4,24,16),clair);o.position.set(22.3*Math.cos(a),9,22.3*Math.sin(a))}
/* arbre */
aj('arb',tour([[0,0],[13,0],[14,1],[14,42],[19,42],[19,50],[14,50],[14,104],[12.5,106],[0,106]]),clair);aj('arb',new T.BoxGeometry(6,30,6),sombre).position.set(0,84,12.6);
/* couvercle et vis */
{const s=new T.Shape();s.absarc(0,0,45,0,Math.PI*2);rond(s,20.5);for(let i=0;i<6;i++)rond(s,3.4,38*Math.cos(i*Math.PI/3),38*Math.sin(i*Math.PI/3));aj('couv',ext(s,8,.9),gris)}
{const h=new T.Shape();h.absarc(0,0,5.4,0,Math.PI*2);const x=new T.Path();for(let k=0;k<6;k++)x[k?'lineTo':'moveTo'](2.8*Math.cos(-k*Math.PI/3),2.8*Math.sin(-k*Math.PI/3));h.holes.push(x);const tete=ext(h,6,.5);for(let i=0;i<6;i++){const a=i*Math.PI/3,x=38*Math.cos(a),z=38*Math.sin(a);aj('vis',tete,sombre).position.set(x,0,z);aj('vis',new T.CylinderGeometry(2.9,2.9,20,20),sombre).position.set(x,-9,z)}}
const base={emb:0,rou:22,arb:0,couv:48,vis:56},ecart={emb:-104,rou:-32,arb:52,couv:20,vis:62};ecart.arb=132;
/* montage : plaque et deux brides */
const mon=new T.Group(),pla=new T.Group();sc.add(mon);mon.add(pla);const mm=(g,m,x,y,z,p=mon)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
mm(new T.BoxGeometry(270,16,170),sombre,0,-9,0,pla);[-1,1].forEach(i=>[-1,1].forEach(k=>mm(new T.CylinderGeometry(7,7,3,30),clair,i*120,0,k*70,pla)));
const brides=[-1,1].map(i=>{const g=new T.Group();g.position.set(i*100,0,0);mon.add(g);mm(new T.BoxGeometry(30,14,40),sombre,0,6,0,g);const b=new T.Group();b.position.y=15;g.add(b);mm(new T.BoxGeometry(74,9,24),rouge,-i*15,4.5,0,b);mm(new T.CylinderGeometry(8,8,13,6),clair,0,15,0,b);return b});
/* piles : les pièces comptées */
const pil=new T.Group();sc.add(pil);const nb=[8,9,8,10,4],piles=[];{const s=new T.Shape();s.absarc(0,0,24,0,Math.PI*2);rond(s,11);const g=ext(s,12,1.2);nb.forEach((n,i)=>{for(let k=0;k<n;k++){const o=mm(g,i===4?rouge:gris,-128+i*64,k*12.6,0,pil);o.userData={k,i,y:k*12.6};piles.push(o)}})}
/* version trait : faces couleur du fond, arêtes blanches */
const plein=new T.MeshBasicMaterial({color:FOND,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,toneMapped:false}),trait=new T.LineBasicMaterial({color:0xffffff,toneMapped:false}),aretes=[];
pt.traverse(o=>{if(o.isMesh){o.userData.m=o.material;const l=new T.LineSegments(new T.EdgesGeometry(o.geometry,28),trait);l.visible=false;o.userData.l=l;aretes.push([o,l])}});aretes.forEach(([o,l])=>o.add(l));
const E={neutre:{e:0,rz:0,az:.62,el:.5,y:44,z:.82},outillage:{e:0,rz:0,az:.62,el:.5,y:34,z:1},plans:{e:0,rz:0,az:0,el:1.5707,y:30,z:.78},tableau:{e:0,rz:0,az:.42,el:.36,y:56,z:1.12},fai:{e:0,rz:0,az:.7,el:.62,y:44,z:.8},qualite:{e:1,rz:-1.02,az:.42,el:.2,y:60,z:1.42}};
let ici='neutre',cur={...E.qualite},k=0,az=0,el=0,W=0,H=0,tel=false,sf=1;
const V=(x,y,z,p)=>{const v=new T.Vector3(x,y,z);(p||pt).localToWorld(v);v.project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
const F=n=>n.toFixed(1);
function reperes(){let s='';const a=Math.max(0,Math.min(1,(k-.7)/.3));if(a>0){
  if(ici==='plans'&&!az&&!el){const p=V(-62,14,62),q=V(62,14,62),y=p[1]+38;s+=`<path d="M${F(p[0])} ${F(p[1]+8)}V${F(y+8)}M${F(q[0])} ${F(q[1]+8)}V${F(y+8)}M${F(p[0])} ${F(y)}H${F(q[0])}M${F(p[0]+10)} ${F(y-5)}L${F(p[0])} ${F(y)}l10 5M${F(q[0]-10)} ${F(y-5)}L${F(q[0])} ${F(y)}l-10 5"/><text class="q" x="${F((p[0]+q[0])/2)}" y="${F(y+6)}">124</text>`;
    const c=V(45*Math.cos(-.9),56,45*Math.sin(-.9)),d=[c[0]+(tel?26:54),c[1]-(tel?52:58)];s+=`<path d="M${F(c[0])} ${F(c[1])}L${F(d[0])} ${F(d[1])}h${tel?34:62}"/><text class="q" x="${F(d[0]+(tel?22:32))}" y="${F(d[1]-9)}">Ø 90</text>`}
  if(ici==='fai')[[62,8,0,1,.5],[46,14,46,.55,1],[-27,60,27,-1.15,.55],[-20,64,-33,-1,-.6],[0,106,0,.6,-.7]].forEach((f,i)=>{const p=V(f[0],f[1],f[2]),L=tel?42*sf:84,q=[p[0]+f[3]*L,p[1]+f[4]*L];s+=`<line x1="${F(p[0])}" y1="${F(p[1])}" x2="${F(q[0])}" y2="${F(q[1])}"/><circle cx="${F(p[0])}" cy="${F(p[1])}" r="4"/><circle cx="${F(q[0])}" cy="${F(q[1])}" r="${tel?17*Math.max(.75,sf):17}"/><text class="n" x="${F(q[0])}" y="${F(q[1]+6)}" style="font-size:${sf<.85?14:17}px">${i+1}</text>`});
  if(ici==='tableau'){const p=V(-158,82,26,pil),q=V(158,82,26,pil);s+=`<line x1="${F(p[0])}" y1="${F(p[1])}" x2="${F(q[0])}" y2="${F(q[1])}" stroke-dasharray="7 6"/><text class="q" x="${F(q[0]-34)}" y="${F(q[1]-12)}">Objectif</text>`}
  if(ici==='qualite'){const p=V(0,base.rou+ecart.rou+9,-31),q=[p[0]+(tel?6:20),p[1]-(tel?62:92)];s+=`<line x1="${F(p[0])}" y1="${F(p[1])}" x2="${F(q[0])}" y2="${F(q[1])}"/><circle cx="${F(p[0])}" cy="${F(p[1])}" r="4"/><text class="q" x="${F(q[0])}" y="${F(q[1]-10)}">La cause</text>`}}
  rep.style.opacity=a;rep.innerHTML=s}
function rend(){
  const w=can.clientWidth,h=can.clientHeight;if(w!==W||h!==H){W=w;H=h;tel=w<=820;rd.setSize(w,h,false);rep.setAttribute('viewBox',`0 0 ${w} ${h}`)}
  for(const n in parts)parts[n].position.y=base[n]+ecart[n]*cur.e;
  pt.rotation.z=cur.rz;pt.position.set(-cur.e*(tel?8:30),cur.e*62,0);sol.position.y=(ici==='outillage'?-17:-.5)-100*cur.e;
  let tr=0,ec=1;sf=1;if(tel){const o=ouv.getBoundingClientRect().top,a=document.querySelector('.tx').getBoundingClientRect().bottom-o,b=document.querySelector('.ch').getBoundingClientRect().top-o;tr=h/2-(a+b)/2+(ici==='fai'?6:ici==='plans'?12:0);sf=Math.min(1,Math.max(.6,(b-a)/240));ec=h/780*240/Math.min(Math.max(120,b-a),w>600?520:300)}
  const D=(tel?1840*ec*cur.z*({neutre:1.2,outillage:1.2,fai:1.2,plans:1.24,tableau:1.05}[ici]||.95):960*cur.z*Math.max(1,1.45/(w/h))),a=cur.az+az,b=Math.min(1.5707,Math.max(.08,cur.el+el));
  cam.up.set(0,b>1.5?0:1,b>1.5?-1:0);cam.position.set(Math.sin(a)*Math.cos(b)*D,cur.y+Math.sin(b)*D,Math.cos(a)*Math.cos(b)*D);cam.lookAt(0,cur.y,0);cam.aspect=w/h;
  cam.setViewOffset(w,h,tel?0:-w*.2,tel?tr:h*.03,w,h);cam.updateProjectionMatrix();sc.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  rd.render(sc,cam);reperes()}
let dem=0;const veut=()=>{if(!dem)dem=requestAnimationFrame(()=>{dem=0;rend()})};
let anim;const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,dx=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
va=(n,dur=1300)=>{const dep={...cur,az:cur.az+az,el:cur.el+el},but=E[n];az=el=0;ici=n;cancelAnimationFrame(anim);
  const dessin=n==='plans',compte=n==='tableau',deb=n==='outillage'&&dep.e>.01?.5:0,borne=x=>Math.max(0,Math.min(1,x));
  pt.visible=!compte;pil.visible=compte;mon.visible=n==='outillage';sol.visible=!dessin&&n!=='qualite';
  pt.traverse(o=>{if(o.isMesh){o.material=dessin?plein:(n==='qualite'&&o.parent===parts.rou?rouge:o.userData.m);o.castShadow=!dessin;o.userData.l.visible=dessin}});
  const pas=u=>{const s=dx(u);for(const c in but)cur[c]=dep[c]+(but[c]-dep[c])*s;k=u;
    /* rien ne se traverse : la pièce se remonte d'abord, puis la plaque arrive par-dessous, puis les brides se ferment */
    if(deb){const v=dx(borne(u/deb));cur.e=dep.e+(but.e-dep.e)*v;cur.rz=dep.rz+(but.rz-dep.rz)*v}
    const m=1-(1-borne((u-deb)/.25))**3;pla.visible=m>0;pla.scale.setScalar(.3+.7*m);pla.position.y=-60*(1-m);
    const c=1-(1-borne((u-deb-.2)/.12))**3;
    brides.forEach((b,i)=>{const q=borne((u-deb-.26)/.24);b.parent.visible=c>0;b.parent.scale.setScalar(Math.max(.01,c));b.position.y=15+(1-q)**2*46;b.rotation.y=(1-q)*(i?-1:1)*1.3});
    piles.forEach(o=>{const q=Math.max(0,Math.min(1,(u*1.9-o.userData.i*.1-o.userData.k*.06)/.45));o.visible=q>0;o.position.y=o.userData.y+(1-q)**2*150});veut()};
  if(calme){pas(1);return}let t0;const f=t=>{t0??=t;const u=Math.min(1,(t-t0)/dur);pas(u);if(u<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)};
let g;can.addEventListener('pointerdown',e=>{g=[e.clientX,e.clientY,az,el];can.setPointerCapture(e.pointerId)});can.addEventListener('pointermove',e=>{if(!g)return;az=g[2]-(e.clientX-g[0])*.008;if(e.pointerType==='mouse')el=g[3]+(e.clientY-g[1])*.006;veut()});['pointerup','pointercancel'].forEach(n=>can.addEventListener(n,()=>g=null));
new ResizeObserver(veut).observe(can);
va(courant||'neutre',2200);
}
const B='entreprises/',detail={outillage:B+'conception-outillages/',plans:B+'mise-en-plan-tolerie-mecano-soudure/',tableau:B+'tableaux-de-bord-power-bi/',fai:B+'dossier-premier-article-en-9102/',qualite:B+'appui-qualite-8d-amdec/'};
const bouton={outillage:'Envoyer une photo',plans:'Envoyer une photo',tableau:'Envoyer un fichier',fai:'Envoyer un plan',qualite:'Décrire le problème'};
const suffit={outillage:'Une photo suffit.',plans:'Une photo suffit.',tableau:'Un fichier suffit.',fai:'Le plan suffit.',qualite:'La réclamation suffit.'};
const ctas=[...document.querySelectorAll('a.cta')],prix=document.getElementById('prix'),plus=document.getElementById('plus'),fin=document.getElementById('fin-t'),repos=[mot.textContent,ctas[0].textContent,fin.textContent];
/* n vide : rien n'est choisi, la pièce est seule et les boutons restent généraux */
function choix(n){
  courant=n;const m=mots[n];
  bts.forEach(b=>b.setAttribute('aria-pressed',b.value===n));
  mot.textContent=m?m[0]:repos[0];prix.textContent=m?m[1]:'';
  plus.hidden=!m;if(m)plus.href=detail[n];
  ctas.forEach(c=>{c.textContent=m?bouton[n]:repos[1];c.href=B+'devis/'+(m?'?sujet='+sujet[n]:'')});
  fin.textContent=m?suffit[n]:repos[2];va(n||'neutre')}
bts.forEach(b=>b.addEventListener('click',()=>choix(courant===b.value?'':b.value)));
{const h=location.hash.slice(1);choix(mots[h]?h:'')}
import('./vendor/three.module.min.js').then(demarre).catch(()=>ouv.classList.add('sans3d'));
/* téléphone : le bouton reste à portée entre l'ouverture et la fin de page */
const colle=document.querySelector('.colle'),vus=new Map(),oeil=new IntersectionObserver(l=>{l.forEach(x=>vus.set(x.target,x.isIntersecting));colle.classList.toggle('on',![...vus.values()].some(Boolean))});
oeil.observe(ouv);oeil.observe(document.querySelector('.fin'));
}
