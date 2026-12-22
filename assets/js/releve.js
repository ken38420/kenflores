/* Dossier premier article : chaque numéro du plan ouvre sa cote, avec le relevé placé dans l'intervalle de tolérance.
   Les textes et les bornes viennent des attributs data- de la page. Exemple fictif. */
(function(){
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function nb(v, d){ return v.toFixed(d).replace('.', ','); }
  document.querySelectorAll('[data-releve]').forEach(function(z){
    var choix = Array.prototype.slice.call(z.querySelectorAll('input[type=radio]')), bulles = z.querySelectorAll('.mk');
    var curseur = z.querySelector('input[type=range]'), sortie = z.querySelector('output'), verdict = z.querySelector('.verdict'), bilan = z.querySelector('.bilan');
    var val = choix.map(function(c){ return +c.dataset.valeur; }), i = 2, minuteries = [];
    function bon(k){ var d = choix[k].dataset; return val[k] >= +d.min - 1e-9 && val[k] <= +d.max + 1e-9; }
    function montre(){
      var d = choix[i].dataset, ok = bon(i), p = +d.pas < 0.01 ? 3 : 2, hors = val.filter(function(v, k){ return !bon(k); }).length;
      sortie.textContent = nb(val[i], p);
      z.querySelector('.nom').textContent = d.nom;
      z.querySelector('.bmin').textContent = nb(+d.min, p); z.querySelector('.bmax').textContent = nb(+d.max, p);
      verdict.textContent = ok ? 'Dans la tolérance' : 'Hors tolérance : je vous le signale avant l’envoi';
      z.classList.toggle('hors', !ok);
      bilan.textContent = hors ? hors + (hors > 1 ? ' cotes à revoir' : ' cote à revoir') + ' sur 6' : '6 cotes relevées sur 6, dossier complet';
      bulles.forEach(function(b, k){ b.classList.toggle('actif', k === i); b.classList.toggle('non', !bon(k)); });
    }
    function ouvre(k){
      i = k; choix[k].checked = true;
      var d = choix[k].dataset, e = +d.max - +d.min;
      /* la zone de tolérance occupe toujours la moitié centrale de la réglette */
      curseur.min = +d.min - e / 2; curseur.max = +d.max + e / 2; curseur.step = d.pas; curseur.value = val[k];
      montre();
    }
    function arrete(){ minuteries.forEach(clearTimeout); minuteries = []; bulles.forEach(function(b){ b.classList.remove('attente'); }); }
    choix.forEach(function(c, k){ c.addEventListener('change', function(){ arrete(); ouvre(k); }); });
    bulles.forEach(function(b, k){ b.addEventListener('click', function(){ arrete(); ouvre(k); }); });
    curseur.addEventListener('input', function(){ arrete(); val[i] = +curseur.value; montre(); });
    z.querySelector('.panneau').hidden = false;
    ouvre(2);
    if(calme){ return; }
    bulles.forEach(function(b){ b.classList.add('attente'); });
    var o = new IntersectionObserver(function(e){
      if(!e[0].isIntersecting){ return; }
      o.disconnect();
      /* les numéros se posent un par un, puis on revient sur l'alésage */
      bulles.forEach(function(b, k){ minuteries.push(setTimeout(function(){ b.classList.remove('attente'); ouvre(k); }, 350 + k * 380)); });
      minuteries.push(setTimeout(function(){ ouvre(2); }, 350 + 6 * 380 + 300));
    }, { threshold: 0.35 });
    o.observe(z);
  });
})();
