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

  const formulaFilm = document.querySelector('[data-formula-film]');
  if (formulaFilm) {
    const controls = [...formulaFilm.querySelectorAll('[data-formula-control]')];
    const frames = [...formulaFilm.querySelectorAll('[data-formula-frame]')];
    const steps = [...formulaFilm.querySelectorAll('[data-formula-step]')];
    const thumbs = [...formulaFilm.querySelectorAll('[data-formula-thumb]')];
    const progress = formulaFilm.querySelector('[data-formula-progress]');
    const current = formulaFilm.querySelector('[data-formula-current]');
    const visual = formulaFilm.querySelector('[data-formula-visual]');
    const desktopFormula = window.matchMedia('(min-width: 901px)');
    const formulaMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canScrubFormula = () => Boolean(visual) && desktopFormula.matches && !formulaMotion.matches;
    const clampFormula = (value) => Math.max(0, Math.min(1, value));
    const smoothFormula = (value) => {
      const amount = clampFormula(value);
      return amount * amount * amount * ((amount * ((amount * 6) - 15)) + 10);
    };
    let activeFormulaIndex = -1;

    const activateFormulaStage = (requestedIndex) => {
      const index = Math.max(0, Math.min(steps.length - 1, requestedIndex));
      if (index === activeFormulaIndex) return;

      activeFormulaIndex = index;
      const step = steps[index];
      const key = step.dataset.formulaStep;
      formulaFilm.dataset.activeStage = key;
      frames.forEach((frame, frameIndex) => frame.classList.toggle('is-active', frameIndex === index));
      steps.forEach((item, stepIndex) => item.classList.toggle('is-active', stepIndex === index));
      thumbs.forEach((thumb, thumbIndex) => thumb.classList.toggle('is-active', thumbIndex === index));
      controls.forEach((control, controlIndex) => {
        const active = controlIndex === index;
        control.classList.toggle('is-active', active);
        if (active) control.setAttribute('aria-current', 'step');
        else control.removeAttribute('aria-current');
      });

      if (progress) progress.textContent = `${String(index + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
      if (current) current.textContent = step.dataset.formulaLabel || '';
    };

    controls.forEach((control) => {
      control.addEventListener('click', () => {
        const index = steps.findIndex((step) => step.dataset.formulaStep === control.dataset.formulaControl);
        if (index >= 0) activateFormulaStage(index);
      });
    });

    let formulaStageCenters = [];
    let formulaGeometryDirty = true;
    let formulaFrameRequest = 0;

    const measureFormulaStages = () => {
      formulaStageCenters = steps.map((step) => {
        const bounds = step.getBoundingClientRect();
        return window.scrollY + bounds.top + (bounds.height / 2);
      });
      formulaGeometryDirty = false;
    };

    const paintFormulaPair = (fromIndex, toIndex, mix) => {
      frames.forEach((frame, index) => {
        let opacity = 0;
        let scale = 1.012;
        let layer = 0;

        if (fromIndex === toIndex && index === fromIndex) {
          opacity = 1;
          scale = 1;
          layer = 2;
        } else if (index === fromIndex) {
          opacity = mix >= .9999 ? 0 : 1;
          scale = 1 + (mix * .006);
          layer = 1;
        } else if (index === toIndex) {
          opacity = mix;
          scale = 1.012 - (mix * .012);
          layer = 2;
        }

        frame.style.setProperty('--frame-opacity', opacity.toFixed(4));
        frame.style.setProperty('--frame-scale', scale.toFixed(4));
        frame.style.zIndex = String(layer);
        frame.style.willChange = index === fromIndex || index === toIndex ? 'opacity, transform' : 'auto';
      });

      activateFormulaStage(mix >= .5 ? toIndex : fromIndex);
    };

    const paintFormulaScroll = () => {
      formulaFrameRequest = 0;
      if (!canScrubFormula() || !steps.length) return;

      const filmBounds = formulaFilm.getBoundingClientRect();
      if (filmBounds.bottom <= 0 || filmBounds.top >= window.innerHeight) return;

      if (formulaGeometryDirty || formulaStageCenters.length !== steps.length) measureFormulaStages();

      const focus = window.scrollY + (window.innerHeight * .5);
      const lastIndex = formulaStageCenters.length - 1;

      if (focus <= formulaStageCenters[0]) {
        paintFormulaPair(0, 0, 0);
        return;
      }

      if (focus >= formulaStageCenters[lastIndex]) {
        paintFormulaPair(lastIndex, lastIndex, 1);
        return;
      }

      let fromIndex = 0;
      while (fromIndex < lastIndex - 1 && focus >= formulaStageCenters[fromIndex + 1]) fromIndex += 1;

      const toIndex = fromIndex + 1;
      const distance = formulaStageCenters[toIndex] - formulaStageCenters[fromIndex];
      const segmentProgress = distance > 0 ? (focus - formulaStageCenters[fromIndex]) / distance : 0;
      const mix = smoothFormula((segmentProgress - .18) / .64);
      paintFormulaPair(fromIndex, toIndex, mix);
    };

    const queueFormulaPaint = () => {
      if (!canScrubFormula() || formulaFrameRequest) return;
      formulaFrameRequest = window.requestAnimationFrame(paintFormulaScroll);
    };

    const clearFormulaFrameStyles = () => {
      frames.forEach((frame) => {
        frame.style.removeProperty('--frame-opacity');
        frame.style.removeProperty('--frame-scale');
        frame.style.removeProperty('z-index');
        frame.style.removeProperty('will-change');
        frame.style.removeProperty('opacity');
        frame.style.removeProperty('transform');
      });
    };

    const setNearestFormulaStage = () => {
      const viewportMiddle = window.innerHeight / 2;
      let nearestIndex = 0;
      let nearestDistance = Infinity;

      steps.forEach((step, index) => {
        const bounds = step.getBoundingClientRect();
        const distance = Math.abs(bounds.top + (bounds.height / 2) - viewportMiddle);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      activateFormulaStage(nearestIndex);
    };

    const syncFormulaMode = () => {
      const scrubbing = canScrubFormula();
      formulaFilm.classList.toggle('is-scrubbing', scrubbing);
      formulaGeometryDirty = true;

      if (scrubbing) {
        queueFormulaPaint();
      } else {
        if (formulaFrameRequest) window.cancelAnimationFrame(formulaFrameRequest);
        formulaFrameRequest = 0;
        clearFormulaFrameStyles();
        setNearestFormulaStage();
      }
    };

    if ('IntersectionObserver' in window) {
      const visibleFormulaSteps = new Map();
      const formulaObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleFormulaSteps.set(entry.target, entry);
          else visibleFormulaSteps.delete(entry.target);
        });

        if (canScrubFormula()) return;

        const viewportMiddle = window.innerHeight / 2;
        const visible = [...visibleFormulaSteps.values()]
          .sort((a, b) => {
            const aBounds = a.target.getBoundingClientRect();
            const bBounds = b.target.getBoundingClientRect();
            const aMiddle = aBounds.top + (aBounds.height / 2);
            const bMiddle = bBounds.top + (bBounds.height / 2);
            return Math.abs(aMiddle - viewportMiddle) - Math.abs(bMiddle - viewportMiddle);
          })[0];
        if (visible) activateFormulaStage(steps.indexOf(visible.target));
      }, { rootMargin: '-41% 0px -41% 0px', threshold: [0, .01] });

      steps.forEach((step) => formulaObserver.observe(step));
    }

    window.addEventListener('scroll', queueFormulaPaint, { passive: true });
    window.addEventListener('resize', () => {
      formulaGeometryDirty = true;
      if (canScrubFormula()) queueFormulaPaint();
      else setNearestFormulaStage();
    }, { passive: true });
    desktopFormula.addEventListener('change', syncFormulaMode);
    formulaMotion.addEventListener('change', syncFormulaMode);

    if ('ResizeObserver' in window) {
      const formulaResizeObserver = new ResizeObserver(() => {
        formulaGeometryDirty = true;
        queueFormulaPaint();
      });
      formulaResizeObserver.observe(formulaFilm);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        formulaGeometryDirty = true;
        queueFormulaPaint();
      });
    }

    activateFormulaStage(0);
    syncFormulaMode();

    if (visual && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
      visual.addEventListener('pointermove', (event) => {
        const bounds = visual.getBoundingClientRect();
        const x = (((event.clientX - bounds.left) / bounds.width) - .5) * 9;
        const y = (((event.clientY - bounds.top) / bounds.height) - .5) * 9;
        visual.style.setProperty('--film-x', `${x.toFixed(2)}px`);
        visual.style.setProperty('--film-y', `${y.toFixed(2)}px`);
      });
      visual.addEventListener('pointerleave', () => {
        visual.style.setProperty('--film-x', '0px');
        visual.style.setProperty('--film-y', '0px');
      });
    }
  }

  const productViewer = document.querySelector('[data-product-viewer]');
  if (productViewer) {
    const productFrames = [...productViewer.querySelectorAll('[data-product-frame]')];
    const productControls = [...productViewer.querySelectorAll('[data-product-control]')];
    let activeProductIndex = Math.max(0, productControls.findIndex((control) => control.getAttribute('aria-selected') === 'true'));
    let productTransitionTimer = 0;

    productFrames.forEach((frame, index) => {
      frame.hidden = false;
      frame.setAttribute('aria-hidden', index === activeProductIndex ? 'false' : 'true');
    });

    const activateProductFrame = (requestedIndex, moveFocus = false) => {
      const nextIndex = (requestedIndex + productControls.length) % productControls.length;
      const nextFrame = productFrames[nextIndex];
      const nextControl = productControls[nextIndex];
      if (!nextFrame || !nextControl) return;

      if (nextIndex !== activeProductIndex) {
        const outgoingFrame = productFrames[activeProductIndex];
        window.clearTimeout(productTransitionTimer);
        productFrames.forEach((frame) => frame.classList.remove('is-outgoing'));

        if (outgoingFrame) {
          outgoingFrame.classList.remove('is-active');
          outgoingFrame.classList.add('is-outgoing');
        }

        nextFrame.classList.remove('is-outgoing');
        nextFrame.classList.add('is-active');

        activeProductIndex = nextIndex;
        productTransitionTimer = window.setTimeout(() => {
          productFrames.forEach((frame) => frame.classList.remove('is-outgoing'));
        }, reducedMotion ? 20 : 900);
      }

      productFrames.forEach((frame, index) => frame.setAttribute('aria-hidden', index === activeProductIndex ? 'false' : 'true'));
      productControls.forEach((control, index) => {
        const active = index === activeProductIndex;
        control.classList.toggle('is-active', active);
        control.setAttribute('aria-selected', String(active));
        control.tabIndex = active ? 0 : -1;
      });

      if (moveFocus) nextControl.focus();
    };

    productControls.forEach((control, index) => {
      control.addEventListener('click', () => activateProductFrame(index));
      control.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = activeProductIndex + 1;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = activeProductIndex - 1;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = productControls.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        activateProductFrame(nextIndex, true);
      });
    });
  }

  const interestForm = document.querySelector('[data-interest-form]');
  if (interestForm) {
    const interestStatus = interestForm.querySelector('.interest-form__status');
    interestForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!interestForm.checkValidity()) {
        interestForm.reportValidity();
        return;
      }
      interestForm.reset();
      if (interestStatus) interestStatus.textContent = 'Preview complete. Nothing was submitted, stored, or sent.';
    });
  }

  const routineSequence = document.querySelector('[data-routine-sequence]');
  if (routineSequence) {
    const routineStage = routineSequence.querySelector('.routine-sequence__stage');
    const routineFrames = [...routineSequence.querySelectorAll('[data-routine-frame]')];
    const routineControls = [...routineSequence.querySelectorAll('[data-routine-control]')];
    const routineCount = routineSequence.querySelector('[data-routine-count]');
    const routineCurrent = routineSequence.querySelector('[data-routine-current]');
    const previousRoutine = routineSequence.querySelector('[data-routine-previous]');
    const nextRoutine = routineSequence.querySelector('[data-routine-next]');
    const routineNames = ['Cleanse', 'Apply', 'Finish'];
    let activeRoutine = 0;

    const activateRoutine = (requestedIndex, moveFocus = false) => {
      const index = (requestedIndex + routineFrames.length) % routineFrames.length;
      activeRoutine = index;
      routineFrames.forEach((frame, frameIndex) => {
        const active = frameIndex === index;
        frame.classList.toggle('is-active', active);
        frame.setAttribute('aria-hidden', String(!active));
      });
      routineControls.forEach((control, controlIndex) => {
        const active = controlIndex === index;
        control.classList.toggle('is-active', active);
        if (active) control.setAttribute('aria-current', 'step');
        else control.removeAttribute('aria-current');
        if (moveFocus && active) control.focus();
      });
      if (routineCount) routineCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(routineFrames.length).padStart(2, '0')}`;
      if (routineCurrent) routineCurrent.textContent = routineNames[index] || '';
      if (routineStage) routineStage.style.setProperty('--routine-progress', `${((index + 1) / routineFrames.length) * 100}%`);
    };

    routineControls.forEach((control, index) => {
      control.addEventListener('click', () => activateRoutine(index));
      control.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = activeRoutine + 1;
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = activeRoutine - 1;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = routineControls.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        activateRoutine(nextIndex, true);
      });
    });

    previousRoutine?.addEventListener('click', () => activateRoutine(activeRoutine - 1));
    nextRoutine?.addEventListener('click', () => activateRoutine(activeRoutine + 1));
  }

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealTargets = [...document.querySelectorAll('main > section:not([data-formula-film]), main > .policy-layout')].slice(1);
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
