/**
 * Candidate Assessment Flow:
 * Login (Name, Email, Phone) -> Instructions -> Active Exam (40 MCQs, 60 min) -> Result Breakdown
 */
window.PortalExam = (function () {
  const PREFIX = window.PORTAL_CONFIG.STORAGE_PREFIX;

  let state = {
    candidate: null,
    config: null,
    questions: [],
    optionOrders: {},
    answers: {},
    markedReview: {},
    currentIndex: 0,
    remainingSeconds: 0,
    timerInterval: null,
    submitting: false,
  };

  function draftKey() {
    if (!state.candidate) return null;
    return `${PREFIX}draft_${state.candidate.email}`;
  }

  function saveDraft() {
    const key = draftKey();
    if (!key) return;
    localStorage.setItem(
      key,
      JSON.stringify({
        answers: state.answers,
        markedReview: state.markedReview,
        optionOrders: state.optionOrders,
      })
    );
  }

  function loadDraft() {
    const key = draftKey();
    if (!key) return;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      state.answers = parsed.answers || {};
      state.markedReview = parsed.markedReview || {};
      state.optionOrders = parsed.optionOrders || {};
    } catch (_) {}
  }

  function clearDraft() {
    const key = draftKey();
    if (key) localStorage.removeItem(key);
  }

  function shuffleKeys(keys) {
    const copy = keys.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function startTimer() {
    stopTimer();
    const pill = document.getElementById('exam-timer-pill');
    const display = document.getElementById('timer-display');
    pill.classList.remove('hidden');

    const tick = () => {
      display.textContent = formatTime(state.remainingSeconds);
      pill.classList.toggle('timer-urgent', state.remainingSeconds <= 180);
      if (state.remainingSeconds <= 0) {
        stopTimer();
        submitExam(true, 'Time expired. Assessment auto-submitted.');
        return;
      }
      state.remainingSeconds--;
    };

    tick();
    state.timerInterval = setInterval(tick, 1000);
  }

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    const pill = document.getElementById('exam-timer-pill');
    if (pill) pill.classList.add('hidden');
  }

  function renderQuestion() {
    const q = state.questions[state.currentIndex];
    if (!q) return;

    document.getElementById('q-number-badge').textContent = `Question ${
      state.currentIndex + 1
    } of ${state.questions.length}`;
    document.getElementById('q-section-badge').textContent = q.section || 'General';
    document.getElementById('q-marks-badge').textContent = '+2.5 / −0.5 Marks';
    document.getElementById('q-text').textContent = q.text || q.question || '';

    const markBtn = document.getElementById('mark-review-btn');
    const isMarked = Boolean(state.markedReview[q.id]);
    markBtn.textContent = isMarked ? 'Unmark Review' : 'Mark for Review';
    markBtn.classList.toggle('btn-primary', isMarked);
    markBtn.classList.toggle('btn-outline', !isMarked);

    const optOrder = state.optionOrders[q.id] || ['A', 'B', 'C', 'D'];
    const labels = ['A', 'B', 'C', 'D'];
    const optionsEl = document.getElementById('q-options');
    optionsEl.innerHTML = '';

    optOrder.forEach((canonicalKey, displayIdx) => {
      const optText = q.options[canonicalKey];
      if (!optText) return;
      const selected = state.answers[q.id] === canonicalKey;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-item${selected ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));

      const keySpan = document.createElement('span');
      keySpan.className = 'option-key';
      keySpan.textContent = labels[displayIdx];

      const textSpan = document.createElement('span');
      textSpan.textContent = optText;

      btn.appendChild(keySpan);
      btn.appendChild(textSpan);
      btn.addEventListener('click', () => {
        state.answers[q.id] = canonicalKey;
        saveDraft();
        renderQuestion();
        renderPalette();
      });
      optionsEl.appendChild(btn);
    });

    document.getElementById('prev-q-btn').disabled = state.currentIndex === 0;
    document.getElementById('next-q-btn').textContent =
      state.currentIndex === state.questions.length - 1 ? 'Save' : 'Save & Next';
  }

  function renderPalette() {
    const grid = document.getElementById('question-palette');
    grid.innerHTML = '';

    let answeredCount = 0;
    let reviewCount = 0;

    state.questions.forEach((q, idx) => {
      const hasAns = Boolean(state.answers[q.id]);
      const isRev = Boolean(state.markedReview[q.id]);
      if (hasAns) answeredCount++;
      if (isRev) reviewCount++;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pal-btn';
      if (idx === state.currentIndex) btn.classList.add('current');
      if (isRev) btn.classList.add('review');
      else if (hasAns) btn.classList.add('answered');

      btn.textContent = String(idx + 1);
      btn.addEventListener('click', () => {
        state.currentIndex = idx;
        renderQuestion();
        renderPalette();
      });
      grid.appendChild(btn);
    });

    document.getElementById('sum-answered').textContent = String(answeredCount);
    document.getElementById('sum-review').textContent = String(reviewCount);
    document.getElementById('sum-remaining').textContent = String(
      state.questions.length - answeredCount
    );
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('login-name').value.trim();
    const email = document.getElementById('login-email').value.trim();
    const phone = document.getElementById('login-phone').value.trim();
    const errEl = document.getElementById('login-error');
    const btn = document.getElementById('login-submit-btn');

    errEl.classList.add('hidden');
    btn.disabled = true;
    btn.textContent = 'Verifying...';

    try {
      const res = await window.PortalAPI.request('verifyCandidate', {
        name,
        email,
        phone,
      });

      if (!res.ok) {
        errEl.textContent = res.error || 'Verification failed.';
        errEl.classList.remove('hidden');
        return;
      }

      state.candidate = res.candidate;
      state.config = res.config;

      document.getElementById('inst-welcome').textContent = `Welcome, ${res.candidate.name}!`;
      document.getElementById('inst-candidate-meta').textContent = `${res.candidate.email} • ${res.candidate.phone}`;
      document.getElementById('inst-custom-text').textContent =
        res.config.instructions || 'Read each question carefully before answering.';
      document.getElementById('inst-duration').textContent = `${res.config.durationMinutes} Minutes`;
      document.getElementById('inst-qcount').textContent = `${res.questionCount} MCQs (${res.totalMarks} Marks)`;
      document.getElementById('inst-maxtab').textContent = `${res.config.maxTabSwitches} Warnings`;
      document.getElementById('inst-fullscreen').textContent = res.config.requireFullscreen
        ? 'Required'
        : 'Optional';

      document.getElementById('agree-checkbox').checked = false;
      document.getElementById('start-exam-btn').disabled = true;
      document.getElementById('start-exam-btn').textContent =
        res.candidate.status === 'Started'
          ? 'Resume Assessment in Fullscreen'
          : 'Enter Fullscreen & Start Assessment';

      window.PortalApp.showView('view-instructions');
    } catch (err) {
      errEl.textContent = err.message || 'Network error while verifying candidate.';
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Verify & Continue';
    }
  }

  async function handleStartExam() {
    const btn = document.getElementById('start-exam-btn');
    btn.disabled = true;
    btn.textContent = 'Starting Assessment...';

    try {
      if (state.config && state.config.requireFullscreen) {
        await window.PortalProctor.requestFullscreen();
      }

      const res = await window.PortalAPI.request('startAssessment', {
        name: state.candidate.name,
        email: state.candidate.email,
        phone: state.candidate.phone,
      });

      if (!res.ok) {
        window.PortalApp.toast(res.error || 'Unable to start assessment.', 'error');
        btn.disabled = false;
        btn.textContent = 'Enter Fullscreen & Start Assessment';
        return;
      }

      state.config = res.config;
      state.questions = res.questions || [];
      state.remainingSeconds = res.remainingSeconds;
      state.currentIndex = 0;
      state.answers = {};
      state.markedReview = {};
      state.optionOrders = {};

      if (state.candidate.status !== 'Started') {
        clearDraft();
      }
      loadDraft();

      state.questions.forEach((q) => {
        if (!state.optionOrders[q.id]) {
          state.optionOrders[q.id] = state.config.shuffleOptions
            ? shuffleKeys(['A', 'B', 'C', 'D'])
            : ['A', 'B', 'C', 'D'];
        }
      });
      saveDraft();

      const headerInfo = document.getElementById('candidate-header-info');
      headerInfo.textContent = `${state.candidate.name} (${state.candidate.email})`;
      headerInfo.classList.remove('hidden');
      document.getElementById('nav-admin-btn').classList.add('hidden');

      window.PortalProctor.start(state.config, (reason) => {
        submitExam(true, reason);
      });

      window.PortalApp.showView('view-exam');
      renderQuestion();
      renderPalette();
      startTimer();
    } catch (err) {
      window.PortalApp.toast(err.message || 'Failed to start exam.', 'error');
      btn.disabled = false;
      btn.textContent = 'Enter Fullscreen & Start Assessment';
    }
  }

  function openSubmitModal() {
    const answeredCount = Object.keys(state.answers).length;
    const total = state.questions.length;
    const unanswered = total - answeredCount;
    document.getElementById('submit-modal-summary').textContent =
      `You have answered ${answeredCount} out of ${total} questions (${unanswered} unanswered — 0 marks for unanswered, -0.5 for wrong). Submit now?`;
    document.getElementById('submit-modal').classList.remove('hidden');
  }

  async function submitExam(autoSubmitted = false, reasonText = '') {
    if (state.submitting) return;
    state.submitting = true;
    document.getElementById('submit-modal').classList.add('hidden');

    const proctorStats = window.PortalProctor.getStats();
    window.PortalProctor.stop();
    stopTimer();

    try {
      const res = await window.PortalAPI.request('submitAssessment', {
        name: state.candidate.name,
        email: state.candidate.email,
        phone: state.candidate.phone,
        answers: state.answers,
        tabSwitches: proctorStats.tabSwitches,
        fullscreenExits: proctorStats.fullscreenExits,
        totalWarnings: proctorStats.totalWarnings,
        autoSubmitted,
        violationLog: proctorStats.violationLog,
      });

      clearDraft();
      document.getElementById('candidate-header-info').classList.add('hidden');
      document.getElementById('nav-admin-btn').classList.remove('hidden');

      if (!res.ok) {
        window.PortalApp.toast(res.error || 'Submission failed.', 'error');
        window.PortalApp.showView('view-login');
        return;
      }

      document.getElementById('submitted-message').textContent = reasonText
        ? reasonText
        : 'Thank you for completing the assessment. Your responses have been saved.';

      const emailStatus = res.emailSent
        ? 'Confirmation email sent.'
        : res.demoEmailNote || 'Submission recorded in Google Sheets.';

      document.getElementById('submitted-details').innerHTML = `
        <div><strong>Candidate:</strong> ${escapeHtml(state.candidate.name)} (${escapeHtml(state.candidate.email)})</div>
        <div><strong>Submitted At:</strong> ${new Date(res.submitTime).toLocaleString()}</div>
        <div><strong>Proctoring Warnings:</strong> ${proctorStats.totalWarnings} (${proctorStats.tabSwitches} tab/focus, ${proctorStats.fullscreenExits} fullscreen exit)</div>
        <div><strong>Email Status:</strong> ${escapeHtml(emailStatus)}</div>
      `;

      const scoreBox = document.getElementById('submitted-score-box');
      if (res.showScore && res.score !== undefined) {
        scoreBox.classList.remove('hidden');
        document.getElementById('res-score').textContent = res.score;
        document.getElementById('res-total').textContent = res.total;
        document.getElementById('res-percentage').textContent = `${res.percentage}% (Passing marks: ${state.config?.passMarks || 70})`;
        const st = document.getElementById('res-status');
        st.textContent = res.result;
        st.className = `badge ${res.result === 'PASS' ? 'badge-success' : 'badge-danger'}`;

        document.getElementById('res-counts').textContent =
          `Correct: ${res.correctCount} (+${res.correctCount * 2.5}) • Wrong: ${res.wrongCount} (−${res.wrongCount * 0.5}) • Unanswered: ${res.unansweredCount} (0)`;

        const secEl = document.getElementById('res-sections');
        const sec = res.sectionScores || {};
        secEl.innerHTML = Object.keys(sec)
          .map(
            (name) =>
              `<div class="sec-score-item"><strong>${escapeHtml(name.split('—')[0].trim())}:</strong> ${sec[name]}</div>`
          )
          .join('');
      } else {
        scoreBox.classList.add('hidden');
      }

      window.PortalApp.showView('view-submitted');
    } catch (err) {
      window.PortalApp.toast(err.message || 'Error submitting assessment.', 'error');
    } finally {
      state.submitting = false;
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function bindUI() {
    document
      .getElementById('login-form')
      .addEventListener('submit', handleLoginSubmit);

    document
      .getElementById('agree-checkbox')
      .addEventListener('change', (e) => {
        document.getElementById('start-exam-btn').disabled = !e.target.checked;
      });

    document
      .getElementById('back-to-login-btn')
      .addEventListener('click', () => window.PortalApp.showView('view-login'));

    document
      .getElementById('start-exam-btn')
      .addEventListener('click', handleStartExam);

    document.getElementById('prev-q-btn').addEventListener('click', () => {
      if (state.currentIndex > 0) {
        state.currentIndex--;
        renderQuestion();
        renderPalette();
      }
    });

    document.getElementById('next-q-btn').addEventListener('click', () => {
      if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        renderQuestion();
        renderPalette();
      } else {
        window.PortalApp.toast('Saved! You are on the last question.', 'success');
      }
    });

    document.getElementById('clear-q-btn').addEventListener('click', () => {
      const q = state.questions[state.currentIndex];
      if (!q) return;
      delete state.answers[q.id];
      saveDraft();
      renderQuestion();
      renderPalette();
    });

    document.getElementById('mark-review-btn').addEventListener('click', () => {
      const q = state.questions[state.currentIndex];
      if (!q) return;
      if (state.markedReview[q.id]) delete state.markedReview[q.id];
      else state.markedReview[q.id] = true;
      saveDraft();
      renderQuestion();
      renderPalette();
    });

    document
      .getElementById('open-submit-modal-btn')
      .addEventListener('click', openSubmitModal);

    document
      .getElementById('cancel-submit-btn')
      .addEventListener('click', () =>
        document.getElementById('submit-modal').classList.add('hidden')
      );

    document
      .getElementById('confirm-submit-btn')
      .addEventListener('click', () => submitExam(false));

    document
      .getElementById('submitted-home-btn')
      .addEventListener('click', () => {
        state.candidate = null;
        document.getElementById('login-form').reset();
        window.PortalApp.showView('view-login');
      });
  }

  return {
    bindUI,
    isExamActive: () =>
      !document.getElementById('view-exam').classList.contains('hidden'),
  };
})();
