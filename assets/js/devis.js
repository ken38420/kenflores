/* Demande de devis : formulaire Tally intégré. La demande et les fichiers partent directement, sans ouvrir la messagerie du visiteur.
   Le sujet de l'adresse (?sujet=plans) présélectionne la ligne « Sujet » du formulaire (champ caché « offre »). */
(function(){
  var cadre = document.querySelector('#devis iframe[data-tally-src]');
  if(!cadre){ return; }
  var offres = {
    plans: 'Mises en plan, 3D, rétro-conception',
    outillage: 'Outillage, posage, gabarit de soudure',
    powerbi: 'Tableau de bord Power BI',
    fai: 'Dossier premier article EN 9102',
    qualite: 'Appui qualité : 8D, AMDEC, plan de contrôle',
    autre: 'Autre sujet'
  };
  var sujet = new URLSearchParams(location.search).get('sujet');
  if(sujet && Object.prototype.hasOwnProperty.call(offres, sujet)){
    cadre.dataset.tallySrc += '&offre=' + encodeURIComponent(offres[sujet]);
  }
  /* Envoi réussi : Tally prévient la page. On l'annonce à la mesure des visites (assets/js/mesure.js, si elle est chargée),
     avec le sujet de l'adresse seulement. Rien de ce que le visiteur a saisi ne part d'ici. */
  window.addEventListener('message', function(e){
    if(e.origin !== 'https://tally.so' || typeof e.data !== 'string' || e.data.indexOf('Tally.FormSubmitted') === -1){ return; }
    document.dispatchEvent(new CustomEvent('mesure', {detail: {nom: 'Devis : demande envoyée', data: {sujet: sujet || ''}}}));
  });
  function direct(){ if(!cadre.getAttribute('src')){ cadre.src = cadre.dataset.tallySrc; } }
  var s = document.createElement('script');
  s.src = 'https://tally.so/widgets/embed.js';
  s.onload = function(){ if(window.Tally){ Tally.loadEmbeds(); } else { direct(); } };
  s.onerror = direct;
  document.head.appendChild(s);
})();
