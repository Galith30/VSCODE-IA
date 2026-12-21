/* Maquettes NexaMind AI — VERSION B — script commun.
   - construit l'outil de maquette (choix de l'état, du rôle, de l'écran…) ;
   - construit la barre latérale (menu + widget « Coffre personnel » + profil) ;
   - affiche ou masque les blocs marqués data-si="cle:valeur1,valeur2;cle2:valeur" ;
   - un clic sur un élément data-set="cle=valeur" change l'état.
   Chaque page déclare window.MAQUETTE avant de charger ce fichier. */
{
  const I = {
    logo: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="1.6"/><circle cx="19" cy="6" r="1.6"/><circle cx="12" cy="20" r="1.6"/><path d="M6.4 7l3.2 3M17.6 7l-3.2 3M12 15v3.4"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3M8 7h8"/>',
    admin: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.7-1.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    send: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/>',
    upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'
  };
  const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  window.ico = ico;
  const poserIcones = (racine = document) =>
    racine.querySelectorAll('[data-ico]:not([data-ok])').forEach(el => {
      el.insertAdjacentHTML('afterbegin', ico(el.dataset.ico));
      el.dataset.ok = 1;
    });

  const M = window.MAQUETTE;
  const etat = Object.assign({ vue: 'ordi' }, M.etat);
  window.etatMaquette = etat;
  const controles = [...M.controles, { cle: 'vue', libelle: 'Écran', options: [['ordi', 'Ordinateur'], ['tel', 'Téléphone']] }];
  const vrai = expr => expr.split(';').every(c => {
    const [k, v] = c.split(':');
    return v.split(',').includes(String(etat[k]));
  });
  const espaceOuvert = () => ['ouvert', 'ouvert-vide'].includes(etat.espace);
  window.espaceOuvert = espaceOuvert;

  /* Outil de maquette */
  const outil = document.getElementById('outil');
  outil.className = 'outil';
  outil.setAttribute('aria-label', 'Outil de maquette : ne fait pas partie de l’application');
  outil.innerHTML = `<div class="outil-in">
    <div class="outil-titre"><span class="vb">Version B</span><strong>Maquette · ${M.titre}</strong><a href="index.html">← Toutes les maquettes B</a><span class="d">Données fictives</span></div>
    ${controles.map(c => `<div class="grp" role="group" aria-label="${c.libelle}"${c.si ? ` data-si="${c.si}"` : ''}>
      <span class="grp-l">${c.libelle}</span>
      <div class="seg">${c.options.map(([v, l]) => `<button type="button" data-cle="${c.cle}" data-val="${v}">${l}</button>`).join('')}</div>
    </div>`).join('')}
  </div>`;

  /* Barre latérale */
  const liens = [
    ['dashboard', 'tableau-de-bord.html', 'Tableau de bord', 'home'],
    ['bibliotheque', 'bibliotheque.html', 'Bibliothèque', 'book'],
    ['assistant', 'assistant.html', 'Assistant IA', 'chat'],
    ['admin', '#', 'Administration', 'admin']
  ];
  const side = document.getElementById('side');
  const haut = document.getElementById('haut-tel');
  const dessinerSide = () => {
    const admin = etat.role === 'admin';
    const qui = admin ? ['SM', 'Sophie Martin', 'Administrateur'] : ['LM', 'Léa Moreau', 'Collaborateur'];
    const vis = liens.filter(l => l[0] !== 'admin' || admin);
    const actif = M.page === 'espace' ? 'bibliotheque' : M.page;
    const ouvert = espaceOuvert();
    side.className = 'side';
    side.setAttribute('aria-label', 'Barre latérale');
    side.innerHTML = `
      <a class="logo" href="tableau-de-bord.html"><span class="sym">${ico('logo')}</span>NexaMind AI</a>
      <nav aria-label="Menu principal">${vis.map(l => `<a href="${l[1]}"${l[0] === actif ? ' aria-current="page"' : ''}>${ico(l[3])}${l[2]}</a>`).join('')}</nav>
      <div class="bas">
        ${ouvert
          ? `<div class="coffre ouvert"><span class="etat">${ico('unlock')}Espace perso ouvert</span><p>Il se verrouille après 15 min sans activité.</p><button class="btn btn-s btn-sm" type="button" data-set="espace=verrouille">${ico('lock')}Verrouiller</button></div>`
          : `<div class="coffre"><span class="etat">${ico('lock')}Espace perso verrouillé</span><p>Vos dossiers clients sont masqués.</p><a class="btn btn-s btn-sm" href="espace-personnel.html">${ico('unlock')}Ouvrir</a></div>`}
        <div class="profil"><span class="av" aria-hidden="true">${qui[0]}</span><span class="qui"><b>${qui[1]}</b><span>${qui[2]}</span></span>
          <a class="btn-ico" href="#" aria-label="Se déconnecter">${ico('logout')}</a></div>
      </div>`;
    if (haut) {
      haut.className = 'haut-tel';
      haut.innerHTML = `<a class="logo" href="tableau-de-bord.html"><span class="sym">${ico('logo')}</span>NexaMind AI</a>
        <span class="badge ${ouvert ? 'b-perso' : ''}" aria-label="${ouvert ? 'Espace personnel ouvert' : 'Espace personnel verrouillé'}">${ico(ouvert ? 'unlock' : 'lock')}${ouvert ? 'Ouvert' : 'Verrouillé'}</span>
        <button class="btn-ico" type="button" data-side aria-expanded="false" aria-controls="side" aria-label="Ouvrir le menu">${ico('menu')}</button>`;
    }
  };

  const app = document.querySelector('.app');
  const fermerSide = () => {
    if (!app.classList.contains('side-ouverte')) return;
    app.classList.remove('side-ouverte');
    const b = haut && haut.querySelector('[data-side]');
    if (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Ouvrir le menu'); b.innerHTML = ico('menu'); b.focus(); }
  };
  if (!app.querySelector('.voile-side')) app.insertAdjacentHTML('beforeend', '<div class="voile-side" data-side-fermer></div>');

  const ecran = document.querySelector('.ecran');
  const maj = () => {
    Object.entries(etat).forEach(([k, v]) => { ecran.dataset[k] = v; });
    dessinerSide();
    document.querySelectorAll('[data-si]').forEach(el => { el.hidden = !vrai(el.dataset.si); });
    outil.querySelectorAll('button[data-cle]').forEach(b => b.setAttribute('aria-pressed', String(etat[b.dataset.cle] === b.dataset.val)));
    if (M.apres) M.apres(etat);
    poserIcones();
  };
  window.majMaquette = (k, v) => { etat[k] = v; maj(); };

  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-cle]');
    if (b) { etat[b.dataset.cle] = b.dataset.val; fermerSide(); maj(); return; }
    const s = e.target.closest('[data-set]');
    if (s) {
      e.preventDefault();
      s.dataset.set.split(';').forEach(p => { const [k, v] = p.split('='); etat[k] = v; });
      fermerSide();
      maj();
      return;
    }
    const m = e.target.closest('[data-side]');
    if (m) {
      const ouvre = !app.classList.contains('side-ouverte');
      app.classList.toggle('side-ouverte', ouvre);
      m.setAttribute('aria-expanded', String(ouvre));
      m.setAttribute('aria-label', ouvre ? 'Fermer le menu' : 'Ouvrir le menu');
      m.innerHTML = ico(ouvre ? 'x' : 'menu');
      if (ouvre) side.querySelector('nav a')?.focus();
      return;
    }
    if (e.target.closest('[data-side-fermer]')) fermerSide();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    fermerSide();
    if (M.echap) M.echap(etat, maj);
  });
  document.addEventListener('submit', e => e.preventDefault());

  maj();
}
