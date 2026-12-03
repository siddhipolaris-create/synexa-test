/**
 * Proctoring & Anti-Cheat Guard for the active assessment.
 * Tracks tab switches, window blur, fullscreen exits, and copy/context-menu attempts.
 */
window.PortalProctor = (function () {
  let active = false;
  let armed = false;
  let armTimer = null;
  let config = {
    maxTabSwitches: 3,
    autoSubmitOnMaxViolations: true,
    requireFullscreen: true,
  };
  let totalWarnings = 0;
  let tabSwitches = 0;
  let fullscreenExits = 0;
  let violationLog = [];
  let onAutoSubmitCb = null;
  let lastViolationAt = 0;
  let isModalOpen = false;

  const pillEl = () => document.getElementById('proctor-pill');
  const countEl = () => document.getElementById('violation-count');
  const modalEl = () => document.getElementById('proctor-modal');
  const modalTitleEl = () => document.getElementById('proctor-modal-title');
  const modalBodyEl = () => document.getElementById('proctor-modal-body');
  const ackBtnEl = () => document.getElementById('proctor-ack-btn');

  function updateBadge() {
    const count = countEl();
    const pill = pillEl();
    if (count) count.textContent = `${totalWarnings} / ${config.maxTabSwitches}`;
    if (pill) {
      pill.classList.toggle('warn-active', totalWarnings > 0);
    }
  }

  function recordViolation(type, message) {
    if (!active || !armed) return;

    // Cooldown prevents one action (e.g. Alt+Tab out of fullscreen) from firing
    // visibilitychange + blur + fullscreenchange as 2-3 separate warnings.
    const now = Date.now();
    if (now - lastViolationAt < 1200) return;
    lastViolationAt = now;

    totalWarnings++;
    if (type === 'fullscreen_exit') {
      fullscreenExits++;
    } else {
      tabSwitches++;
    }

    violationLog.push({
      type,
      message,
      warningNumber: totalWarnings,
      timestamp: new Date().toISOString(),
    });

    updateBadge();

    if (
      config.autoSubmitOnMaxViolations &&
      totalWarnings >= config.maxTabSwitches
    ) {
      stop();
      if (typeof onAutoSubmitCb === 'function') {
        onAutoSubmitCb(
          `Maximum proctoring warnings (${config.maxTabSwitches}) reached. Assessment auto-submitted.`
        );
      }
      return;
    }

    isModalOpen = true;
    if (modalTitleEl()) {
      modalTitleEl().textContent =
        type === 'fullscreen_exit'
          ? 'Fullscreen Exited'
          : 'Tab Switch / Focus Loss Detected';
    }
    if (modalBodyEl()) {
      modalBodyEl().textContent = `${message} Warning ${totalWarnings} of ${config.maxTabSwitches}. ${
        config.autoSubmitOnMaxViolations
          ? 'Reaching the maximum limit will auto-submit your test.'
          : 'All warnings are logged for review.'
      }`;
    }
    if (ackBtnEl()) {
      ackBtnEl().textContent = config.requireFullscreen
        ? 'Return to Fullscreen & Continue'
        : 'Continue Assessment';
    }
    if (modalEl()) modalEl().classList.remove('hidden');
  }

  function handleVisibilityChange() {
    if (!active || !armed) return;
    if (document.hidden) {
      recordViolation(
        'tab_switch',
        'You switched away from the assessment tab.'
      );
    }
  }

  function handleWindowBlur() {
    if (!active || !armed || isModalOpen) return;
    recordViolation(
      'window_blur',
      'Browser window lost focus during the assessment.'
    );
  }

  function handleFullscreenChange() {
    if (!active || !armed || !config.requireFullscreen || isModalOpen) return;
    if (!document.fullscreenElement) {
      recordViolation(
        'fullscreen_exit',
        'You exited fullscreen mode.'
      );
    }
  }

  function blockClipboardAndContext(e) {
    if (!active) return;
    e.preventDefault();
    window.PortalApp.toast('Copy/paste and right-click are disabled during the test.', 'warn');
  }

  function blockKeyShortcuts(e) {
    if (!active) return;
    const key = e.key.toLowerCase();
    const isDevTools =
      e.key === 'F12' ||
      ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key));
    const isBlockedCombo =
      (e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'p', 'u', 's', 'a'].includes(key);

    if (isDevTools || isBlockedCombo) {
      e.preventDefault();
      window.PortalApp.toast('Keyboard shortcuts and DevTools are disabled during the assessment.', 'warn');
    }
  }

  async function requestFullscreen() {
    if (!config.requireFullscreen) return;
    const elem = document.documentElement;
    if (elem.requestFullscreen && !document.fullscreenElement) {
      try {
        await elem.requestFullscreen();
      } catch (_) {
        // Browsers may block if not triggered directly inside a user gesture
      }
    }
  }

  function exitFullscreenIfActive() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function start(examConfig, onAutoSubmit) {
    config = Object.assign(
      {
        maxTabSwitches: 3,
        autoSubmitOnMaxViolations: true,
        requireFullscreen: true,
      },
      examConfig || {}
    );
    totalWarnings = 0;
    tabSwitches = 0;
    fullscreenExits = 0;
    violationLog = [];
    onAutoSubmitCb = onAutoSubmit;
    lastViolationAt = 0;
    isModalOpen = false;
    active = true;
    armed = false;

    updateBadge();
    if (pillEl()) pillEl().classList.remove('hidden');

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('contextmenu', blockClipboardAndContext);
    document.addEventListener('copy', blockClipboardAndContext);
    document.addEventListener('paste', blockClipboardAndContext);
    document.addEventListener('keydown', blockKeyShortcuts);

    // Brief grace period so initial fullscreen entry does not trigger a false blur warning
    if (armTimer) clearTimeout(armTimer);
    armTimer = setTimeout(() => {
      armed = true;
    }, 600);
  }

  function stop() {
    active = false;
    armed = false;
    isModalOpen = false;
    if (armTimer) {
      clearTimeout(armTimer);
      armTimer = null;
    }
    if (pillEl()) pillEl().classList.add('hidden');
    if (modalEl()) modalEl().classList.add('hidden');

    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('blur', handleWindowBlur);
    document.removeEventListener('fullscreenchange', handleFullscreenChange);
    document.removeEventListener('contextmenu', blockClipboardAndContext);
    document.removeEventListener('copy', blockClipboardAndContext);
    document.removeEventListener('paste', blockClipboardAndContext);
    document.removeEventListener('keydown', blockKeyShortcuts);
    exitFullscreenIfActive();
  }

  function getStats() {
    return {
      totalWarnings,
      tabSwitches,
      fullscreenExits,
      violationLog: violationLog.slice(),
    };
  }

  function bindUI() {
    const ackBtn = ackBtnEl();
    if (ackBtn) {
      ackBtn.addEventListener('click', async () => {
        if (modalEl()) modalEl().classList.add('hidden');
        isModalOpen = false;
        lastViolationAt = Date.now();
        await requestFullscreen();
      });
    }
  }

  return {
    start,
    stop,
    requestFullscreen,
    getStats,
    bindUI,
  };
})();
