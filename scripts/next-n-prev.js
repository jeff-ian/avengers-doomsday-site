(() => {
  const NEXT_PAGE = document.querySelector('meta[name="next-page"]')?.content?.trim() || '';
  const PREV_PAGE = document.querySelector('meta[name="prev-page"]')?.content?.trim() || '';

  // Desktop wheel scroll distance (keep as-is if you like how desktop feels)
  const DESKTOP_NEXT_SCROLL_NEEDED = 180;
  const DESKTOP_PREV_SCROLL_NEEDED = 180;

  // Mobile touch scroll/pull distance (tweak these two for phones)
  const MOBILE_NEXT_SCROLL_NEEDED = 30;
  const MOBILE_PREV_SCROLL_NEEDED = 30;

  const PHONE_BREAKPOINT_PX = 768;
  const EDGE_TOLERANCE = 6;
  const ARRIVAL_GUARD_MS = 700;

  let navigating = false;
  let forwardReadyAt = performance.now() + 200;
  let userHasScrolledDown = false;
  let lastScrollTop = 0;

  let extraDownScroll = 0;
  let extraUpScroll = 0;
  let touchStartY = null;
  let lastTouchY = null;
  let ticking = false;

  function isMobileViewport() {
    return window.matchMedia(`(max-width: ${PHONE_BREAKPOINT_PX}px)`).matches;
  }

  function getNextThreshold() {
    return isMobileViewport() ? MOBILE_NEXT_SCROLL_NEEDED : DESKTOP_NEXT_SCROLL_NEEDED;
  }

  function getPrevThreshold() {
    return isMobileViewport() ? MOBILE_PREV_SCROLL_NEEDED : DESKTOP_PREV_SCROLL_NEEDED;
  }

  function getScrollTop() {
    return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
  }

  function getMaxScroll() {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const docHeight = document.documentElement.scrollHeight;
    return Math.max(0, docHeight - viewportHeight);
  }

  function atBottom(scrollTop = getScrollTop()) {
    const maxScroll = getMaxScroll();
    return maxScroll > 10 && scrollTop >= maxScroll - EDGE_TOLERANCE;
  }

  function atTop(scrollTop = getScrollTop()) {
    return scrollTop <= EDGE_TOLERANCE;
  }

  function withStartPosition(url, position) {
    const parsed = new URL(url, window.location.href);
    parsed.searchParams.set('start', position);
    return parsed.toString();
  }

  function goTo(url, { startAt = 'top' } = {}) {
    if (!url || navigating) return;
    navigating = true;
    window.removeEventListener('scroll', onScroll);
    window.location.href = startAt === 'bottom' ? withStartPosition(url, 'bottom') : url;
  }

  function scrollToBottomIfRequested() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('start') !== 'bottom') return false;

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    const jumpToBottom = () => {
      window.scrollTo({ top: getMaxScroll(), left: 0, behavior: 'instant' });
      lastScrollTop = getScrollTop();
    };

    jumpToBottom();
    requestAnimationFrame(jumpToBottom);
    window.addEventListener('load', jumpToBottom, { once: true });

    history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
    forwardReadyAt = performance.now() + ARRIVAL_GUARD_MS;
    userHasScrolledDown = false;
    extraDownScroll = 0;
    return true;
  }

  window.addEventListener('pageshow', () => {
    navigating = false;
    extraDownScroll = 0;
    extraUpScroll = 0;
    touchStartY = null;
    lastTouchY = null;
    if (!scrollToBottomIfRequested()) {
      lastScrollTop = getScrollTop();
    }
  });

  // Trackpad / mouse wheel at the edges
  window.addEventListener('wheel', (e) => {
    if (e.deltaY > 0) userHasScrolledDown = true;
    if (navigating) return;

    const scrollTop = getScrollTop();
    const nextNeeded = getNextThreshold();
    const prevNeeded = getPrevThreshold();

    if (NEXT_PAGE && atBottom(scrollTop) && performance.now() >= forwardReadyAt && userHasScrolledDown) {
      if (e.deltaY > 0) {
        extraDownScroll += e.deltaY;
        if (extraDownScroll >= nextNeeded) {
          goTo(NEXT_PAGE, { startAt: 'top' });
        }
      } else if (e.deltaY < 0) {
        extraDownScroll = 0;
      }
    } else if (!atBottom(scrollTop)) {
      extraDownScroll = 0;
    }

    if (PREV_PAGE && atTop(scrollTop)) {
      if (e.deltaY < 0) {
        extraUpScroll += Math.abs(e.deltaY);
        if (extraUpScroll >= prevNeeded) {
          goTo(PREV_PAGE, { startAt: 'bottom' });
        }
      } else if (e.deltaY > 0) {
        extraUpScroll = 0;
      }
    } else if (!atTop(scrollTop)) {
      extraUpScroll = 0;
    }
  }, { passive: true });

  // Touch drag at the edges (mobile)
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartY = e.touches[0].clientY;
      lastTouchY = touchStartY;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (navigating || lastTouchY === null || e.touches.length !== 1) return;

    const currentY = e.touches[0].clientY;
    const fingerDelta = currentY - lastTouchY;
    lastTouchY = currentY;

    const scrollTop = getScrollTop();
    const nextNeeded = getNextThreshold();
    const prevNeeded = getPrevThreshold();

    if (fingerDelta < 0) {
      userHasScrolledDown = true;
      extraUpScroll = 0;
      if (NEXT_PAGE && atBottom(scrollTop) && performance.now() >= forwardReadyAt && userHasScrolledDown) {
        extraDownScroll += Math.abs(fingerDelta);
        if (extraDownScroll >= nextNeeded) {
          goTo(NEXT_PAGE, { startAt: 'top' });
        }
      }
    } else if (fingerDelta > 0) {
      extraDownScroll = 0;
      if (PREV_PAGE && atTop(scrollTop)) {
        extraUpScroll += fingerDelta;
        if (extraUpScroll >= prevNeeded) {
          goTo(PREV_PAGE, { startAt: 'bottom' });
        }
      }
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    touchStartY = null;
    lastTouchY = null;
    extraDownScroll = 0;
    extraUpScroll = 0;
  }, { passive: true });

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const scrollTop = getScrollTop();
        if (scrollTop > lastScrollTop + 1) {
          userHasScrolledDown = true;
        }
        if (!atBottom(scrollTop)) extraDownScroll = 0;
        if (!atTop(scrollTop)) extraUpScroll = 0;
        lastScrollTop = scrollTop;
      });
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  if (!scrollToBottomIfRequested()) {
    lastScrollTop = getScrollTop();
  }
})();