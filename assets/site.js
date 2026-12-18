/* Anyu Logistic — shared UI behaviours (opening loader, menu, pill header, scroll reveal, scroll fx) */
(function(){
  'use strict';

  /* ---------- Opening loader: count 000 -> 100 while the CSS curtain plays ---------- */
  function initLoader(){
    var num = document.getElementById('ldNum');
    if (!num) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce){ num.textContent = '100'; return; }
    var dur = 880, start = null;
    function pad3(v){ return (v < 10 ? '00' : v < 100 ? '0' : '') + v; }
    function tick(){
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 2);
      num.textContent = pad3(Math.round(eased * 100));
      if (p < 1) setTimeout(tick, 16);
    }
    tick();
  }

  /* ---------- Scroll feedback: top progress rail + --sy (px scrolled) for parallax ---------- */
  function initScrollFx(){
    var bar = document.createElement('div');
    bar.className = 's-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    document.body.appendChild(bar);
    var fill = bar.firstChild, root = document.documentElement, queued = false;
    function update(){
      queued = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      var p = Math.max(0, Math.min(1, y / max));
      fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      root.style.setProperty('--sy', String(Math.round(y)));
    }
    function onScroll(){
      if (queued) return;
      queued = true;
      setTimeout(update, 16);
    }
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  var revealQueued = false;

  function revealCheck(){
    revealQueued = false;
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var els = document.querySelectorAll('.reveal:not(.in)');
    for (var i = 0; i < els.length; i++){
      var r = els[i].getBoundingClientRect();
      if (r.top < vh * 0.94) els[i].classList.add('in');
    }
  }

  function scheduleReveal(){
    if (revealQueued || !document.documentElement.classList.contains('reveal-ready')) return;
    revealQueued = true;
    setTimeout(revealCheck, 24);
  }

  // Exposed immediately: inline render() scripts call this after injecting cards.
  window.observeReveal = scheduleReveal;

  function initReveal(){
    // section headings join the reveal system (also drives the hand-drawn squiggle stroke-in)
    document.querySelectorAll('.section-title').forEach(function(el){ el.classList.add('reveal'); });
    document.documentElement.classList.add('reveal-ready');
    scheduleReveal();
    window.addEventListener('scroll', scheduleReveal, { passive: true });
    window.addEventListener('resize', scheduleReveal);
    window.addEventListener('load', scheduleReveal);
    setTimeout(scheduleReveal, 80);
    // Safety net: if anything on the page throws, never leave content hidden.
    window.addEventListener('error', function(){
      document.querySelectorAll('.reveal:not(.in)').forEach(function(el){ el.classList.add('in'); });
    });
  }

  function initHeader(){
    var header = document.querySelector('header');
    if (header){
      var onScroll = function(){ header.classList.toggle('scrolled', window.scrollY > 6); };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  function initMenu(){
    var btn = document.querySelector('.menu-btn');
    var links = document.querySelector('.nav-links');
    if (!btn || !links) return;
    function setOpen(open){
      links.classList.toggle('open', open);
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      setOpen(!links.classList.contains('open'));
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ setOpen(false); });
    });
    document.addEventListener('click', function(e){
      if (links.classList.contains('open') && !links.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function(){
      if (window.innerWidth > 980) setOpen(false);
    });
  }

  function init(){
    initLoader();
    initHeader();
    initMenu();
    initReveal();
    initScrollFx();
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
