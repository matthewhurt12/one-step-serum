(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-header nav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastFocus = null;

  const menuBackground = [
    document.querySelector('.skip-link'),
    document.querySelector('.announcement'),
    document.querySelector('main'),
    document.querySelector('footer'),
    header?.querySelector('.wordmark'),
    header?.querySelector('.header-action')
  ].filter((element) => element instanceof HTMLElement);

  const setMenuBackgroundInert = (enabled) => {
    menuBackground.forEach((element) => {
      if (enabled && !element.hasAttribute('inert')) {
        element.setAttribute('inert', '');
        element.dataset.menuInert = 'true';
      } else if (!enabled && element.dataset.menuInert === 'true') {
        element.removeAttribute('inert');
        delete element.dataset.menuInert;
      }
    });
  };

  const closeMenu = (restoreFocus = false) => {
    if (!toggle || !nav) return;
    document.body.classList.remove('menu-open');
    setMenuBackgroundInert(false);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus && lastFocus instanceof HTMLElement) lastFocus.focus();
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
      if (!willOpen) {
        closeMenu(true);
        return;
      }

      lastFocus = document.activeElement;
      document.body.classList.add('menu-open');
      setMenuBackgroundInert(true);
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation');
      const firstLink = nav.querySelector('a');
      if (firstLink instanceof HTMLElement) firstLink.focus();
    });

    nav.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement) closeMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (!document.body.classList.contains('menu-open')) return;
      if (event.key === 'Escape') {
        closeMenu(true);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [toggle, ...nav.querySelectorAll('a')].filter((item) => item instanceof HTMLElement);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    document.addEventListener('pointerdown', (event) => {
      if (document.body.classList.contains('menu-open') && header && !header.contains(event.target)) closeMenu(true);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1100) closeMenu(false);
    });

    document.documentElement.classList.add('js');
  }

  let scrollQueued = false;
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 16);
    scrollQueued = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(updateHeader);
      scrollQueued = true;
    }
  }, { passive: true });
  updateHeader();

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealTargets = [...document.querySelectorAll('main > section, main > .policy-layout')].slice(1);
    document.documentElement.classList.add('motion-ready');
    revealTargets.forEach((target) => target.setAttribute('data-reveal', ''));

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealTargets.forEach((target) => revealObserver.observe(target));
  }

  const trackedSections = document.querySelectorAll('.policy-content section[id], .journal-article[id], .product-page section[id]');
  const indexLinks = document.querySelectorAll('.policy-index a, .article-index a, .product-section-rail a');
  if (trackedSections.length && indexLinks.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      indexLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${visible.target.id}`));
    }, { rootMargin: '-25% 0px -58% 0px', threshold: [0.05, 0.25, 0.5] });
    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  if (!reducedMotion && document.querySelector('.journal-article')) {
    const meter = document.createElement('div');
    meter.className = 'reading-meter';
    meter.setAttribute('aria-hidden', 'true');
    document.body.appendChild(meter);

    const updateMeter = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
      meter.style.transform = `scaleX(${progress})`;
    };
    window.addEventListener('scroll', updateMeter, { passive: true });
    updateMeter();
  }
})();
