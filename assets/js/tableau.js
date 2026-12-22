/* Tableau de bord d'exemple, données fictives. Heures de la semaine S50, 40 h d'ouverture par machine :
   TRS = temps utile / temps d'ouverture. Le temps de réglage gagné est supposé produit au même rythme. */
(function(g){
  var M = {
    c1: { nom: 'Centre 1', reglages: 4.1, pannes: 2.0, cadence: 3.8, rebuts: 0.5, trs: [68, 70, 68, 72, 71, 74] },
    t2: { nom: 'Tour 2', reglages: 5.4, pannes: 2.2, cadence: 3.8, rebuts: 0.6, trs: [64, 65, 66, 68, 67, 70] },
    c3: { nom: 'Centre 3', reglages: 8.6, pannes: 3.1, cadence: 3.4, rebuts: 0.9, trs: [51, 54, 52, 58, 57, 60] }
  }, PERTES = [['reglages', 'Réglages'], ['cadence', 'Cadence réduite'], ['pannes', 'Pannes'], ['rebuts', 'Rebuts']];
  function calcul(qui, gain){
    var L = qui === 'tout' ? Object.keys(M) : [qui], r = { ouv: 0, utile: 0, avant: 0, reglages: 0, pannes: 0, cadence: 0, rebuts: 0, trs: [0, 0, 0, 0, 0, 0] };
    L.forEach(function(k){
      var m = M[k], marche = 40 - m.reglages - m.pannes, s = m.reglages * (1 - gain / 100), f = (40 - s - m.pannes) / marche, u = marche - m.cadence - m.rebuts;
      r.ouv += 40; r.avant += u; r.utile += u * f; r.reglages += s; r.pannes += m.pannes; r.cadence += m.cadence * f; r.rebuts += m.rebuts * f;
      m.trs.forEach(function(v, i){ r.trs[i] += v / L.length; });
    });
    return r;
  }
  function nb(v, d){ return v.toFixed(d).replace('.', ','); }
  function courbe(r, gain){
    var fin = 100 * r.utile / r.ouv, X = function(i){ return 34 + i * 62; }, Y = function(v){ return 128 - (v - 40) * 2.6; };
    var o = '<path class="cible" d="M20,' + Y(75) + 'H478"/><text class="c d" x="478" y="' + (Y(75) - 6) + '">objectif 75 %</text><path class="base" d="M20,' + Y(40) + 'H478"/>';
    o += '<path class="trait" d="M' + r.trs.map(function(v, i){ return X(i) + ',' + Y(v).toFixed(1); }).join('L') + '"/>';
    if(gain){ o += '<path class="trait sim" d="M' + X(5) + ',' + Y(r.trs[5]).toFixed(1) + 'L' + X(6) + ',' + Y(fin).toFixed(1) + '"/><circle class="rond sim" cx="' + X(6) + '" cy="' + Y(fin).toFixed(1) + '" r="5"/><text class="c g" x="' + (X(6) + 11) + '" y="' + (Y(fin) + 5).toFixed(1) + '">' + nb(fin, 0) + '</text><text class="c" x="' + X(6) + '" y="150">simulé</text>'; }
    r.trs.forEach(function(v, i){ o += '<circle class="rond" cx="' + X(i) + '" cy="' + Y(v).toFixed(1) + '" r="4"/><text class="c" x="' + X(i) + '" y="' + (Y(v) + 21).toFixed(1) + '">' + nb(v, 0) + '</text><text class="c" x="' + X(i) + '" y="150">S' + (45 + i) + '</text>'; });
    return o;
  }
  function tableau(qui, gain){
    var r = calcul(qui, gain), h = r.utile - r.avant, max = r.ouv * 0.22;
    return { trs: nb(100 * r.utile / r.ouv, 0) + ' %', rebuts: nb(100 * r.rebuts / (r.utile + r.rebuts), 1) + ' %', utile: nb(r.utile, 1) + ' h', ouv: 'sur ' + r.ouv + ' h ouvertes',
      gagne: (h > 0.04 ? '+' : '') + nb(h, 1) + ' h', brut: h, courbe: courbe(r, gain),
      pertes: PERTES.map(function(p){ return { cle: p[0], nom: p[1], h: nb(r[p[0]], 1) + ' h', l: 100 * r[p[0]] / max }; }) };
  }
  g.kbeTableau = tableau;
  if(!g.document){ return; }
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-tableau]').forEach(function(z){
    var curseur = z.querySelector('input[type=range]'), sortie = z.querySelector('output'), qui = 'tout', anim, touche = false;
    function met(n, v){ var e = z.querySelector('[data-v="' + n + '"]'); if(e.textContent !== v){ e.textContent = v; } }
    function montre(){
      var gain = Math.round(+curseur.value), t = tableau(qui, gain);
      ['trs', 'rebuts', 'utile', 'ouv', 'gagne'].forEach(function(n){ met(n, t[n]); });
      z.querySelector('.gain').classList.toggle('oui', t.brut > 0.04);
      t.pertes.forEach(function(p){ met('h-' + p.cle, p.h); z.querySelector('[data-b="' + p.cle + '"]').style.transform = 'scaleX(' + (p.l / 100).toFixed(4) + ')'; });
      z.querySelector('[data-courbe]').innerHTML = t.courbe;
      sortie.textContent = gain ? '−' + gain + ' %' : '0 %';
      curseur.setAttribute('aria-valuetext', gain ? 'moins ' + gain + ' %' : 'inchangé');
    }
    z.querySelectorAll('.choix,.reglage').forEach(function(e){ e.hidden = false; });
    z.querySelectorAll('input[type=radio]').forEach(function(c){ c.addEventListener('change', function(){ qui = c.value; montre(); }); });
    ['input', 'pointerdown', 'keydown'].forEach(function(n){ curseur.addEventListener(n, function(){ touche = true; cancelAnimationFrame(anim); if(n === 'input'){ montre(); } }); });
    if(calme){ return; }
    /* une fois à l'écran, la simulation se joue seule jusqu'à −30 % */
    var o = new IntersectionObserver(function(e){
      if(!e[0].isIntersecting){ return; }
      o.disconnect();
      if(touche){ return; }
      var t0;
      anim = requestAnimationFrame(function f(t){
        t0 = t0 || t;
        var u = Math.min(1, Math.max(0, (t - t0 - 900) / 1800));
        curseur.value = 30 * u * u * (3 - 2 * u); montre();
        if(u < 1){ anim = requestAnimationFrame(f); }
      });
    }, { threshold: 0.4 });
    o.observe(z);
  });
})(typeof window === 'undefined' ? globalThis : window);
