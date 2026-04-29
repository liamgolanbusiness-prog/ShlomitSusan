/* ============================================================
   שלומית סוסן · Brow Atelier
   Interactions: reveals · 3D tilt · parallax · menu · counters
   ============================================================ */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  // ----------------------------------------------------------
  // Year stamp in footer
  // ----------------------------------------------------------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ----------------------------------------------------------
  // Sticky nav background on scroll
  // ----------------------------------------------------------
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ----------------------------------------------------------
  // Mobile menu
  // ----------------------------------------------------------
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'סגור תפריט' : 'פתח תפריט');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      setMenu(!open);
    });
  }
  if (menu) {
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  // ----------------------------------------------------------
  // Reveal-on-scroll using IntersectionObserver
  // ----------------------------------------------------------
  const revealEls = document.querySelectorAll('[data-reveal]');
  revealEls.forEach(el => {
    const d = parseInt(el.dataset.delay || '0', 10);
    if (d) el.style.setProperty('--delay', d + 'ms');
  });

  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  // ----------------------------------------------------------
  // 3D tilt effect on cards (data-tilt)
  // ----------------------------------------------------------
  const tiltEls = document.querySelectorAll('[data-tilt]');
  if (!reduced && !isTouch) {
    tiltEls.forEach(el => {
      const max = 6; // degrees
      let rect = null;
      let raf = 0;

      const apply = (rx, ry) => {
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      };

      el.addEventListener('mouseenter', () => {
        rect = el.getBoundingClientRect();
        el.style.transition = 'transform .15s ease-out';
      });
      el.addEventListener('mousemove', (e) => {
        if (!rect) rect = el.getBoundingClientRect();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          apply(-y * max, x * max);
        });
      });
      el.addEventListener('mouseleave', () => {
        cancelAnimationFrame(raf);
        el.style.transition = 'transform .6s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
        rect = null;
      });
    });
  }

  // ----------------------------------------------------------
  // Hero subtle parallax on mouse move (desktop only)
  // ----------------------------------------------------------
  const hero = document.querySelector('.hero');
  const heroPortrait = document.querySelector('.hero__portrait-frame');
  const heroDots = document.querySelectorAll('.hero__dots span');
  const heroArc = document.querySelector('.hero__arc');

  if (hero && !reduced && !isTouch) {
    let raf = 0;
    hero.addEventListener('mousemove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5);
        const y = (e.clientY / window.innerHeight - 0.5);
        if (heroPortrait) {
          heroPortrait.style.transform = `translateY(-10%) rotate(-2deg) translate3d(${x * -14}px, ${y * -10}px, 0)`;
        }
        if (heroArc) {
          heroArc.style.transform = `translate3d(${x * 8}px, ${y * 6}px, 0)`;
        }
        heroDots.forEach((d, i) => {
          const f = (i + 1) * 6;
          d.style.transform = `translate3d(${x * f}px, ${y * f}px, 0)`;
        });
      });
    });
  }

  // ----------------------------------------------------------
  // Number counters
  // ----------------------------------------------------------
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const end = parseInt(el.dataset.count, 10);
        if (reduced) { el.textContent = end; counterIO.unobserve(el); return; }
        const dur = 1600;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.floor(eased * end).toLocaleString('he-IL');
          if (t < 1) requestAnimationFrame(tick);
          else el.textContent = end.toLocaleString('he-IL');
        };
        requestAnimationFrame(tick);
        counterIO.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(c => counterIO.observe(c));
  }

  // ----------------------------------------------------------
  // Smooth-scroll for in-page anchors
  // ----------------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  // ----------------------------------------------------------
  // Hide mobile-cta on scroll up to nav, show again on scroll
  // (improves UX so it doesn't compete with hero)
  // ----------------------------------------------------------
  const mobileCta = document.querySelector('.mobile-cta');
  if (mobileCta) {
    let lastY = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      if (y < 200) mobileCta.style.transform = 'translateY(110%)';
      else mobileCta.style.transform = 'translateY(0)';
      lastY = y;
    };
    mobileCta.style.transition = 'transform .35s cubic-bezier(0.22, 1, 0.36, 1)';
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  // ----------------------------------------------------------
  // Image fallback — graceful degradation if a media file 404s
  // ----------------------------------------------------------
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      img.style.background = 'linear-gradient(135deg, #d4a574 0%, #6b3a2a 100%)';
      img.removeAttribute('src');
    }, { once: true });
  });

})();
