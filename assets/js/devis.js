/* Demande de devis : prépare un email dans la messagerie du visiteur. Rien n'est envoyé ni enregistré par le site. */
(function(){
  var f = document.getElementById('devis');
  if(!f){ return; }
  var etat = document.getElementById('etat');
  var sujet = new URLSearchParams(location.search).get('sujet');
  if(sujet && f.type.querySelector('option[value="' + CSS.escape(sujet) + '"]')){ f.type.value = sujet; }

  /* Annonce une réussite à mesure.js : seul le sujet choisi dans la liste part, jamais le texte saisi. */
  function mesure(nom){ document.dispatchEvent(new CustomEvent('mesure', {detail: {nom: nom, data: {sujet: f.type.value}}})); }
  function erreur(champ, texte){
    var id = champ.id + '-err', p = document.getElementById(id);
    if(!texte){
      if(p){ p.remove(); }
      champ.removeAttribute('aria-invalid');
      champ.removeAttribute('aria-describedby');
      return;
    }
    if(!p){
      p = document.createElement('p');
      p.id = id; p.className = 'err';
      champ.insertAdjacentElement('afterend', p);
    }
    p.textContent = texte;
    champ.setAttribute('aria-invalid', 'true');
    champ.setAttribute('aria-describedby', id);
  }
  function valide(){
    var ko = [[f.besoin, 'Décrivez votre besoin en une phrase ou deux.'], [f.nom, 'Indiquez votre nom.']].filter(function(c){
      var vide = !c[0].value.trim();
      erreur(c[0], vide ? c[1] : '');
      return vide;
    });
    if(ko.length){ ko[0][0].focus(); return false; }
    return true;
  }
  function message(){
    var type = f.type.options[f.type.selectedIndex].text;
    var lignes = ['Bonjour,', '', f.besoin.value.trim(), '', 'Sujet : ' + type];
    [['Date souhaitée', f.date], ['Entreprise et ville', f.entreprise], ['Nom', f.nom], ['Téléphone', f.tel]].forEach(function(l){
      if(l[1].value.trim()){ lignes.push(l[0] + ' : ' + l[1].value.trim()); }
    });
    return {objet: 'Demande de devis : ' + type, corps: lignes.join('\r\n')};
  }
  f.addEventListener('submit', function(e){
    e.preventDefault();
    if(!valide()){ return; }
    var m = message();
    location.href = 'mailto:ken38420@gmail.com?subject=' + encodeURIComponent(m.objet) + '&body=' + encodeURIComponent(m.corps);
    etat.textContent = 'Votre messagerie s’ouvre avec la demande déjà écrite : joignez vos fichiers, puis envoyez. Rien ne s’ouvre ? Copiez la demande et envoyez-la à ken38420@gmail.com.';
    mesure('Devis : email préparé');
  });
  document.getElementById('copier').addEventListener('click', function(){
    if(!valide()){ return; }
    var m = message(), texte = m.objet + '\n\n' + m.corps.replace(/\r\n/g, '\n');
    var ko = function(){ etat.textContent = 'La copie n’a pas marché. Écrivez directement à ken38420@gmail.com.'; };
    if(!navigator.clipboard){ ko(); return; }
    navigator.clipboard.writeText(texte).then(function(){
      etat.textContent = 'Demande copiée. Collez-la dans un email à ken38420@gmail.com et joignez vos fichiers.';
      mesure('Devis : demande copiée');
    }, ko);
  });
})();
