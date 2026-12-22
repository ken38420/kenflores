/* Tôle à plier : redessine l'équerre en vue isométrique selon l'angle choisi.
   La longueur de fibre neutre reste constante (tôle de 2, rayon intérieur 2, facteur K 0,44) : 96,5 mm à plat. */
(function(g){
  var T = 2, K = 0.44, R = 2, BA = Math.PI / 2 * (R + K * T), A = 56, B = 36, L = 60, E = 4.3, X0 = 350, Y0 = 470;
  function dessin(deg){
    var th = Math.max(deg, 0.01) * Math.PI / 180, rn = BA / th, cos = Math.cos(th), sin = Math.sin(th);
    /* s : abscisse sur la fibre neutre depuis le bord avant ; d : écart vers l'intérieur du pli */
    function profil(s, d){
      var x, z, a = 0;
      if(s <= A){ x = s; z = 0; }
      else if(s <= A + BA){ a = (s - A) / rn; x = A + rn * Math.sin(a); z = rn * (1 - Math.cos(a)); }
      else { a = th; x = A + rn * sin + (s - A - BA) * cos; z = rn * (1 - cos) + (s - A - BA) * sin; }
      return [x - d * Math.sin(a), z + d * Math.cos(a)];
    }
    function P(s, y, d){
      var p = profil(s, d);
      return (X0 + (p[0] - y) * 0.866 * E - 120).toFixed(1) + ',' + (Y0 - ((p[0] + y) * 0.5 + p[1]) * E).toFixed(1);
    }
    function poly(k, pts){ return '<path class="' + k + '" d="M' + pts.join(' L') + ' Z"/>'; }
    var hi = K * T, lo = -(1 - K) * T, S = [0, A], i, n = 10, fin = A + BA + B, o = '';
    for(i = 1; i <= n; i++){ S.push(A + BA * i / n); }
    S.push(fin);
    o += poly('face', S.map(function(s){ return P(s, 0, hi); }).concat(S.slice().reverse().map(function(s){ return P(s, L, hi); })));
    o += poly('chant', S.map(function(s){ return P(s, 0, hi); }).concat(S.slice().reverse().map(function(s){ return P(s, 0, lo); })));
    o += poly('chant', [P(0, 0, hi), P(0, L, hi), P(0, L, lo), P(0, 0, lo)]);
    if(deg > 60){ o += poly('chant', [P(fin, 0, hi), P(fin, L, hi), P(fin, L, lo), P(fin, 0, lo)]); }
    [A, A + BA].forEach(function(s){ o += '<path class="pli" d="M' + P(s, 0, hi) + ' L' + P(s, L, hi) + '"/>'; });
    function trou(sc, yc, e){
      var pts = [], a;
      for(i = 0; i < 40; i++){ a = i * Math.PI / 20; pts.push(P(sc + 4.5 * Math.cos(a), yc + 4.5 * Math.sin(a) + (Math.sin(a) >= 0 ? e : -e), hi)); }
      return poly('trou', pts);
    }
    return o + trou(20, 15, 0) + trou(20, 45, 0) + trou(fin - 15, 30, 4);
  }
  g.kbePli = dessin;
  if(!g.document){ return; }
  var fig = document.querySelector('[data-pli]');
  if(!fig){ return; }
  var vue = fig.querySelector('g'), curseur = fig.querySelector('input'), sortie = fig.querySelector('output'), anim;
  function montre(d){
    vue.innerHTML = dessin(d);
    sortie.textContent = Math.round(d) + '°';
    curseur.setAttribute('aria-valuetext', Math.round(d) + ' degrés');
  }
  curseur.addEventListener('input', function(){ cancelAnimationFrame(anim); montre(+curseur.value); });
  fig.querySelector('.reglage').hidden = false;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    var t0;
    var pas = function(t){
      t0 = t0 || t;
      var u = Math.min(1, Math.max(0, (t - t0 - 350) / 1500)), d = 90 * (1 - Math.pow(1 - u, 3));
      curseur.value = d; montre(d);
      if(u < 1){ anim = requestAnimationFrame(pas); }
    };
    curseur.value = 0; montre(0);
    anim = requestAnimationFrame(pas);
  }
})(typeof window === 'undefined' ? globalThis : window);
