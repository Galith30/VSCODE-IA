/* Maquettes NexaMind AI — script commun.
   - construit l'outil de maquette (choix de l'état, de l'écran, du rôle…) ;
   - construit la barre de menu de l'application ;
   - affiche ou masque les blocs marqués data-si="cle:valeur1,valeur2;cle2:valeur".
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
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    send: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/>',
    upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 3v5.5h-5.5"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  window.ico = ico;
  const poserIcones = (racine = document) =>
    racine.querySelectorAll('[data-ico]:not([data-ok])').forEach(el => {
      el.insertAdjacentHTML('afterbegin', ico(el.dataset.ico));
      el.dataset.ok = 1;
    });
  window.poserIcones = poserIcones;

  const M = window.MAQUETTE;
  const etat = Object.assign({ vue: 'ordi' }, M.etat);
  window.etatMaquette = etat;
  const controles = [...M.controles, { cle: 'vue', libelle: 'Écran', options: [['ordi', 'Ordinateur'], ['tel', 'Téléphone']] }];

  const vrai = expr => expr.split(';').every(c => {
    const [k, v] = c.split(':');
    return v.split(',').includes(String(etat[k]));
  });

  /* Outil de maquette */
  const outil = document.getElementById('outil');
  outil.className = 'outil';
  outil.setAttribute('aria-label', 'Outil de maquette : ne fait pas partie de l’application');
  outil.innerHTML = `<div class="outil-in">
    <div class="outil-titre"><strong>Maquette · ${M.titre}</strong><a href="index.html">← Toutes les maquettes</a><span>Données fictives</span></div>
    ${controles.map(c => `<div class="grp" role="group" aria-label="${c.libelle}"${c.si ? ` data-si="${c.si}"` : ''}>
      <span class="grp-l">${c.libelle}</span>
      <div class="seg">${c.options.map(([v, l]) => `<button type="button" data-cle="${c.cle}" data-val="${v}">${l}</button>`).join('')}</div>
    </div>`).join('')}
  </div>`;

  /* Barre de menu de l'application */
  const barre = document.getElementById('barre');
  const liens = [
    ['dashboard', 'tableau-de-bord.html', 'Tableau de bord', 'home'],
    ['assistant', 'assistant.html', 'Assistant', 'chat'],
    ['bibliotheque', 'bibliotheque.html', 'Bibliothèque', 'book'],
    ['admin', 'ecrans-secondaires.html#admin', 'Administration', 'admin']
  ];
  const dessinerBarre = () => {
    if (!barre) return;
    const admin = etat.role === 'admin';
    const esp = etat.espace || 'verrouille';
    const ouvert = ['ouvert', 'ouvert-vide', 'archive', 'avertissement'].includes(esp);
    const aCreer = esp === 'a-creer';
    const qui = admin ? ['SM', 'Sophie Martin', 'Administratrice'] : (M.page === 'dashboard' && etat.etat === 'vide') ? ['KB', 'Karim Benali', 'Collaborateur'] : ['LM', 'Léa Moreau', 'Collaboratrice'];
    const vis = liens.filter(l => l[0] !== 'admin' || admin);
    const cad = ouvert
      ? `<a class="cadenas ouvert" href="bibliotheque.html" aria-label="Espace personnel ouvert">${ico('unlock')}<span class="txt">Espace ouvert</span></a>`
      : `<a class="cadenas" href="bibliotheque.html" aria-label="${aCreer ? 'Créer mon espace personnel' : 'Espace personnel verrouillé'}">${ico('lock')}<span class="txt">${aCreer ? 'Créer mon espace' : 'Espace verrouillé'}</span></a>`;
    barre.className = 'barre';
    barre.innerHTML = `
      <a class="logo" href="tableau-de-bord.html"><span class="sym">${ico('logo')}</span>NexaMind AI</a>
      <nav class="nav" aria-label="Menu principal">${vis.map(l => `<a href="${l[1]}"${l[0] === M.page ? ' aria-current="page"' : ''}>${l[2]}</a>`).join('')}</nav>
      <div class="droite">${cad}
        <button class="avatar" type="button" aria-label="Mon compte : ${qui[1]}"><span>${qui[0]}</span></button>
        <button class="burger" type="button" data-menu aria-expanded="false" aria-controls="panneau-menu" aria-label="Ouvrir le menu">${ico('menu')}</button>
      </div>
      <div class="panneau-menu" id="panneau-menu">
        <nav aria-label="Menu principal (mobile)">${vis.map(l => `<a class="lien" href="${l[1]}"${l[0] === M.page ? ' aria-current="page"' : ''}>${ico(l[3])}${l[2]}</a>`).join('')}</nav>
        <hr>
        <a class="lien" href="bibliotheque.html">${ico(ouvert ? 'unlock' : 'lock')}${ouvert ? 'Mon espace personnel (ouvert)' : aCreer ? 'Créer mon espace personnel' : 'Ouvrir mon espace personnel'}</a>
        <hr>
        <p class="qui">${qui[1]} · ${qui[2]}</p>
        <a class="lien" href="ecrans-secondaires.html#connexion">${ico('logout')}Se déconnecter</a>
      </div>`;
    const app = barre.closest('.app');
    if (app && !app.querySelector('.voile-menu')) app.insertAdjacentHTML('beforeend', '<div class="voile-menu" data-menu-fermer></div>');
  };

  const ecran = document.querySelector('.ecran');
  const fermerMenu = () => {
    const app = document.querySelector('.app');
    if (!app || !app.classList.contains('menu-ouvert')) return;
    app.classList.remove('menu-ouvert');
    const b = app.querySelector('[data-menu]');
    if (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Ouvrir le menu'); b.innerHTML = ico('menu'); b.focus(); }
  };

  const maj = () => {
    Object.entries(etat).forEach(([k, v]) => { ecran.dataset[k] = v; });
    dessinerBarre();
    document.querySelectorAll('[data-si]').forEach(el => { el.hidden = !vrai(el.dataset.si); });
    outil.querySelectorAll('button[data-cle]').forEach(b => b.setAttribute('aria-pressed', String(etat[b.dataset.cle] === b.dataset.val)));
    poserIcones();
    if (M.apres) M.apres(etat);
  };
  window.majMaquette = (k, v) => { etat[k] = v; maj(); };

  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-cle]');
    if (b) { etat[b.dataset.cle] = b.dataset.val; fermerMenu(); maj(); return; }
    const s = e.target.closest('[data-set]');
    if (s) {
      e.preventDefault();
      s.dataset.set.split(';').forEach(p => { const [k, v] = p.split('='); etat[k] = v; });
      maj();
      return;
    }
    const m = e.target.closest('[data-menu]');
    if (m) {
      const app = m.closest('.app');
      const ouvre = !app.classList.contains('menu-ouvert');
      app.classList.toggle('menu-ouvert', ouvre);
      m.setAttribute('aria-expanded', String(ouvre));
      m.setAttribute('aria-label', ouvre ? 'Fermer le menu' : 'Ouvrir le menu');
      m.innerHTML = ico(ouvre ? 'x' : 'menu');
      if (ouvre) document.querySelector('#panneau-menu a')?.focus();
      return;
    }
    if (e.target.closest('[data-menu-fermer]')) fermerMenu();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerMenu(); });
  document.addEventListener('submit', e => e.preventDefault());

  maj();
}
