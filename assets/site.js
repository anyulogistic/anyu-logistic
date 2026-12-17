/* Anyu Trading — shared UI behaviours (menu, sticky header, scroll reveal) */
(function(){
  'use strict';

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
    initHeader();
    initMenu();
    initReveal();
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
