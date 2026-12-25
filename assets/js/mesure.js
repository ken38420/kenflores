/* Mesure de fréquentation : Umami Cloud, sans cookie.
   Compte les pages vues, le temps resté, le défilement et les clics sur les boutons et les liens.
   N'envoie jamais ce que le visiteur tape. Réglages et lecture des chiffres : README, « Mesure de fréquentation ». */
(function(){
  'use strict';
  var ID = '424aa674-35c0-4019-bf53-56072c27a936';                             /* identifiant du site dans Umami ; vide = aucune mesure */
  var SCRIPT = 'https://cloud.umami.is/script.js';
  var HOTES = ['enodeo.fr', 'www.enodeo.fr']; /* rien n'est compté ailleurs (aperçus, copie locale) */
  var CLE = 'umami.disabled';                /* clé lue aussi par Umami : « ne pas compter cet appareil » */

  function refuse(){ try{ return localStorage.getItem(CLE) === '1'; }catch(e){ return false; } }
  var nePasSuivre = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;

  /* Bouton « Ne pas compter mes visites » (mentions légales) : marche même si la mesure est coupée. */
  var bascule = document.querySelector('[data-mesure="bascule"]');
  if(bascule && ID){
    var etat = document.querySelector('[data-mesure="etat"]');
    var peindre = function(){
      var non = refuse();
      bascule.textContent = non ? 'Compter de nouveau mes visites' : 'Ne pas compter mes visites';
      bascule.setAttribute('aria-pressed', non ? 'true' : 'false');
      if(etat){
        etat.textContent = nePasSuivre ? 'Votre navigateur demande à ne pas être suivi : vos visites ne sont pas comptées.'
          : non ? 'Vos visites ne sont plus comptées sur cet appareil.' : 'Vos visites sont comptées, sans vous identifier.';
      }
    };
    bascule.hidden = false;
    bascule.addEventListener('click', function(){
      try{ if(refuse()){ localStorage.removeItem(CLE); }else{ localStorage.setItem(CLE, '1'); } }catch(e){}
      peindre();
    });
    peindre();
  }

  if(!ID || HOTES.indexOf(location.hostname) < 0 || nePasSuivre || refuse()){ return; }

  /* Chargement d'Umami. Les événements partis avant son arrivée attendent dans la file. */
  var file = [], coupe = false, vus = {};
  function envoyer(nom, data){
    nom = nom.replace(/\s+/g, ' ').trim().slice(0, 50);
    if(coupe || !nom || vus[nom]){ return; }   /* un même événement compte une fois par page vue */
    vus[nom] = 1;
    if(window.umami && window.umami.track){ window.umami.track(nom, data || {}); }
    else if(file.length < 40){ file.push([nom, data || {}]); }
  }
  var s = document.createElement('script');
  s.defer = true;
  s.src = SCRIPT;
  s.setAttribute('data-website-id', ID);
  s.setAttribute('data-domains', HOTES.join(','));
  s.setAttribute('data-do-not-track', 'true');
  s.onload = function(){
    if(!(window.umami && window.umami.track)){ coupe = true; return; }
    file.splice(0).forEach(function(e){ window.umami.track(e[0], e[1]); });
  };
  s.onerror = function(){ coupe = true; file.length = 0; };   /* bloqueur de publicité : on n'insiste pas */
  document.head.appendChild(s);

  /* Les autres scripts du site annoncent leurs réussites : document.dispatchEvent(new CustomEvent('mesure', {detail: {nom: '…'}})). */
  document.addEventListener('mesure', function(e){
    var d = e.detail || {};
    if(d.nom){ envoyer(d.nom, d.data); }
  });

  /* Temps resté : seulement quand l'onglet est à l'écran. */
  var PALIERS = [[10, '10 s'], [30, '30 s'], [60, '1 min'], [180, '3 min'], [600, '10 min']];
  var secondes = 0, palier = 0;
  var horloge = setInterval(function(){
    if(document.visibilityState !== 'visible'){ return; }
    secondes += 1;
    if(secondes >= PALIERS[palier][0]){
      envoyer('Temps : ' + PALIERS[palier][1]);
      palier += 1;
      if(palier >= PALIERS.length){ clearInterval(horloge); }
    }
  }, 1000);

  /* Défilement : moitié de la page, puis bas de page. */
  var attente = false;
  function defilement(){
    attente = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if(max < 200){ return; }
    var part = window.scrollY / max;
    if(part >= 0.5){ envoyer('Défilement : moitié de la page'); }
    if(part >= 0.9){ envoyer('Défilement : bas de la page'); window.removeEventListener('scroll', surDefilement); }
  }
  function surDefilement(){ if(!attente){ attente = true; requestAnimationFrame(defilement); } }
  window.addEventListener('scroll', surDefilement, {passive: true});

  /* Clics : le nom de l'événement dit le bouton et l'endroit de la page. */
  var ZONES = [['.colle', 'barre mobile'], ['.foot, footer', 'pied de page'], ['header.bar, header.haut', 'menu'], ['.crumbs', 'fil d’Ariane'],
    ['.cinq', 'pièce 3D'], ['.cartes', 'offres'], ['.p-hero, .ouv', 'haut'], ['.contact, .fin', 'bas']];
  function zone(el){
    for(var i = 0; i < ZONES.length; i++){ if(el.closest(ZONES[i][0])){ return ZONES[i][1]; } }
    return '';
  }
  function libelle(el){
    var href = el.getAttribute('href') || '';
    if(href.indexOf('tel:') === 0){ return 'Appeler'; }
    if(href.indexOf('mailto:') === 0){ return 'Écrire un email'; }
    var fort = el.querySelector('b'), image = el.querySelector('img[alt]');
    var t = el.getAttribute('aria-label') || (fort && fort.textContent) || el.textContent || (image && image.alt) || '';
    return t.replace(/\s+/g, ' ').trim();
  }
  document.addEventListener('click', function(e){
    var el = e.target.closest && e.target.closest('a[href], button, summary');
    if(!el || el.classList.contains('skip') || el === bascule){ return; }
    var nom = libelle(el);
    if(!nom){ return; }
    if(el.tagName === 'SUMMARY'){
      if(!el.parentNode.open){ envoyer('Ouvert : ' + nom.slice(0, 41)); }
      return;
    }
    var z = zone(el), data = {};
    if(z){ data.zone = z; }
    if(el.tagName === 'A' && el.host){ data.vers = (el.host === location.host ? el.pathname + el.search + el.hash : el.href).slice(0, 120); }
    var fin = z ? ' (' + z + ')' : '';
    envoyer('Clic : ' + nom.slice(0, 43 - fin.length) + fin, data);   /* 50 caractères au plus pour Umami */
  }, true);

  /* Démos : le visiteur a-t-il touché au dessin ou au calcul ? Aucune valeur n'est envoyée. */
  var DEMO = '.visuel, .scene, form.calc, form.essai, #piece';
  function demo(e){
    if(!(e.target.closest && e.target.closest(DEMO))){ return; }
    if(e.type === 'pointerdown' && !e.target.closest('canvas, svg, input[type="range"]')){ return; }
    envoyer('Démo utilisée');
    ['input', 'change', 'pointerdown'].forEach(function(t){ document.removeEventListener(t, demo, true); });
  }
  ['input', 'change', 'pointerdown'].forEach(function(t){ document.addEventListener(t, demo, true); });

  /* Devis : premier champ rempli (l'email préparé est annoncé par devis.js). */
  var devis = document.getElementById('devis');
  if(devis){ devis.addEventListener('input', function(){ envoyer('Devis : formulaire commencé'); }); }
})();
