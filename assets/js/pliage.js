/* Calculateur de pliage : longueur développée, perte au pli, facteur K, rayon mini. Tout se passe dans la page, rien n'est envoyé.
   Cotes extérieures en mm, angle de pliage en degrés (0 = à plat, 90 = équerre). */
(function(g){
  var RAD = Math.PI / 180;
  /* Rayons mini de DIN 6935, tableau 1 : [épaisseur maxi, pli en travers du laminage, pli parallèle] */
  var S235 = [[1, 1, 1], [1.5, 1.6, 1.6], [2.5, 2.5, 2.5], [3, 3, 3], [4, 5, 6], [5, 6, 8], [6, 8, 10], [7, 10, 12], [8, 12, 16], [10, 16, 20], [12, 20, 25], [14, 25, 28]];
  var S355 = [[1, 1.6, 1.6], [1.5, 2.5, 2.5], [2.5, 4, 4], [3, 5, 5], [4, 6, 8], [5, 8, 10], [6, 10, 12], [7, 12, 16], [8, 16, 20], [10, 20, 25], [12, 25, 32], [14, 32, 36]];
  var MAT = {
    s235: { nom: 'Acier S235', src: 'DIN 6935', table: S235 },
    s355: { nom: 'Acier S355', src: 'DIN 6935', table: S355 },
    inox: { nom: 'Inox 304L', src: 'usage atelier', max: 6 },
    alu: { nom: 'Alu 5754 H111', src: 'EN 485-2', max: 12 }
  };
  /* rayon intérieur mini conseillé, ou null quand aucune source ne le donne */
  function rayonMini(mat, e, a, para){
    var m = MAT[mat];
    if(m.table){
      var i = 0;
      while(i < m.table.length - 1 && e > m.table[i][0]){ i++; }
      if(a > 120){ i = Math.min(i + 1, m.table.length - 1); }
      return m.table[i][para ? 2 : 1];
    }
    if(e > m.max){ return null; }
    if(mat === 'inox'){ return (e <= 3 ? 1 : 1.2) * e * (para ? 1.5 : 1); }
    return (e <= 0.5 ? 0 : e <= 1.5 ? 0.5 : e <= 6 ? 1 : 2) * e;
  }
  /* DIN 6935 : k = 0,65 + 0,5 log(r/e), plafonné à 1 ; le facteur K des logiciels de CAO vaut k / 2 */
  function facteurK(r, e){ return r / e >= 5 ? 0.5 : Math.max(0, 0.65 + 0.5 * Math.log(r / e) / Math.LN10) / 2; }
  /* du début de l'arc extérieur jusqu'au bord de la cote : intersection des faces jusqu'à 90°, tangente à l'arc au-delà */
  function retrait(r, e, a){ return (r + e) * (a > 90 ? 1 : Math.tan(a * RAD / 2)); }
  function perte(r, e, a, K){ return 2 * retrait(r, e, a) - a * RAD * (r + K * e); }
  /* facteur K réel, tiré d'un essai : bande coupée à la longueur « coupe », puis pliée et mesurée */
  function kEssai(coupe, somme, r, e, a){ return ((2 * retrait(r, e, a) - (somme - coupe)) / (a * RAD) - r) / e; }
  function bordMini(r, e){ return 0.7 * Math.max(8 * e, 2.5 * (r + e)); }
  /* o : cotes (2 ou 3), e, r, a, K */
  function calcul(o){
    var n = o.cotes.length, s = retrait(o.r, o.e, o.a), arc = o.a * RAD * (o.r + o.K * o.e), p = 2 * s - arc, x = 0, plis = [];
    var plats = o.cotes.map(function(c, i){ return c - (i ? s : 0) - (i < n - 1 ? s : 0); });
    plats.forEach(function(f, i){ x += f; if(i < n - 1){ plis.push(x + arc / 2); x += arc; } });
    return { L: x, perte: p, arc: arc, retrait: s, plats: plats, plis: plis, possible: plats.every(function(f){ return f > 0; }) };
  }

  /* ---------- profil plié : deux faces, à partir de la mi-épaisseur ---------- */
  function profil(plats, sens, r, e, a, t0){
    var p = [0, 0], t = t0, D = [], G = [], ailes = [];
    function pose(q, u, k){ D.push([q[0] + Math.sin(u) * e / 2, q[1] - Math.cos(u) * e / 2, k]); G.push([q[0] - Math.sin(u) * e / 2, q[1] + Math.cos(u) * e / 2, k]); }
    plats.forEach(function(f, i){
      var u = [Math.cos(t), Math.sin(t)], q = [p[0] + u[0] * f, p[1] + u[1] * f], j;
      ailes.push({ a: p, b: q, u: u });
      for(j = 0; j <= 24; j++){ pose([p[0] + u[0] * f * j / 24, p[1] + u[1] * f * j / 24], t, j % 24 ? 0 : 1); }
      p = q;
      if(i < sens.length){
        var w = sens[i], R = r + e / 2, c = [p[0] - w * Math.sin(t) * R, p[1] + w * Math.cos(t) * R], h = t;
        for(j = 1; j <= 16; j++){ t = h + w * a * RAD * j / 16; p = [c[0] + w * Math.sin(t) * R, c[1] - w * Math.cos(t) * R]; if(j < 16){ pose(p, t, 0); } }
        ailes[i].centre = c;
      }
    });
    return { bord: D.concat(G.slice().reverse()), D: D, G: G, ailes: ailes };
  }
  function pt(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
  function trace(P){ return 'M' + P.map(pt).join('L') + 'Z'; }
  function nb(v, d){ return v.toFixed(d).replace('.', ','); }
  function court(v){ return String(Math.round(v * 100) / 100).replace('.', ','); }
  function fleche(p, x, y){ return '<path class="fleche" transform="translate(' + pt(p) + ') rotate(' + (Math.atan2(y, x) / RAD).toFixed(1) + ')" d="M0,0L-11,-3.6L-11,3.6Z"/>'; }
  function texte(x, y, t, k){ return '<text class="c' + (k || '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '">' + t + '</text>'; }
  /* cote entre a et b (écran), décalée de d le long de la normale n */
  function cote(a, b, n, d, t){
    var l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], petit = l < 34;
    function m(p, k){ return [p[0] + n[0] * k, p[1] + n[1] * k]; }
    var A = m(a, d), B = m(b, d), o = petit ? 20 : 0, P = [A[0] - u[0] * o, A[1] - u[1] * o], Q = [B[0] + u[0] * o, B[1] + u[1] * o];
    var c = [(A[0] + B[0]) / 2 + n[0] * (14 + 9 * t.length * Math.abs(n[0]) * 0.55), (A[1] + B[1]) / 2 + n[1] * 15 + 6];
    return '<path class="rep" d="M' + pt(m(a, 5)) + 'L' + pt(m(a, d + 6)) + 'M' + pt(m(b, 5)) + 'L' + pt(m(b, d + 6)) + 'M' + pt(P) + 'L' + pt(Q) + '"/>'
      + (petit ? fleche(A, u[0], u[1]) + fleche(B, -u[0], -u[1]) : fleche(A, -u[0], -u[1]) + fleche(B, u[0], u[1])) + texte(c[0], c[1], t);
  }
  function boite(P){ var X = P.map(function(p){ return p[0]; }), Y = P.map(function(p){ return p[1]; }); return [Math.min.apply(0, X), Math.min.apply(0, Y), Math.max.apply(0, X), Math.max.apply(0, Y)]; }
  function blanc(k){ return 'color-mix(in srgb,var(--sky) ' + Math.round(k) + '%,var(--night-3))'; }

  var FORMES = { l: { sens: [1], t0: 0 }, u: { sens: [1, 1], t0: -1 }, z: { sens: [1, -1], t0: 0 } };
  /* tôle pliée : face avant en vraie grandeur, largeur fuyante vers la gauche */
  function piece(o, r, ech){
    var F = FORMES[o.forme], d = [-84, 50], f = profil(r.plats, F.sens, o.r, o.e, o.a, F.t0 * o.a * RAD);
    var B = boite(f.bord), ox = 300 - ech * (B[0] + B[2]) / 2 - d[0] / 2 - (o.forme === 'l' ? 12 : 0), oy = 306 + ech * B[1];
    function E(p){ return [ox + ech * p[0], oy - ech * p[1]]; }
    var N = f.bord.length, Q = [], svg = '';
    f.bord.forEach(function(p, i){
      var q = f.bord[(i + 1) % N], n = [q[1] - p[1], p[0] - q[0]], l = Math.hypot(n[0], n[1]);
      if(l < 1e-9 || n[0] * d[0] + n[1] * d[1] <= 0){ return; }
      Q.push({ p: p, q: q, z: (p[0] + q[0]) * d[0] + (p[1] + q[1]) * d[1], c: blanc(34 + 26 * (n[1] / l + 1) - 8 * n[0] / l) });
    });
    Q.sort(function(a, b){ return a.z - b.z; });
    function fond(p){ return [p[0] + d[0], p[1] - d[1]]; }
    Q.forEach(function(s){
      var a = E(s.p), b = E(s.q);
      svg += '<path d="' + trace([a, b, fond(b), fond(a)]) + '" style="fill:' + s.c + ';stroke:' + s.c + ';stroke-width:1.4"/>'
        + '<path class="ar" d="M' + pt(fond(a)) + 'L' + pt(fond(b)) + (s.p[2] ? 'M' + pt(a) + 'L' + pt(fond(a)) : '') + (s.q[2] ? 'M' + pt(b) + 'L' + pt(fond(b)) : '') + '"/>';
    });
    svg += '<path class="tranche" d="' + trace(f.bord.map(E)) + '"/>';
    f.ailes.forEach(function(w, i){
      var haut = o.forme === 'z' && i === 2, n = haut ? [-w.u[1], -w.u[0]] : [w.u[1], w.u[0]], k = o.e / 2, s = r.retrait;
      function bout(p, m){ return E([p[0] + w.u[0] * m + (haut ? -1 : 1) * w.u[1] * k, p[1] + w.u[1] * m - (haut ? -1 : 1) * w.u[0] * k]); }
      svg += cote(bout(w.a, i ? -s : 0), bout(w.b, i < f.ailes.length - 1 ? s : 0), n, 24 + Math.max(0, d[0] * n[0] - d[1] * n[1]), 'ABC'[i] + ' ' + court(o.cotes[i]));
    });
    return { svg: svg, pivots: f.ailes.slice(0, -1).map(function(w){ return E(w.b); }) };
  }
  /* le pli en gros plan : ce qui se comprime, ce qui s'étire, et la fibre neutre entre les deux */
  function gros(o){
    var R = o.r + o.e, t = R * 0.55 + o.e * 0.6, f = profil([t, t], [1], o.r, o.e, o.a, 0), B = boite(f.bord);
    var ech = Math.min(400 / (B[2] - B[0]), 236 / (B[3] - B[1])), ox = 300 - ech * (B[0] + B[2]) / 2, oy = 290 + ech * B[1];
    function E(p){ return [ox + ech * p[0], oy - ech * p[1]]; }
    var fibre = f.G.map(function(p, i){ var q = f.D[i]; return [p[0] + (q[0] - p[0]) * o.K, p[1] + (q[1] - p[1]) * o.K]; });
    var c = f.ailes[0].centre, m = o.a * RAD / 2, v = [Math.sin(m), -Math.cos(m)], C = E(c), I = E([c[0] + v[0] * o.r, c[1] + v[1] * o.r]), X = E([c[0] + v[0] * R, c[1] + v[1] * R]);
    var a = E(f.D[0]), b = E(f.G[0]), i = 'M' + C.map(function(x){ return x.toFixed(1); }).join(',') + 'L' + pt(I);
    return '<path class="etire" d="' + trace(f.D.concat(fibre.slice().reverse()).map(E)) + '"/><path class="comprime" d="' + trace(f.G.concat(fibre.slice().reverse()).map(E)) + '"/>'
      + '<path class="ar" d="' + trace(f.bord.map(E)) + '"/><path class="fibre" d="M' + fibre.map(E).map(pt).join('L') + '"/>'
      + '<circle class="pt" cx="' + C[0].toFixed(1) + '" cy="' + C[1].toFixed(1) + '" r="3"/><path class="rep" d="' + i + '"/>' + fleche(I, v[0], -v[1]) + texte(C[0], C[1] - 12, 'r ' + court(o.r))
      + cote(b, a, [-1, 0], 22, 'e ' + court(o.e))
      + texte(300, 338, 'Fibre neutre à ' + nb(o.K * o.e, 2) + ' mm de l’intérieur');
  }
  /* la tôle à plat, à la même échelle que la pièce */
  function plat(r, ech){
    var l = r.L * ech, x0 = 300 - l / 2, y = 384, h = 62, B = [0].concat(r.plis, r.L), s = '<rect class="flan" x="' + x0.toFixed(1) + '" y="' + y + '" width="' + l.toFixed(1) + '" height="' + h + '"/>';
    r.plis.forEach(function(p){
      var x = x0 + p * ech, w = r.arc * ech;
      s += '<rect class="zone" x="' + (x - w / 2).toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '"/><path class="axe" d="M' + x.toFixed(1) + ',' + (y - 9) + 'V' + (y + h + 9) + '"/>';
    });
    B.slice(1).forEach(function(b, i){
      if((b - B[i]) * ech > 62){ s += cote([x0 + B[i] * ech, y + h], [x0 + b * ech, y + h], [0, 1], 22, nb(b - B[i], 1)); }
    });
    return s + cote([x0, y + h], [x0 + l, y + h], [0, 1], 64, nb(r.L, 1));
  }
  function dessin(o, vue){
    var r = calcul(o), H = o.forme === 'l' ? o.cotes[1] : o.forme === 'u' ? Math.max(o.cotes[0], o.cotes[2]) : o.cotes[1], ech = Math.min(480 / r.L, 196 / H, o.forme === 'z' ? 9e9 : (o.forme === 'l' ? 380 : 350) / o.cotes[o.forme === 'l' ? 0 : 1]);
    var p = vue === 'pli' ? { svg: gros(o), pivots: [] } : piece(o, r, ech);
    return { svg: p.svg + plat(r, ech), pivots: p.pivots };
  }

  g.kbePliage = { calcul: calcul, facteurK: facteurK, rayonMini: rayonMini, perte: perte, kEssai: kEssai, bordMini: bordMini, dessin: dessin, nb: nb };
  if(!g.document){ return; }

  /* ---------- dans la page ---------- */
  var f = document.getElementById('pliage');
  if(!f){ return; }
  var essai = document.getElementById('essai'), svg = f.querySelector('.plieuse svg'), vue = svg.querySelector('g'), pivots = [], rLibre = false, kLibre = false, der, stop = function(){};
  function $(n){ return f.querySelector('[data-v="' + n + '"]'); }
  function lit(champ){ var v = champ.value.trim().replace(/\s/g, '').replace(',', '.'); return /^\d*\.?\d+$|^\d+\.$/.test(v) ? +v : NaN; }
  function ecrit(el, t){ if(el.textContent !== t){ el.textContent = t; } }
  function borne(champ, a, b){ var v = lit(champ), ok = v >= a && v <= b; if(ok){ champ.removeAttribute('aria-invalid'); } else { champ.setAttribute('aria-invalid', 'true'); } return ok ? v : NaN; }

  function lecture(){
    var forme = f.forme.value, o = { forme: forme, mat: f.mat.value, para: f.para.checked };
    f.c.closest('label').hidden = forme === 'l';
    f.para.closest('label').hidden = o.mat === 'alu';
    if(o.mat === 'alu'){ o.para = false; }
    f.angle.max = forme === 'l' ? 150 : 90;
    o.a = +f.angle.value;
    o.e = borne(f.e, 0.3, 12);
    if(isNaN(o.e)){ return { ko: 'Épaisseur : de 0,3 à 12 mm.' }; }
    o.mini = rayonMini(o.mat, o.e, o.a, o.para);
    if(!rLibre){ f.r.value = court(Math.max(0.2, o.mini === null ? 1.5 * o.e : o.mini)); }
    o.r = borne(f.r, 0.1, 200);
    if(isNaN(o.r)){ return { ko: 'Rayon : de 0,1 à 200 mm.' }; }
    if(!kLibre){ f.k.value = nb(facteurK(o.r, o.e), 3); }
    o.K = borne(f.k, 0, 0.6);
    if(isNaN(o.K)){ return { ko: 'Facteur K : de 0 à 0,6.' }; }
    o.cotes = (forme === 'l' ? [f.a, f.b] : [f.a, f.b, f.c]).map(function(c){ return borne(c, 1, 6000); });
    if(o.cotes.some(isNaN)){ return { ko: 'Cotes : de 1 à 6 000 mm.' }; }
    return o;
  }
  function verdict(o, r){
    var m = MAT[o.mat], bord = bordMini(o.r, o.e), aile = Math.min(o.cotes[0], o.cotes[o.cotes.length - 1]);
    if(o.mini !== null && o.r < o.mini - 0.005){ return [1, 'Rayon trop serré : ' + court(o.mini) + ' mm mini (' + m.src + ').']; }
    if(aile < bord){ return [1, 'Aile courte : prévoyez environ ' + nb(bord, 0) + ' mm pour un vé courant.']; }
    if(o.mini === null){ return [1, 'Pas de repère fiable au-delà de ' + m.max + ' mm : demandez à votre fournisseur.']; }
    return [0, 'Rayon mini respecté : ' + court(o.mini) + ' mm (' + m.src + ').'];
  }
  function maj(){
    var o = lecture(), r = o.ko ? null : calcul(o), v;
    if(r && !r.possible){ o = { ko: 'Une aile est trop courte pour ce rayon.' }; }
    ecrit($('angle'), f.angle.value + '°');
    f.angle.setAttribute('aria-valuetext', f.angle.value + ' degrés');
    $('auto').hidden = !(rLibre || kLibre);
    f.classList.toggle('faux', !!o.ko);
    f.copier.disabled = !!o.ko;
    if(o.ko){ der = null; ecrit($('L'), '–'); ecrit($('perte'), '–'); ecrit($('verdict'), o.ko); $('verdict').className = 'verdict alerte'; bande(); return; }
    der = { o: o, r: r };
    v = verdict(o, r);
    ecrit($('L'), nb(r.L, 1)); ecrit($('perte'), nb(r.perte, 2) + ' mm');
    ecrit($('verdict'), v[1]); $('verdict').className = 'verdict' + (v[0] ? ' alerte' : '');
    var d = dessin(o, f.vue.value);
    vue.innerHTML = d.svg; pivots = d.pivots;
    svg.classList.toggle('fixe', !pivots.length);
    bande();
  }

  /* l'essai de pliage donne le K réel de la plieuse */
  var kTrouve = null;
  function bande(){
    var sortie = essai.querySelector('output'), bouton = essai.utiliser, v = [essai.coupe, essai.ma, essai.mb].map(lit);
    kTrouve = null;
    ecrit(essai.querySelector('[data-v="rappel"]'), der ? 'Réglages repris : épaisseur ' + court(der.o.e) + ', rayon ' + court(der.o.r) + ', pli à ' + der.o.a + '°.' : 'Corrigez d’abord les valeurs du calculateur.');
    if(!der || v.some(isNaN)){ ecrit(sortie, 'Votre K : –'); bouton.disabled = true; return; }
    var k = kEssai(v[0], v[1] + v[2], der.o.r, der.o.e, der.o.a), ok = k >= 0 && k <= 0.6;
    ecrit(sortie, ok ? 'Votre K : ' + nb(k, 3) + ', perte de ' + nb(v[1] + v[2] - v[0], 2) + ' mm' : 'Ces mesures ne collent pas avec les réglages : vérifiez l’épaisseur, le rayon et l’angle.');
    bouton.disabled = !ok;
    if(ok){ kTrouve = k; }
  }
  essai.addEventListener('input', bande);
  essai.addEventListener('submit', function(e){
    e.preventDefault();
    if(kTrouve === null){ return; }
    kLibre = true; f.k.value = nb(kTrouve, 3);
    rLibre = true;
    maj();
    f.scrollIntoView({ block: 'start' });
    f.k.focus({ preventScroll: true });
  });

  f.addEventListener('input', function(e){
    stop();
    if(e.target === f.r){ rLibre = true; }
    if(e.target === f.k){ kLibre = true; }
    maj();
  });
  f.addEventListener('submit', function(e){ e.preventDefault(); });
  $('auto').addEventListener('click', function(){ rLibre = kLibre = false; maj(); f.r.focus(); });
  f.copier.addEventListener('click', function(){
    if(!der){ return; }
    var o = der.o, r = der.r, etat = $('copie');
    var t = [MAT[o.mat].nom + ', épaisseur ' + court(o.e) + ' mm, rayon intérieur ' + court(o.r) + ' mm, ' + (o.cotes.length === 2 ? '1 pli' : '2 plis') + ' à ' + o.a + '°',
      'Cotes extérieures : ' + o.cotes.map(court).join(' + ') + ' mm',
      'Longueur développée : ' + nb(r.L, 2) + ' mm',
      'Perte par pli : ' + nb(r.perte, 2) + ' mm (facteur K ' + nb(o.K, 3) + ')',
      'Lignes de pli depuis le bord A : ' + r.plis.map(function(p){ return nb(p, 2); }).join(' et ') + ' mm',
      'Valeurs indicatives, à valider par un essai de pliage.'].join('\n');
    function ko(){ ecrit(etat, 'La copie n’a pas marché.'); }
    if(!navigator.clipboard){ ko(); return; }
    navigator.clipboard.writeText(t).then(function(){ ecrit(etat, 'Copié.'); setTimeout(function(){ ecrit(etat, ''); }, 2500); }, ko);
  });

  /* tirer l'aile pour plier */
  var tire = false;
  function plie(e){
    var m = svg.getScreenCTM();
    if(!m || !pivots.length){ return; }
    var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), gauche = f.forme.value === 'u' && p.x < (pivots[0][0] + pivots[1][0]) / 2, c = f.forme.value === 'u' && !gauche ? pivots[1] : pivots[0];
    var a = Math.atan2(c[1] - p.y, (gauche ? -1 : 1) * (p.x - c[0])) / RAD;
    if(a < -90){ a = 180; }
    [45, 90, 135].forEach(function(x){ if(Math.abs(a - x) < 3){ a = x; } });
    f.angle.value = Math.round(a);
    maj();
  }
  svg.addEventListener('pointerdown', function(e){ if(e.button || !pivots.length){ return; } stop(); tire = true; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', function(e){ if(tire){ plie(e); } });
  ['pointerup', 'pointercancel'].forEach(function(n){ svg.addEventListener(n, function(){ tire = false; }); });

  maj();
  /* à l'arrivée, la tôle se plie une fois */
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && f.angle.value === '90'){
    var id, t0;
    stop = function(){ cancelAnimationFrame(id); };
    (function pas(t){
      if(t){ t0 = t0 || t; var u = Math.min(1, (t - t0) / 1400); f.angle.value = Math.round(15 + 75 * (1 - Math.pow(1 - u, 3))); maj(); if(u === 1){ return; } }
      id = requestAnimationFrame(pas);
    })();
  }
})(typeof window === 'undefined' ? globalThis : window);
