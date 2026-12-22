/* Petites scènes 3D dessinées en SVG, sans bibliothèque : le posage qui se monte et la pièce qui devient un plan.
   Chaque volume est un prisme convexe ; l'ordre de dessin vient des plans qui séparent les volumes. Cotes en mm. */
(function(g){
  var PI = Math.PI;
  function dot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function sub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a){ var n = Math.sqrt(dot(a, a)) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }
  function milieu(P){ var m = [0, 0, 0]; P.forEach(function(p){ m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); return m.map(function(v){ return v / P.length; }); }
  function borne(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function doux(u){ u = borne(u, 0, 1); return u * u * (3 - 2 * u); }

  /* ---------- volumes ---------- */
  function prisme(profil, axe, lo, hi, ton, o){
    o = o || {};
    function place(p, h){ return axe === 'z' ? [p[0], p[1], h] : axe === 'y' ? [p[0], h, p[1]] : [h, p[0], p[1]]; }
    function anneau(P, h){ return P.map(function(p){ return place(p, h); }); }
    return { bas: anneau(profil, lo), haut: anneau(o.fin || profil, hi), ton: ton, axes: o.axes,
      trous: (o.trous || []).map(function(P){ return [anneau(P, lo), anneau(P, hi)]; }) };
  }
  function boite(x0, x1, y0, y1, z0, z1, ton, o){ return prisme([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 'z', z0, z1, ton, o); }
  function cercle(x, y, r){ for(var i = 0, P = []; i < 36; i++){ P.push([x + r * Math.cos(i * PI / 18), y + r * Math.sin(i * PI / 18)]); } return P; }

  /* ---------- rendu ---------- */
  function camera(az, el, c, ech, cx, cy){
    var a = az * PI / 180, e = el * PI / 180;
    var v = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
    var r = [-Math.sin(a), Math.cos(a), 0], u = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
    return { v: v, l: unit([0, 1, 2].map(function(i){ return -0.45 * r[i] + 0.75 * u[i] + 0.5 * v[i]; })),
      p: function(p){ var d = sub(p, c); return [cx + ech * dot(d, r), cy - ech * dot(d, u)]; } };
  }
  function trace(P){ return 'M' + P.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L') + 'Z'; }
  function aire(P){ var s = 0; P.forEach(function(p, i){ var q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s; }
  function commun(P, Q){
    if(aire(Q) < 0){ Q = Q.slice().reverse(); }
    Q.forEach(function(a, i){
      var b = Q[(i + 1) % Q.length], R = [];
      function cote(p){ return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); }
      P.forEach(function(p, j){
        var q = P[(j + 1) % P.length], s = cote(p), t = cote(q);
        if(s >= 0){ R.push(p); }
        if(s * t < 0){ R.push([p[0] + (q[0] - p[0]) * s / (s - t), p[1] + (q[1] - p[1]) * s / (s - t)]); }
      });
      P = R;
    });
    return P;
  }
  var TONS = { socle: ['--night-2', 6, 26], outil: ['--night-3', 8, 40], piece: ['--sky', 42, 92], bride: ['--on-night', 38, 82], cordon: ['--cordon', 80, 100] };
  function teinte(ton, lum){ var t = TONS[ton], n = Math.round(t[1] + (t[2] - t[1]) * lum); return 'color-mix(in srgb,var(' + (t[0].indexOf('night-') === 2 ? '--sky' : t[0]) + ') ' + n + '%,var(' + (ton === 'socle' ? '--night-2' : '--night-3') + '))'; }
  function volume(S, cam){
    var B = S.bas, H = S.haut, n = B.length, c = milieu(B.concat(H)), o = '', ar = '', vis = [], nor = [], i;
    function normale(P){ var m = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))); return dot(m, sub(P[0], c)) < 0 ? m.map(function(x){ return -x; }) : m; }
    function vu(m){ return dot(m, cam.v) > 0.002; }
    function coul(m){ return teinte(S.ton, borne(0.5 + 0.5 * dot(m, cam.l), 0, 1)); }
    function seg(a, b){ a = cam.p(a); b = cam.p(b); ar += 'M' + a[0].toFixed(1) + ',' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ',' + b[1].toFixed(1); }
    var nb = normale(B), nh = normale(H), vb = vu(nb), vh = vu(nh);
    for(i = 0; i < n; i++){
      var j = (i + 1) % n, F = [B[i], B[j], H[j], H[i]];
      nor[i] = normale(F); vis[i] = vu(nor[i]);
      if(vis[i]){ var f = coul(nor[i]); o += '<path d="' + trace(F.map(cam.p)) + '" style="fill:' + f + ';stroke:' + f + ';stroke-width:.7"/>'; }
      if(vis[i] || vb){ seg(B[i], B[j]); }
      if(vis[i] || vh){ seg(H[i], H[j]); }
    }
    for(i = 0; i < n; i++){
      var k = (i + n - 1) % n;
      if((vis[i] || vis[k]) && (vis[i] !== vis[k] || dot(nor[i], nor[k]) < 0.9)){ seg(B[i], H[i]); }
    }
    if(vb || vh){
      var face = vh ? H : B, m = vh ? nh : nb, d = trace(face.map(cam.p));
      S.trous.forEach(function(t){
        var pres = (vh ? t[1] : t[0]).map(cam.p), loin = (vh ? t[0] : t[1]).map(cam.p), jour = commun(pres, loin);
        d += trace(pres);
        o += '<path fill-rule="evenodd" d="' + trace(pres) + (jour.length > 2 ? trace(jour) : '') + '" style="fill:' + teinte(S.ton, 0.08) + '"/>';
        ar += trace(pres) + (jour.length > 2 ? trace(jour) : '');
      });
      o += '<path fill-rule="evenodd" d="' + d + '" style="fill:' + coul(m) + '"/>';
    }
    return o + '<path class="ar" d="' + ar + '"/>';
  }
  /* vrai si a doit être dessiné avant b */
  function derriere(a, b, v){
    var axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].concat(a.axes || [], b.axes || []), avant = false, apres = false;
    var A = a.bas.concat(a.haut), C = b.bas.concat(b.haut);
    axes.forEach(function(x){
      var pa = A.map(function(p){ return dot(p, x); }), pb = C.map(function(p){ return dot(p, x); }), s = dot(x, v);
      if(Math.abs(s) < 1e-6){ return; }
      if(Math.max.apply(0, pa) <= Math.min.apply(0, pb) + 0.01){ if(s > 0){ avant = true; } else { apres = true; } }
      else if(Math.max.apply(0, pb) <= Math.min.apply(0, pa) + 0.01){ if(s > 0){ apres = true; } else { avant = true; } }
    });
    return avant && !apres;
  }
  /* enveloppe convexe d'un nuage de points, puis recherche d'un côté qui sépare deux enveloppes */
  function contour(P){
    P.sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; });
    function moitie(L){
      var H = [];
      L.forEach(function(p){
        while(H.length > 1 && (H[H.length - 1][0] - H[H.length - 2][0]) * (p[1] - H[H.length - 2][1]) - (H[H.length - 1][1] - H[H.length - 2][1]) * (p[0] - H[H.length - 2][0]) <= 1e-9){ H.pop(); }
        H.push(p);
      });
      H.pop();
      return H;
    }
    return moitie(P).concat(moitie(P.slice().reverse()));
  }
  function ecart(P, Q){
    return P.some(function(a, i){
      var b = P[(i + 1) % P.length], n = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)) || 1;
      return Q.every(function(q){ return ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / n <= 0.3; });
    });
  }
  /* deux volumes dont les emprises à l'écran ne se touchent pas n'ont pas d'ordre entre eux */
  function rendu(L, cam){
    var reste = L.slice(), o = '';
    L.forEach(function(S){ S.e = contour(S.bas.concat(S.haut).map(cam.p)); });
    function touche(a, b){ return !ecart(a.e, b.e) && !ecart(b.e, a.e); }
    while(reste.length){
      var i = 0;
      while(i < reste.length - 1 && reste.some(function(q, j){ return j !== i && touche(q, reste[i]) && derriere(q, reste[i], cam.v); })){ i++; }
      o += volume(reste.splice(i, 1)[0], cam);
    }
    return o;
  }
  function T(x, y, t, k){ return '<text class="c' + (k || '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '">' + t + '</text>'; }

  /* ---------- le posage : t de 0 (éclaté) à 100 (soudé) ---------- */
  var ETAPES = [[36, 'Je pose la platine'], [60, 'J’appuie le montant'], [80, 'Je bride'], [99.5, 'Je soude'], [101, 'Soudé, en place']];
  function posage(t, az, el){
    var cam = camera(az, el, [108, 70, 58], 2.06, 300, 230);
    var a = 52 * (1 - doux(t / 36)), b = 66 * (1 - doux((t - 22) / 38)), f = doux((t - 58) / 11), h = doux((t - 68) / 12), s = borne((t - 80) / 19.5, 0, 1);
    var zA = 32 + a, L = [
      boite(0, 206, 0, 140, 0, 12, 'socle'),
      boite(46, 68, 24, 116, 12, 32, 'outil'), boite(118, 138, 24, 116, 12, 32, 'outil'),
      boite(160, 184, 46, 94, 12, 112, 'outil'),
      boite(4, 28, 56, 84, 12, 104, 'outil'),
      boite(84, 104, 118, 136, 12, 64, 'outil'),
      boite(40, 160, 30, 110, zA, zA + 8, 'piece', { trous: [cercle(57, 48, 6), cercle(57, 92, 6)] }),
      boite(152, 160, 36, 104, 40 + b, 104 + b, 'piece')
    ];
    /* pions : on ne dessine que ce qui dépasse sous la platine et au-dessus */
    [48, 92].forEach(function(y){
      [[32, 44, 5.8, 5.8], [44, 50, 5.8, 3]].forEach(function(q){
        [[q[0], Math.min(q[1], zA)], [Math.max(q[0], zA + 8), q[1]]].forEach(function(z){
          if(z[1] - z[0] < 0.05){ return; }
          function r(h){ return q[2] + (q[3] - q[2]) * (h - q[0]) / (q[1] - q[0]); }
          L.push(prisme(cercle(57, y, r(z[0])), 'z', z[0], z[1], 'bride', { fin: cercle(57, y, r(z[1])) }));
        });
      });
    });
    /* poussoir horizontal, puis sauterelle qui bascule */
    L.push(prisme(cercle(70, 90, 4), 'x', 28, 34 + 112 * h, 'bride'), prisme(cercle(70, 90, 8), 'x', 34 + 112 * h, 40 + 112 * h, 'bride'));
    var w = 100 * (1 - f) * PI / 180, D = [0, -Math.cos(w), Math.sin(w)], N = [0, Math.sin(w), Math.cos(w)];
    function bras(P){ return P.map(function(p){ return [127 + p[0] * D[1] + p[1] * N[1], 56 + p[0] * D[2] + p[1] * N[2]]; }); }
    /* bras en deux tronçons : d'un seul tenant, il passerait à la fois devant la platine et derrière son montant */
    [[-7, 14], [14, 48]].forEach(function(u){ L.push(prisme(bras([[u[0], -6], [u[1], -6], [u[1], 6], [u[0], 6]]), 'x', 104, 114, 'bride', { axes: [D, N] })); });
    L.push(prisme(bras([[34, -16], [44, -16], [44, -6], [34, -6]]), 'x', 104, 114, 'outil', { axes: [D, N] }));
    var y = 36 + 68 * s, o;
    if(s > 0){ L.push(prisme([[145, 40], [152, 40], [152, 47]], 'y', 36, y, 'cordon')); }
    o = rendu(L, cam);
    if(s > 0 && s < 1){ var q = cam.p([148, y, 44]); o += '<circle class="arc" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="9"/><circle class="coeur" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4"/>'; }
    if(t > 99){
      [[1, [57, 24, 24], -52, 34], [2, [57, 48, 49], 74, 34], [3, [109, 90, 62], -40, -118], [4, [172, 60, 112], 44, -34], [5, [156, 36, 84], 66, 40]].forEach(function(m){
        var p = cam.p(m[1]), X = (p[0] + m[2]).toFixed(1), Y = p[1] + m[3];
        o += '<path class="rep" d="M' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + 'L' + X + ',' + Y.toFixed(1) + '"/><circle class="pt" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3"/><g class="mk"><circle cx="' + X + '" cy="' + Y.toFixed(1) + '" r="15"/><text x="' + X + '" y="' + (Y + 5.5).toFixed(1) + '">' + m[0] + '</text></g>';
      });
    }
    return o;
  }

  /* ---------- la chape soudée : du 3D aux vues cotées ---------- */
  var VUES = { '3d': [-58, 27], face: [-90, 0], dessus: [-90, 90], gauche: [-180, 0] };
  function chape(az, el, vue, op){
    var cam = camera(az, el, [0, 0, 48], 3.05, 300, 235), haut = [[-30, 10], [30, 10]], i;
    for(i = 0; i <= 24; i++){ haut.push([30 * Math.cos(i * PI / 24), 70 + 30 * Math.sin(i * PI / 24)]); }
    var L = [
      boite(-60, 60, -40, 40, 0, 10, 'piece', { trous: [cercle(-48, -28, 5.5), cercle(48, -28, 5.5), cercle(-48, 28, 5.5), cercle(48, 28, 5.5)] }),
      prisme(haut, 'y', -20, -10, 'piece', { trous: [cercle(0, 70, 15)] }),
      prisme([[-10, 10], [30, 10], [-10, 50]], 'x', -4, 4, 'piece')
    ];
    return rendu(L, cam) + (vue && COTES[vue] ? '<g class="cotes" opacity="' + op.toFixed(2) + '">' + COTES[vue](cam.p) + '</g>' : '');
  }
  function fl(x, y, a){ return '<path class="fleche" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + a + ')" d="M0,0L-11,-3.6L-11,3.6Z"/>'; }
  function ligne(d, k){ return '<path class="' + (k || 'rep') + '" d="' + d + '"/>'; }
  /* cote horizontale ou verticale entre deux points de l'écran ; petite cote : flèches à l'extérieur */
  function ch(a, b, y, t){
    var s = y > a[1] ? 6 : -6, l = Math.min(a[0], b[0]), r = Math.max(a[0], b[0]), petit = r - l < 45;
    return ligne('M' + a[0] + ',' + (a[1] + s) + 'V' + (y + s) + 'M' + b[0] + ',' + (b[1] + s) + 'V' + (y + s) + 'M' + (petit ? l - 26 : l) + ',' + y + 'H' + (petit ? r + 26 : r)) + fl(l, y, petit ? 0 : 180) + fl(r, y, petit ? 180 : 0) + (petit ? T(r + 44, y + 6, t) : T((l + r) / 2, y - 7, t));
  }
  function cv(a, b, x, t){
    var s = x > a[0] ? 6 : -6, h = Math.min(a[1], b[1]), d = Math.max(a[1], b[1]), petit = d - h < 45, m = petit ? h - 40 : (h + d) / 2;
    return ligne('M' + (a[0] + s) + ',' + a[1] + 'H' + (x + s) + 'M' + (b[0] + s) + ',' + b[1] + 'H' + (x + s) + 'M' + x + ',' + (petit ? h - 26 : h) + 'V' + (petit ? d + 26 : d)) + fl(x, h, petit ? 90 : -90) + fl(x, d, petit ? -90 : 90) + '<text class="c" transform="translate(' + (x - 7) + ' ' + m + ') rotate(-90)">' + t + '</text>';
  }
  function repere(p, x, y, t, a){ return ligne('M' + p[0] + ',' + p[1] + 'L' + x + ',' + y + 'h' + a) + fl(p[0], p[1], Math.atan2(p[1] - y, p[0] - x) * 180 / PI) + T(x + a / 2, y - 7, t); }
  function axe(a, b){ return ligne('M' + a[0] + ',' + a[1] + 'L' + b[0] + ',' + b[1], 'axe'); }
  var COTES = {
    face: function(p){
      var c = p([0, 0, 70]), k = Math.SQRT1_2;
      return axe(p([-38, 0, 70]), p([38, 0, 70])) + axe(p([0, 0, 108]), p([0, 0, -6]))
        + ligne('M' + p([-4, 0, 10]) + 'L' + p([-4, 0, 50]) + 'H' + p([4, 0, 50])[0] + 'L' + p([4, 0, 10]), 'cache')
        + ch(p([-60, 0, 0]), p([60, 0, 0]), 428, '120') + cv(p([-60, 0, 0]), [c[0] - 122, c[1]], 72, '70') + cv(p([60, 0, 0]), p([60, 0, 10]), 528, '10')
        + repere([c[0] + 45.75 * k, c[1] - 45.75 * k], 420, 62, 'Ø30 H7', 92) + repere([c[0] - 91.5 * k, c[1] - 91.5 * k], 196, 62, 'R30', -56);
    },
    dessus: function(p){
      return axe(p([0, -46, 0]), p([0, 46, 0])) + [-48, 48].map(function(x){ return [-28, 28].map(function(y){ return axe(p([x - 9, y, 0]), p([x + 9, y, 0])) + axe(p([x, y - 9, 0]), p([x, y + 9, 0])); }).join(''); }).join('')
        + ch(p([-60, -40, 0]), p([60, -40, 0]), 432, '120') + ch(p([-48, 28, 0]), p([48, 28, 0]), 74, '96') + cv(p([-60, -40, 0]), p([-60, 40, 0]), 62, '80') + cv(p([48, -28, 0]), p([48, 28, 0]), 530, '56')
        + repere(p([48 - 5.5 * 0.8, -28 - 5.5 * 0.6, 0]), 372, 392, '4 × Ø11', -86) + repere(p([4, 14, 0]), 346, 214, 'ép. 8', 52);
    },
    gauche: function(p){
      var q = p([0, -20, 13]);
      return ch(p([0, 40, 0]), p([0, -40, 0]), 428, '80') + ch(p([0, -10, 100]), p([0, -20, 100]), 44, '10') + cv(p([0, 40, 0]), p([0, 30, 50].map(function(v, i){ return i === 1 ? -10 : v; })), 110, '50')
        + ligne('M' + (q[0] + 4) + ',' + (q[1] - 3) + 'L466,262h92') + fl(q[0] + 4, q[1] - 3, Math.atan2(q[1] - 265, q[0] - 462) * 180 / PI)
        + ligne('M466,268h92', 'cache') + ligne('M514,262V244L532,262') + T(494, 256, 'a5')
        + axe(p([0, -2, 70]), p([0, -28, 70]));
    }
  };

  g.kbeSolides = { posage: posage, chape: chape };
  if(!g.document){ return; }

  /* ---------- dans la page ---------- */
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function anime(duree, pas, fin){
    var id, t0;
    function f(t){ t0 = t0 || t; var u = Math.min(1, (t - t0) / duree); pas(u); if(u < 1){ id = requestAnimationFrame(f); } else if(fin){ fin(); } }
    id = requestAnimationFrame(f);
    return function(){ cancelAnimationFrame(id); };
  }
  function auVisible(el, f){
    var o = new IntersectionObserver(function(e){ if(e[0].isIntersecting){ o.disconnect(); f(); } }, { threshold: 0.45 });
    o.observe(el);
  }
  /* glisser pour tourner ; sur téléphone, le doigt garde le défilement vertical */
  function tourne(svg, etat, dessine, debut){
    var x, y, actif = false;
    svg.addEventListener('pointerdown', function(e){ if(e.button){ return; } actif = true; x = e.clientX; y = e.clientY; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener('pointermove', function(e){
      if(!actif || Math.abs(e.clientX - x) + Math.abs(e.clientY - y) < 3){ return; }
      debut();
      etat.az -= (e.clientX - x) * 0.45; etat.el = borne(etat.el + (e.clientY - y) * 0.35, 4, 88); x = e.clientX; y = e.clientY; dessine();
    });
    ['pointerup', 'pointercancel'].forEach(function(n){ svg.addEventListener(n, function(){ actif = false; }); });
  }

  document.querySelectorAll('[data-posage]').forEach(function(fig){
    var svg = fig.querySelector('svg'), vue = svg.querySelector('g'), curseur = fig.querySelector('input'), sortie = fig.querySelector('output');
    var e = { az: -128, el: 31 }, stop = function(){};
    function dessine(){
      var t = +curseur.value, n = ETAPES.filter(function(x){ return t < x[0]; })[0][1];
      vue.innerHTML = posage(t, e.az, e.el);
      if(sortie.textContent !== n){ sortie.textContent = n; curseur.setAttribute('aria-valuetext', n); }
    }
    fig.querySelector('.reglage').hidden = false;
    curseur.addEventListener('input', function(){ stop(); dessine(); });
    tourne(svg, e, dessine, function(){});
    if(calme){ dessine(); return; }
    curseur.value = 0; dessine();
    auVisible(svg, function(){ if(+curseur.value === 0){ stop = anime(5200, function(u){ curseur.value = 100 * u; dessine(); }); } });
  });

  document.querySelectorAll('[data-chape]').forEach(function(fig){
    var svg = fig.querySelector('svg'), dessin = svg.querySelector('g'), choix = fig.querySelectorAll('input');
    var e = { az: VUES['3d'][0], el: VUES['3d'][1], vue: '', op: 0 }, stop = function(){};
    function dessine(){ dessin.innerHTML = chape(e.az, e.el, e.vue, e.op); }
    function va(nom){
      stop();
      var a = e.az, b = e.el, v = VUES[nom], d = ((v[0] - a) % 360 + 540) % 360 - 180;
      e.vue = ''; e.op = 0;
      function pas(u){
        var k = doux(u / 0.75);
        e.az = a + d * k; e.el = b + (v[1] - b) * k;
        if(u > 0.75){ e.vue = nom; e.op = (u - 0.75) / 0.25; }
        dessine();
      }
      if(calme){ pas(1); } else { stop = anime(1300, pas); }
    }
    fig.querySelector('.choix').hidden = false;
    choix.forEach(function(c){ c.addEventListener('change', function(){ va(c.value); }); });
    tourne(svg, e, dessine, function(){ stop(); e.vue = ''; choix[0].checked = true; });
    if(!calme){
      auVisible(svg, function(){
        if(e.vue || !choix[0].checked){ return; }
        var a = e.az;
        stop = anime(1500, function(u){ e.az = a - 46 + 46 * doux(u); dessine(); }, function(){ choix[1].checked = true; va('face'); });
      });
    }
  });
})(typeof window === 'undefined' ? globalThis : window);
