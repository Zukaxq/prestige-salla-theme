/**
 * Prestige Theme Enhancements
 * Loaded alongside Salla's app.js to add Prestige-specific behaviors:
 *   • Loading bar on page navigation
 *   • Scroll-reveal animations
 *   • Smooth header show/hide on scroll
 *   • Image zoom on hover for product cards
 *   • Smooth sticky header transitions
 */

(function() {
  'use strict';

  // ─────────────────────────────────────────────────────────
  // LOADING BAR
  // ─────────────────────────────────────────────────────────
  const loadingBar = document.createElement('div');
  loadingBar.className = 'prestige-loading-bar';
  loadingBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(loadingBar);

  function showLoadingBar() {
    loadingBar.classList.remove('is-complete');
    loadingBar.classList.add('is-loading');
  }
  function hideLoadingBar() {
    loadingBar.classList.add('is-complete');
    setTimeout(() => loadingBar.classList.remove('is-loading', 'is-complete'), 600);
  }

  // Track link clicks for visible loading feedback
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
    if (link.target === '_blank') return;
    if (link.hostname && link.hostname !== window.location.hostname) return;
    showLoadingBar();
  });
  window.addEventListener('pageshow', hideLoadingBar);
  window.addEventListener('load', hideLoadingBar);

  // ─────────────────────────────────────────────────────────
  // SCROLL REVEAL
  // ─────────────────────────────────────────────────────────
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

    function attachReveal() {
      document.querySelectorAll('section, .home-block, salla-products-list, salla-products-slider, .reveal-on-scroll').forEach((el) => {
        if (!el.classList.contains('reveal-on-scroll')) el.classList.add('reveal-on-scroll');
        io.observe(el);
      });
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', attachReveal);
    } else {
      attachReveal();
    }
  }

  // ─────────────────────────────────────────────────────────
  // SMOOTH HEADER (show/hide on scroll up/down)
  // ─────────────────────────────────────────────────────────
  const header = document.querySelector('.store-header');
  if (header) {
    let lastY = 0;
    let ticking = false;

    function updateHeader() {
      const y = window.scrollY;
      const diff = y - lastY;

      if (y > 80) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }

      if (diff > 30 && y > 200) {
        header.classList.add('is-hidden');
      } else if (diff < -10) {
        header.classList.remove('is-hidden');
      }

      lastY = y;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });
  }

  // ─────────────────────────────────────────────────────────
  // RECENTLY VIEWED PRODUCTS (localStorage)
  // ─────────────────────────────────────────────────────────
  function trackRecentlyViewed() {
    const productMeta = document.querySelector('meta[name="prestige:product"]');
    if (!productMeta) return;
    try {
      const product = JSON.parse(productMeta.content);
      if (!product.id) return;
      const key = 'prestige_recently_viewed';
      let list = JSON.parse(localStorage.getItem(key) || '[]');
      list = list.filter((p) => p.id !== product.id);
      list.unshift(product);
      list = list.slice(0, 20);
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) { /* ignore */ }
  }
  if (document.readyState === 'complete') trackRecentlyViewed();
  else window.addEventListener('load', trackRecentlyViewed);

  // ─────────────────────────────────────────────────────────
  // SMOOTH SCROLL FOR HASH LINKS
  // ─────────────────────────────────────────────────────────
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

})();
