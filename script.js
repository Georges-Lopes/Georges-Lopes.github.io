/* Portfolio de Georges Lopes : menu, choix du CV, sélecteur, études de cas, copie de l'e-mail. */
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

  /* Sélecteur : l'affichage est géré en CSS.
     Un lien en ?lecture=ops ouvre directement le site côté Product Ops. */
  if (new URLSearchParams(location.search).get('lecture') === 'ops') {
    $('#lecture-ops').checked = true;
  }

  /* Études de cas : chacune a son adresse (#projet-ryo, #projet-rat-creve, #projet-cv) */
  var etudes = $$('dialog.etude');
  var ouverteDepuisLaPage = false;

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
    if (!cible) ouverteDepuisLaPage = false;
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

  $$('.carte h3 a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!e.ctrlKey && !e.metaKey && !e.shiftKey) ouverteDepuisLaPage = true;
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
