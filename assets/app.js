(function () {
  'use strict';

  // Mesure : n'envoie rien tant que le script Plausible n'est pas ajouté par build.py
  function track(name, props) {
    if (typeof window.plausible === 'function') window.plausible(name, props ? { props: props } : undefined);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (el) track(el.getAttribute('data-track'), { page: document.documentElement.getAttribute('data-page') || '' });
  });

  // menu mobile
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus();
      }
    });
  }

  // dates : pas de passé, départ après arrivée
  var today = new Date().toISOString().slice(0, 10);
  function $(id) { return document.getElementById(id); }
  ['q-in', 'q-out', 'f-in', 'f-out'].forEach(function (id) { if ($(id)) $(id).min = today; });
  function link(a, d) {
    if (!a || !d) return;
    a.addEventListener('change', function () {
      if (!a.value) return;
      var n = new Date(a.value); n.setDate(n.getDate() + 1);
      d.min = n.toISOString().slice(0, 10);
      if (d.value && d.value <= a.value) d.value = '';
    });
  }
  link($('q-in'), $('q-out')); link($('f-in'), $('f-out'));

  // la barre de réservation préremplit le formulaire (sur la page d'accueil)
  var quick = $('quick');
  if (quick) quick.addEventListener('submit', function () {
    $('f-in').value = $('q-in').value;
    $('f-out').value = $('q-out').value;
    $('f-n').value = $('q-n').value.charAt(0);
    track('Barre-dates');
  });

  // lien actif pour les sections de la page d'accueil
  var links = [].slice.call(document.querySelectorAll('.menu a[data-sec]'));
  if (links.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (l) { l.setAttribute('aria-current', l.getAttribute('data-sec') === e.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (l) { var s = $(l.getAttribute('data-sec')); if (s) io.observe(s); });
  }

  // avis : bouton pause
  var rev = document.querySelector('.reviews'), pause = document.querySelector('.rev-pause');
  if (rev && pause) {
    pause.addEventListener('click', function () {
      var p = rev.classList.toggle('paused');
      pause.setAttribute('aria-pressed', p);
      pause.textContent = p ? pause.getAttribute('data-play') : pause.getAttribute('data-pause');
    });
  }

  // formulaire (maquette : aucun envoi)
  var f = $('contact-form'), s = $('status');
  if (f && s) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [].slice.call(f.querySelectorAll('[required]')).filter(function (i) {
      return !i.value || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
    })[0];
    if (bad) {
      s.textContent = f.getAttribute('data-err') + ' ' + f.querySelector('label[for="' + bad.id + '"]').textContent.toLowerCase();
      bad.focus(); return;
    }
    s.textContent = f.getAttribute('data-ok');
    track('Demande-envoyee');
  });
})();
