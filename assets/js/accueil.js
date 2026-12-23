/* Accueil Entreprises : offres en onglets et barre de contact sur téléphone. Sans JavaScript, toutes les offres restent visibles. */
(function(){
  var liste = document.querySelector('.tabs');
  if(!liste){ return; }
  var onglets = Array.prototype.slice.call(liste.querySelectorAll('[role=tab]'));
  function panneau(o){ return document.getElementById(o.getAttribute('aria-controls')); }
  function choisit(o){
    onglets.forEach(function(x){
      var oui = x === o;
      x.setAttribute('aria-selected', oui);
      x.tabIndex = oui ? 0 : -1;
      panneau(x).hidden = !oui;
    });
  }
  onglets.forEach(function(o, i){
    var p = panneau(o);
    p.setAttribute('role', 'tabpanel');
    p.setAttribute('aria-labelledby', o.id);
    o.addEventListener('click', function(){ choisit(o); });
    o.addEventListener('keydown', function(e){
      var pas = {ArrowRight: 1, ArrowLeft: -1}[e.key];
      if(!pas){ return; }
      e.preventDefault();
      var suivant = onglets[(i + pas + onglets.length) % onglets.length];
      choisit(suivant);
      suivant.focus();
    });
  });
  liste.parentNode.classList.add('onglets');
  liste.hidden = false;
  choisit(onglets[0]);

  /* la barre n'apparaît qu'une fois les boutons de l'ouverture sortis de l'écran */
  var barre = document.querySelector('.barre-tel'), boutons = document.querySelector('.p-hero .ctas');
  if(barre && boutons && 'IntersectionObserver' in window){
    new IntersectionObserver(function(e){ barre.classList.toggle('vu', !e[e.length - 1].isIntersecting); }).observe(boutons);
  }
})();
