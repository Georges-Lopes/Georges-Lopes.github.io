/* Portfolio de Georges Lopes : menu, choix du CV, bascule entre les deux faces, tracé de l'accueil,
   études de cas, copie de l'e-mail. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Menu mobile */
  var menu = $('#menu');
  var boutonMenu = $('.menu-bouton');
  function basculerMenu(ouvert) {
    menu.classList.toggle('ouvert', ouvert);
    boutonMenu.setAttribute('aria-expanded', String(ouvert));
    boutonMenu.textContent = ouvert ? 'Fermer' : 'Menu';
  }
  boutonMenu.addEventListener('click', function () {
    basculerMenu(!menu.classList.contains('ouvert'));
  });
  $$('nav a', menu).forEach(function (a) {
    a.addEventListener('click', function () { basculerMenu(false); });
  });

  /* Choix du CV : se ferme au clic à l'extérieur, après un choix ou avec Échap */
  var choixCv = $('.cv');
  document.addEventListener('click', function (e) {
    if (choixCv.open && (!choixCv.contains(e.target) || e.target.closest('a'))) choixCv.open = false;
    if (menu.classList.contains('ouvert') && !e.target.closest('.entete')) basculerMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (choixCv.open) {
      choixCv.open = false;
      $('summary', choixCv).focus();
    } else if (menu.classList.contains('ouvert')) {
      basculerMenu(false);
      boutonMenu.focus();
    }
  });

  /* L'endroit et l'envers : l'affichage est géré en CSS par le bouton radio coché.
     Le changement part du point cliqué, si le navigateur sait animer la page. */
  var racine = document.documentElement;
  var lectures = { design: $('#lecture-design'), ops: $('#lecture-ops') };
  var dock = $('.dock');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  function majDock() {
    $$('button', dock).forEach(function (b) {
      b.setAttribute('aria-pressed', String(lectures[b.dataset.vers].checked));
    });
  }
  function basculer(vers, x, y) {
    if (lectures[vers].checked) return;
    var changer = function () { lectures[vers].checked = true; majDock(); };
    if (!document.startViewTransition || calme.matches) { changer(); return; }
    racine.style.setProperty('--x', x + 'px');
    racine.style.setProperty('--y', y + 'px');
    document.startViewTransition(changer);
  }
  $$('.onglets label').forEach(function (l) {
    l.addEventListener('click', function (e) {
      e.preventDefault();
      var champ = document.getElementById(l.htmlFor);
      champ.focus({ preventScroll: true });
      basculer(champ.value, e.clientX, e.clientY);
    });
  });
  $$('button', dock).forEach(function (b) {
    b.addEventListener('click', function (e) {
      var r = b.getBoundingClientRect();
      basculer(b.dataset.vers, e.clientX || r.x + r.width / 2, e.clientY || r.y);
    });
  });
  Object.keys(lectures).forEach(function (k) { lectures[k].addEventListener('change', majDock); });
  /* Un lien en ?lecture=ops ouvre directement le site côté Product Ops. */
  if (new URLSearchParams(location.search).get('lecture') === 'ops') lectures.ops.checked = true;
  majDock();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (v) { dock.hidden = v[0].isIntersecting; }).observe($('.onglets'));
  }

  /* Le circuit arrive de la page et entre dans le téléphone */
  var une = $('.une');
  var trait = $('.trace path');
  var arrets = $$('.trace circle');
  function tracer() {
    var u = une.getBoundingClientRect();
    var t = $('.scene').getBoundingClientRect();
    var o = $('.onglets').getBoundingClientRect();
    var y = $('.s-entree').getBoundingClientRect();
    var ep = parseFloat(getComputedStyle(trait).strokeWidth);
    var large = u.width > 760;
    var entree = t.left - u.left + 24;
    var haut = y.top + y.height / 2 - u.top;
    var bas = large ? Math.min(u.height - ep * 1.1, o.bottom - u.top + ep * 2.6) : haut;
    var virage = large ? entree - 24 - Math.max(ep * 2.6, (t.left - o.right) * .3) : 0;
    trait.setAttribute('d', large ? 'M-40 ' + bas + 'H' + virage + 'V' + haut + 'H' + entree : 'M-40 ' + haut + 'H' + entree);
    var points = large ? [[o.left - u.left + ep, bas], [virage, bas]] : [[-99, 0], [(t.left - u.left) * .45, haut]];
    arrets.forEach(function (c, i) {
      c.setAttribute('cx', points[i][0]);
      c.setAttribute('cy', points[i][1]);
      c.setAttribute('r', ep * .95);
    });
  }
  tracer();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tracer);
  if ('ResizeObserver' in window) new ResizeObserver(tracer).observe(une);

  /* Études de cas : chacune a son adresse (#projet-ryo, #projet-rat-creve, #projet-cv) */
  var etudes = $$('dialog.etude');
  var ouverteDepuisLaPage = false;
  var declencheur = null;
  var auClavier = false;

  function etudeDemandee() {
    return etudes.find(function (d) { return '#' + d.id === location.hash; });
  }
  function synchroniser() {
    var cible = etudeDemandee();
    etudes.forEach(function (d) { if (d !== cible && d.open) d.close(); });
    if (cible && !cible.open) {
      cible.showModal();
      cible.scrollTop = 0;
    }
    if (!cible) {
      ouverteDepuisLaPage = false;
      /* Le retour en arrière peut faire perdre le focus : on le rend au lien d'origine. */
      var lien = declencheur;
      declencheur = null;
      if (lien) setTimeout(function () {
        if (document.activeElement === document.body) lien.focus({ preventScroll: true, focusVisible: auClavier });
      }, 60);
    }
  }
  function fermer() {
    if (ouverteDepuisLaPage) {
      history.back();
    } else {
      history.replaceState(null, '', '#projets');
      synchroniser();
      $('#projets').scrollIntoView();
    }
  }

  $$('.projet h3 a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      ouverteDepuisLaPage = true;
      declencheur = a;
      auClavier = e.detail === 0;
    });
  });
  $$('a[data-suite]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      synchroniser();
    });
  });
  etudes.forEach(function (d) {
    $('.fermer', d).addEventListener('click', fermer);
    d.addEventListener('cancel', function (e) { e.preventDefault(); fermer(); });
    d.addEventListener('close', function () {
      if (location.hash === '#' + d.id) history.replaceState(null, '', '#projets');
    });
  });
  window.addEventListener('hashchange', synchroniser);
  window.addEventListener('popstate', synchroniser);
  synchroniser();

  /* Visuel manquant : l'emplacement « Visuel à venir » reste visible */
  $$('.cadre-image img').forEach(function (img) {
    var retirer = function () { img.remove(); };
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) retirer();
    else img.addEventListener('error', retirer);
  });

  /* Copie de l'adresse e-mail */
  var copier = $('.copier');
  var statut = $('.copie-ok');
  copier.addEventListener('click', function () {
    var adresse = copier.dataset.copie;
    var dire = function (texte) {
      statut.textContent = texte;
      setTimeout(function () { statut.textContent = ''; }, 4000);
    };
    var secours = function () {
      var champ = document.createElement('textarea');
      champ.value = adresse;
      champ.style.position = 'fixed';
      champ.style.opacity = '0';
      document.body.appendChild(champ);
      champ.select();
      var ok = document.execCommand('copy');
      champ.remove();
      copier.focus();
      dire(ok ? 'Adresse copiée' : adresse);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(adresse).then(function () { dire('Adresse copiée'); }, secours);
    } else {
      secours();
    }
  });
})();
