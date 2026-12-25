/* Appui qualité : une ligne d'AMDEC à manipuler. Criticité = fréquence × gravité × détection. Exemple fictif. */
(function(){
  var cas = {
    percage: { texte: 'Trou décalé : montage impossible chez le client.', notes: [3, 4, 3], action: 'Ajouter une butée sur le posage', apres: [1, 4, 3] },
    soudure: { texte: 'Manque de pénétration : rupture en service.', notes: [2, 5, 4], action: 'Ajouter une coupe de contrôle', apres: [2, 5, 2] }
  };
  document.querySelectorAll('[data-amdec]').forEach(function(z){
    var curseurs = z.querySelectorAll('input[type=range]'), bouton = z.querySelector('button'), courant = 'percage';
    function calcule(){
      var n = Array.prototype.map.call(curseurs, function(c){ c.parentNode.querySelector('output').textContent = c.value; return +c.value; });
      z.querySelector('.crit b').textContent = n[0] * n[1] * n[2];
      z.querySelector('.calc').textContent = n.join(' × ');
    }
    function regle(notes, agi){
      curseurs.forEach(function(c, k){ c.value = notes[k]; });
      bouton.setAttribute('aria-pressed', agi);
      bouton.textContent = agi ? 'Retirer l’action' : cas[courant].action;
      calcule();
    }
    z.querySelectorAll('input[type=radio]').forEach(function(r){
      r.addEventListener('change', function(){ courant = r.value; z.querySelector('.cas-n').textContent = cas[courant].texte; regle(cas[courant].notes, false); });
    });
    curseurs.forEach(function(c){ c.addEventListener('input', calcule); });
    bouton.addEventListener('click', function(){ var agi = bouton.getAttribute('aria-pressed') !== 'true'; regle(agi ? cas[courant].apres : cas[courant].notes, agi); });
    [z.querySelector('.choix'), z.querySelector('.notes3'), bouton].forEach(function(e){ e.hidden = false; });
    regle(cas.percage.notes, false);
  });
})();
