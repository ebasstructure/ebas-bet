(function () {
  'use strict';

  var t = function (k) { return window.t ? window.t(k) : k; };

  // Menu mobile (ouverture uniquement au clic)
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.toggle'));
      nav.classList.toggle('open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  // Agrandissement des images (sans quitter la page)
  var box = document.querySelector('.lightbox');
  if (box && typeof box.showModal === 'function') {
    var img = box.querySelector('img');
    document.querySelectorAll('a.zoom').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var inner = a.querySelector('img');
        img.src = a.getAttribute('href');
        img.alt = inner ? inner.alt : '';
        box.showModal();
      });
    });
    box.querySelector('.lightbox-close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  }

  // Formulaire de contact (Formspree)
  var form = document.querySelector('.contact-form');
  if (form) {
    var statut = form.querySelector('.form-status');
    form.addEventListener('submit', function (evt) {
      evt.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form.action.indexOf('VOTRE_ID') !== -1) {
        statut.className = 'form-status error';
        statut.textContent = t('form.notConfigured');
        return;
      }
      var bouton = form.querySelector('button[type="submit"]');
      bouton.disabled = true;
      statut.className = 'form-status';
      statut.textContent = t('form.sending');

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        statut.className = 'form-status ok';
        statut.textContent = t('form.success');
      }).catch(function () {
        statut.className = 'form-status error';
        statut.textContent = t('form.error');
      }).finally(function () {
        bouton.disabled = false;
      });
    });
  }
})();
