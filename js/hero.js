/* Animation de la page d'accueil EBAS (environ 5 s, une seule fois) :
   - le fond passe du dessin technique à la photographie (CSS, classe .is-animating) ;
   - un pinceau peint le B de « BÂTIR » (The Seasons, vert #1b4f08)
     puis le A de « L'ART » (Cinzel Decorative, bleu #1e366d) en suivant leur tracé.
   Aucune navigation n'est déclenchée : la page reste stable à la fin. */
(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  if (!hero) return;
  var targets = Array.prototype.slice.call(hero.querySelectorAll('.paint'));
  var brush = hero.querySelector('.brush');
  var NS = 'http://www.w3.org/2000/svg';
  var START = window.__heroStart || performance.now();

  // Tracés approximatifs de chaque lettre, en fractions de sa boîte (x, y) ;
  // null = le pinceau se lève.
  var STROKES = {
    B: [[0.22, 0.02], [0.22, 0.98], null,
        [0.18, 0.06], [0.55, 0.05], [0.80, 0.16], [0.82, 0.32], [0.62, 0.47], [0.30, 0.50],
        [0.68, 0.53], [0.90, 0.68], [0.86, 0.88], [0.58, 0.97], [0.18, 0.95]],
    A: [[0.08, 0.97], [0.50, 0.03], [0.92, 0.97], null,
        [0.26, 0.64], [0.74, 0.64]]
  };

  function lockWidths() {
    targets.forEach(function (span) {
      span.style.width = '';
      var fs = parseFloat(getComputedStyle(span).fontSize);
      var w1 = span.getBoundingClientRect().width;
      span.classList.add('painted');
      var w2 = span.getBoundingClientRect().width;
      span.classList.remove('painted');
      span.style.width = (Math.max(w1, w2) / fs) + 'em';
    });
  }

  function finish() {
    targets.forEach(function (s) {
      s.classList.add('painted');
      var svg = s.querySelector('svg');
      if (svg) svg.remove();
    });
    if (brush) brush.classList.remove('on');
    hero.classList.remove('is-animating');
    hero.classList.add('is-done');
  }

  if (hero.classList.contains('is-done') || !targets.length || !window.SVGElement) {
    finish();
    return;
  }

  function buildOverlay(span) {
    // Style final de la lettre
    span.classList.add('painted');
    var fcs = getComputedStyle(span);
    var final = {
      family: fcs.fontFamily, weight: fcs.fontWeight, style: fcs.fontStyle,
      color: fcs.color, size: parseFloat(fcs.fontSize)
    };
    span.classList.remove('painted');

    // Ligne de base dans la boîte de la lettre
    var mk = document.createElement('i');
    mk.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    span.appendChild(mk);
    var base = mk.offsetTop;
    span.removeChild(mk);

    var W = span.offsetWidth, H = span.offsetHeight, pad = final.size * 0.6;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', W + 2 * pad);
    svg.setAttribute('height', H + 2 * pad);
    svg.setAttribute('viewBox', (-pad) + ' ' + (-pad) + ' ' + (W + 2 * pad) + ' ' + (H + 2 * pad));
    svg.style.left = (-pad) + 'px';
    svg.style.top = (-pad) + 'px';

    var id = 'paint-mask-' + span.getAttribute('data-paint');
    var defs = document.createElementNS(NS, 'defs');
    var mask = document.createElementNS(NS, 'mask');
    mask.setAttribute('id', id);
    mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', -pad); mask.setAttribute('y', -pad);
    mask.setAttribute('width', W + 2 * pad); mask.setAttribute('height', H + 2 * pad);
    var stroke = document.createElementNS(NS, 'path');
    var full = document.createElementNS(NS, 'rect');
    full.setAttribute('x', -pad); full.setAttribute('y', -pad);
    full.setAttribute('width', W + 2 * pad); full.setAttribute('height', H + 2 * pad);
    full.setAttribute('fill', '#fff'); full.setAttribute('opacity', '0');
    mask.appendChild(stroke); mask.appendChild(full);
    defs.appendChild(mask); svg.appendChild(defs);

    var text = document.createElementNS(NS, 'text');
    text.textContent = span.textContent.trim().toUpperCase();
    text.setAttribute('x', W / 2);
    text.setAttribute('y', base);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('fill', final.color);
    text.style.fontFamily = final.family;
    text.style.fontWeight = final.weight;
    text.style.fontStyle = final.style;
    text.style.fontSize = final.size + 'px';
    text.setAttribute('mask', 'url(#' + id + ')');
    svg.appendChild(text);
    span.appendChild(svg);

    // Tracé du pinceau dans la boîte réelle du glyphe
    var bb = text.getBBox();
    var pts = STROKES[span.getAttribute('data-paint')] || STROKES.A;
    var d = '', move = true;
    pts.forEach(function (p) {
      if (!p) { move = true; return; }
      d += (move ? 'M' : 'L') + (bb.x + p[0] * bb.width).toFixed(1) + ' ' + (bb.y + p[1] * bb.height).toFixed(1) + ' ';
      move = false;
    });
    stroke.setAttribute('d', d);
    stroke.setAttribute('fill', 'none');
    stroke.setAttribute('stroke', '#fff');
    stroke.setAttribute('stroke-linecap', 'round');
    stroke.setAttribute('stroke-linejoin', 'round');
    stroke.setAttribute('stroke-width', Math.max(bb.width * 0.42, bb.height * 0.22));
    var len = stroke.getTotalLength();
    stroke.setAttribute('stroke-dasharray', len);
    stroke.setAttribute('stroke-dashoffset', len);

    return { svg: svg, stroke: stroke, full: full, len: len, color: final.color };
  }

  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

  function placeBrush(span, p) {
    var hr = hero.getBoundingClientRect(), sr = span.getBoundingClientRect();
    brush.style.transform = 'translate(' + (sr.left - hr.left + p.x) + 'px,' + (sr.top - hr.top + p.y) + 'px)';
  }

  function paint(span, dur) {
    return new Promise(function (resolve) {
      var o = buildOverlay(span);
      if (brush) {
        brush.style.setProperty('--paint', o.color);
        brush.classList.add('on');
      }
      var t0 = performance.now();
      (function frame(now) {
        var k = Math.min(1, (now - t0) / dur), e = ease(k), l = o.len * e;
        o.stroke.setAttribute('stroke-dashoffset', o.len - l);
        if (brush) placeBrush(span, o.stroke.getPointAtLength(l));
        if (k < 1) { requestAnimationFrame(frame); return; }
        // Complète la lettre (empattements, détails fins) en douceur
        var t1 = performance.now();
        (function fill(n) {
          var f = Math.min(1, (n - t1) / 220);
          o.full.setAttribute('opacity', f);
          if (f < 1) { requestAnimationFrame(fill); return; }
          span.classList.add('painted');
          o.svg.remove();
          resolve();
        })(t1);
      })(t0);
    });
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, Math.max(0, ms)); }); }

  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  var timeout = wait(2500).then(function () { return 'timeout'; });

  Promise.race([fontsReady, timeout]).then(function (r) {
    if (r === 'timeout') { finish(); return; }
    lockWidths();
    var elapsed = performance.now() - START;
    return wait(700 - elapsed)
      .then(function () { return paint(targets[0], 1300); })
      .then(function () { return wait(250); })
      .then(function () { return targets[1] ? paint(targets[1], 1200) : null; })
      .then(function () { return wait(150); })
      .then(finish);
  }).catch(finish);

  window.addEventListener('resize', function () {
    if (hero.classList.contains('is-done')) lockWidths();
  });
})();
