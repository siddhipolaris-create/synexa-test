/**
 * Admin Dashboard:
 * - KPI overview
 * - Candidates & Results table (including Sections A–H breakdown), bulk import, invite emails, CSV export
 * - Question Bank viewer (mirrors 40-question QUESTION_BANK in Code.gs)
 * - Exam Settings & Apps Script Web App connection setup
 */
window.PortalAdmin = (function () {
  let passcode = '';
  let dashboardData = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    const input = document.getElementById('admin-passcode-input');
    const errEl = document.getElementById('admin-login-error');
    errEl.classList.add('hidden');

    const candidatePass = input.value.trim();
    try {
      const res = await window.PortalAPI.request('adminLogin', {
        passcode: candidatePass,
      });
      if (!res.ok) {
        errEl.textContent = res.error || 'Invalid passcode.';
        errEl.classList.remove('hidden');
        return;
      }
      passcode = candidatePass;
      input.value = '';
      document.getElementById('admin-login-box').classList.add('hidden');
      document.getElementById('admin-workspace').classList.remove('hidden');
      await loadDashboard();
    } catch (err) {
      errEl.textContent = err.message || 'Login failed.';
      errEl.classList.remove('hidden');
    }
  }

  async function loadDashboard() {
    try {
      const res = await window.PortalAPI.request('getAdminDashboard', {
        passcode,
      });
      if (!res.ok) {
        window.PortalApp.toast(res.error || 'Failed to load dashboard.', 'error');
        return;
      }
      dashboardData = res;
      renderKPIs();
      renderCandidatesTable();
      renderQuestionsList();
      populateSettingsForm();
      populateConnectionTab();
    } catch (err) {
      window.PortalApp.toast(err.message || 'Error refreshing dashboard.', 'error');
    }
  }

  function renderKPIs() {
    const cands = dashboardData.candidates || [];
    const started = cands.filter((c) => c.status === 'Started').length;
    const submittedList = cands.filter((c) => c.status === 'Submitted');
    const flagged = cands.filter((c) => ((c.tabSwitches || 0) + (c.fullscreenExits || 0)) > 0).length;

    let avgText = '—';
    let passText = '—';
    if (submittedList.length > 0) {
      const avgPct =
        submittedList.reduce((sum, c) => sum + (Number(c.percentage) || 0), 0) /
        submittedList.length;
      const passedCount = submittedList.filter((c) => c.passed).length;
      avgText = `${avgPct.toFixed(1)}%`;
      passText = `${Math.round((passedCount / submittedList.length) * 100)}%`;
    }

    document.getElementById('kpi-total').textContent = String(cands.length);
    document.getElementById('kpi-started').textContent = String(started);
    document.getElementById('kpi-submitted').textContent = String(submittedList.length);
    document.getElementById('kpi-avg').textContent = avgText;
    document.getElementById('kpi-passrate').textContent = passText;
    document.getElementById('kpi-flagged').textContent = String(flagged);
  }

  function renderCandidatesTable() {
    const query = document.getElementById('cand-search').value.trim().toLowerCase();
    const statusFilter = document.getElementById('cand-status-filter').value;
    const tbody = document.getElementById('candidates-tbody');
    tbody.innerHTML = '';

    const filtered = (dashboardData.candidates || []).filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!query) return true;
      return (
        (c.candidateId || '').toLowerCase().includes(query) ||
        (c.name || '').toLowerCase().includes(query) ||
        (c.email || '').toLowerCase().includes(query) ||
        (c.phone || '').toLowerCase().includes(query)
      );
    });

    if (filtered.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="8" class="muted" style="text-align:center;padding:24px;">No candidates match your filter.</td></tr>';
      return;
    }

    filtered.forEach((c) => {
      const tr = document.createElement('tr');
      const statusBadge =
        c.status === 'Submitted'
          ? `<span class="badge ${c.passed ? 'badge-success' : 'badge-danger'}">${escapeHtml(c.result || 'Submitted')}</span>`
          : c.status === 'Started'
          ? '<span class="badge badge-warning">In Progress</span>'
          : '<span class="badge badge-neutral">Invited</span>';

      const totalWarns = (c.tabSwitches || 0) + (c.fullscreenExits || 0);
      const warnBadge =
        totalWarns > 0
          ? `<span class="badge badge-danger">${c.tabSwitches || 0} tab / ${c.fullscreenExits || 0} fs</span>`
          : '<span class="muted">0</span>';

      tr.innerHTML = `
        <td><strong>${escapeHtml(c.candidateId || '—')}</strong></td>
        <td>
          <div>${escapeHtml(c.name)}</div>
          <div class="muted small">${escapeHtml(c.email)} • ${escapeHtml(c.phone || '')}</div>
        </td>
        <td>${statusBadge}</td>
        <td>${c.score !== null && c.score !== undefined ? `${c.score} / ${c.totalMarks || 100}` : '—'}</td>
        <td>${c.percentage !== null && c.percentage !== undefined ? `${c.percentage}%` : '—'}</td>
        <td>${warnBadge}</td>
        <td class="small muted">${c.submitTime ? new Date(c.submitTime).toLocaleString() : '—'}</td>
        <td>
          <div class="btn-row">
            <button class="btn btn-outline btn-sm view-cand-btn" type="button">Details</button>
            ${
              c.status !== 'Invited'
                ? '<button class="btn btn-danger btn-sm reset-cand-btn" type="button">Reset</button>'
                : ''
            }
          </div>
        </td>
      `;

      tr.querySelector('.view-cand-btn').addEventListener('click', () =>
        openCandidateDetails(c)
      );
      const resetBtn = tr.querySelector('.reset-cand-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => resetCandidate(c));
      }
      tbody.appendChild(tr);
    });
  }

  function openCandidateDetails(c) {
    document.getElementById('cd-title').textContent = `${c.name} (${c.candidateId || 'Candidate'})`;
    const body = document.getElementById('cd-body');

    let html = `
      <div><strong>Email:</strong> ${escapeHtml(c.email)}</div>
      <div><strong>Phone:</strong> ${escapeHtml(c.phone || '—')}</div>
      <div><strong>Status:</strong> ${escapeHtml(c.status)} ${c.result ? `(${escapeHtml(c.result)})` : ''} ${c.autoSubmitted ? '• Auto-submitted' : ''}</div>
      <div><strong>Total Score:</strong> ${c.score !== null ? `${c.score} / ${c.totalMarks || 100} (${c.percentage}%)` : 'Not submitted yet'}</div>
      ${
        c.correctCount !== null && c.correctCount !== undefined
          ? `<div><strong>Breakdown:</strong> Correct ${c.correctCount} • Wrong ${c.wrongCount} • Unanswered ${c.unansweredCount}</div>`
          : ''
      }
      <div><strong>Proctoring:</strong> ${c.tabSwitches || 0} tab switches, ${c.fullscreenExits || 0} fullscreen exits</div>
    `;

    if (c.sectionScores) {
      html += '<div class="section-scores-grid">';
      Object.keys(c.sectionScores).forEach((secName) => {
        html += `<div class="sec-score-item"><strong>${escapeHtml(secName.split('—')[0].trim())}:</strong> ${c.sectionScores[secName]}</div>`;
      });
      html += '</div>';
    }

    if (c.violationLog && c.violationLog.length > 0) {
      html += '<h4 style="margin:12px 0 4px;">Violation Log</h4><ul>';
      c.violationLog.forEach((v) => {
        html += `<li class="small">${escapeHtml(new Date(v.timestamp).toLocaleTimeString())} — ${escapeHtml(v.type)}: ${escapeHtml(v.message)}</li>`;
      });
      html += '</ul>';
    }

    if (c.answers) {
      html += '<h4 style="margin:12px 0 4px;">Recorded Answers</h4><div class="qa-options">';
      (dashboardData.questions || []).forEach((q) => {
        const entry = c.answers[q.id] || {};
        const selected = typeof entry === 'object' ? entry.selected : entry;
        const icon = !selected ? '⚪' : selected === q.correctAnswer ? '✅' : '❌';
        html += `<div class="small"><strong>${escapeHtml(q.id)}:</strong> <code>${escapeHtml(selected || '—')}</code> (Key: <code>${escapeHtml(q.correctAnswer)}</code>) ${icon}</div>`;
      });
      html += '</div>';
    }

    body.innerHTML = html;
    const modalResetBtn = document.getElementById('cd-reset-btn');
    if (c.status !== 'Invited') {
      modalResetBtn.classList.remove('hidden');
      modalResetBtn.onclick = async () => {
        const ok = await resetCandidate(c);
        if (ok) {
          document.getElementById('cand-detail-modal').classList.add('hidden');
        }
      };
    } else {
      modalResetBtn.classList.add('hidden');
      modalResetBtn.onclick = null;
    }
    document.getElementById('cand-detail-modal').classList.remove('hidden');
  }

  async function resetCandidate(c) {
    const label = `${c.name} (${c.email})`;
    if (
      !confirm(
        `Reset attempt for ${label}? This will remove their submitted score/response so they can retake the test.`
      )
    ) {
      return false;
    }
    try {
      const res = await window.PortalAPI.request('resetCandidate', {
        passcode,
        email: c.email,
      });
      if (res.ok) {
        window.PortalApp.toast(`Attempt reset for ${c.name}.`, 'success');
        await loadDashboard();
        return true;
      }
      window.PortalApp.toast(res.error || 'Could not reset candidate.', 'error');
      return false;
    } catch (err) {
      window.PortalApp.toast(err.message || 'Error resetting candidate.', 'error');
      return false;
    }
  }

  function renderQuestionsList() {
    const listEl = document.getElementById('questions-admin-list');
    listEl.innerHTML = '';
    const questions = dashboardData.questions || [];

    questions.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'qa-card';
      card.innerHTML = `
        <div class="qa-card-head">
          <div>
            <span class="pill-tag">${escapeHtml(q.id)}</span>
            <span class="badge badge-neutral">${escapeHtml(q.section)}</span>
            <span class="badge badge-neutral">+2.5 / −0.5</span>
          </div>
        </div>
        <div><strong>${idx + 1}.</strong> ${escapeHtml(q.text || q.question)}</div>
        <div class="qa-options">
          ${['A', 'B', 'C', 'D']
            .map(
              (k) =>
                `<div class="${q.correctAnswer === k ? 'qa-opt-correct' : ''}"><strong>${k}:</strong> ${escapeHtml(q.options[k])}</div>`
            )
            .join('')}
        </div>
      `;
      listEl.appendChild(card);
    });
  }

  async function saveBulkCandidates() {
    const raw = document.getElementById('bulk-cands-textarea').value.trim();
    if (!raw) return;

    const candidates = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(',').map((s) => s.trim());
        return {
          candidateId: parts[0] || '',
          name: parts[1] || '',
          email: parts[2] || '',
          phone: parts[3] || '',
        };
      });

    const res = await window.PortalAPI.request('addCandidates', {
      passcode,
      candidates,
    });
    if (res.ok) {
      document.getElementById('add-cands-modal').classList.add('hidden');
      document.getElementById('bulk-cands-textarea').value = '';
      window.PortalApp.toast(
        `Added ${res.added} candidate(s) (skipped ${res.skipped}).`,
        'success'
      );
      await loadDashboard();
    } else {
      window.PortalApp.toast(res.error || 'Import failed.', 'error');
    }
  }

  async function sendInviteEmails() {
    const defaultUrl = window.location.href.split('#')[0];
    const portalUrl = prompt(
      'Enter the public Portal URL candidates will open:',
      defaultUrl
    );
    if (!portalUrl) return;

    const res = await window.PortalAPI.request('sendInviteEmails', {
      passcode,
      portalUrl,
    });
    if (res.ok) {
      const msg =
        res.failedCount > 0
          ? `Sent ${res.sent} invite(s), ${res.failedCount} failed: ${(res.errors || []).join('; ')}`
          : `Invite emails sent to ${res.sent} candidate(s).`;
      window.PortalApp.toast(msg, res.failedCount > 0 ? 'warn' : 'success');
    } else {
      window.PortalApp.toast(res.error || 'Could not send invites.', 'error');
    }
  }

  function exportResultsCsv() {
    const cands = dashboardData.candidates || [];
    const sections = dashboardData.sections || [];
    const headers = [
      'CandidateID',
      'Name',
      'Email',
      'Phone',
      'Status',
      'Score',
      'TotalMarks',
      'Percentage',
      'Result',
      'Correct',
      'Wrong',
      'Unanswered',
      ...sections,
      'TabSwitches',
      'FullscreenExits',
      'AutoSubmitted',
      'SubmitTime',
    ];
    const lines = [headers.map((h) => `"${h}"`).join(',')];
    cands.forEach((c) => {
      const s = c.sectionScores || {};
      const row = [
        c.candidateId,
        c.name,
        c.email,
        c.phone,
        c.status,
        c.score ?? '',
        c.totalMarks ?? '',
        c.percentage ?? '',
        c.result || '',
        c.correctCount ?? '',
        c.wrongCount ?? '',
        c.unansweredCount ?? '',
        ...sections.map((sec) => s[sec] ?? ''),
        c.tabSwitches ?? 0,
        c.fullscreenExits ?? 0,
        c.autoSubmitted ?? false,
        c.submitTime || '',
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
      lines.push(row.join(','));
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `synexa-assessment-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function populateSettingsForm() {
    const cfg = dashboardData.config || {};
    document.getElementById('set-title').value = cfg.examTitle || '';
    document.getElementById('set-org').value = cfg.organizationName || '';
    document.getElementById('set-duration').value = cfg.durationMinutes || 60;
    document.getElementById('set-passmarks').value = cfg.passMarks || 70;
    document.getElementById('set-maxtab').value = cfg.maxTabSwitches || 3;
    document.getElementById('set-shortlist').checked = cfg.enforceShortlist !== false;
    document.getElementById('set-instructions').value = cfg.instructions || '';
    document.getElementById('set-autosubmit').checked = Boolean(cfg.autoSubmitOnMaxViolations);
    document.getElementById('set-fullscreen').checked = Boolean(cfg.requireFullscreen);
    document.getElementById('set-shuffle-q').checked = Boolean(cfg.shuffleQuestions);
    document.getElementById('set-shuffle-opt').checked = Boolean(cfg.shuffleOptions);
    document.getElementById('set-sendemail').checked = cfg.sendConfirmationEmail !== false;
    document.getElementById('set-showscore').checked = cfg.showScoreToCandidate !== false;
    document.getElementById('set-newpass').value = '';
  }

  async function saveSettingsForm(e) {
    e.preventDefault();
    const newAdminPasscode = document.getElementById('set-newpass').value.trim();
    const res = await window.PortalAPI.request('updateSettings', {
      passcode,
      newAdminPasscode,
      settings: {
        examTitle: document.getElementById('set-title').value.trim(),
        organizationName: document.getElementById('set-org').value.trim(),
        durationMinutes: Number(document.getElementById('set-duration').value) || 60,
        passMarks: Number(document.getElementById('set-passmarks').value) || 70,
        maxTabSwitches: Number(document.getElementById('set-maxtab').value) || 3,
        enforceShortlist: document.getElementById('set-shortlist').checked,
        instructions: document.getElementById('set-instructions').value.trim(),
        autoSubmitOnMaxViolations: document.getElementById('set-autosubmit').checked,
        requireFullscreen: document.getElementById('set-fullscreen').checked,
        shuffleQuestions: document.getElementById('set-shuffle-q').checked,
        shuffleOptions: document.getElementById('set-shuffle-opt').checked,
        sendConfirmationEmail: document.getElementById('set-sendemail').checked,
        showScoreToCandidate: document.getElementById('set-showscore').checked,
      },
    });
    if (res.ok) {
      if (newAdminPasscode) passcode = newAdminPasscode;
      window.PortalApp.toast('Settings saved.', 'success');
      await loadDashboard();
      await window.PortalApp.refreshPublicConfig();
    } else {
      window.PortalApp.toast(res.error || 'Failed to update settings.', 'error');
    }
  }

  function populateConnectionTab() {
    document.getElementById('gas-url-input').value = window.PortalAPI.getGasUrl();
    const sheetBox = document.getElementById('sheet-link-box');
    const sheetLink = document.getElementById('open-sheet-link');
    if (dashboardData && dashboardData.spreadsheetUrl) {
      sheetLink.href = dashboardData.spreadsheetUrl;
      sheetBox.classList.remove('hidden');
    } else {
      sheetBox.classList.add('hidden');
    }
  }

  async function saveAndTestGasUrl() {
    const url = document.getElementById('gas-url-input').value.trim();
    const statusBox = document.getElementById('gas-status-box');
    statusBox.className = 'alert hidden';
    try {
      const health = await window.PortalAPI.testConnection(url);
      window.PortalAPI.setGasUrl(url);
      statusBox.textContent = `Connected! Exam: "${health.examTitle}".`;
      statusBox.className = 'alert alert-success';
      window.PortalApp.updateConnectionBadge();
      await window.PortalApp.refreshPublicConfig();
      window.PortalApp.toast('Connected to Google Apps Script! Please sign in again.', 'success');
      lockAdmin();
    } catch (err) {
      statusBox.textContent = `Connection failed: ${err.message}`;
      statusBox.className = 'alert alert-danger';
    }
  }

  function clearGasUrl() {
    window.PortalAPI.setGasUrl('');
    document.getElementById('gas-url-input').value = '';
    document.getElementById('gas-status-box').className = 'alert hidden';
    window.PortalApp.updateConnectionBadge();
    window.PortalApp.refreshPublicConfig();
    window.PortalApp.toast('Switched to Local Demo Mode.', 'warn');
    lockAdmin();
  }

  function lockAdmin() {
    passcode = '';
    dashboardData = null;
    document.getElementById('admin-workspace').classList.add('hidden');
    document.getElementById('admin-login-box').classList.remove('hidden');
  }

  function bindUI() {
    document
      .getElementById('admin-login-form')
      .addEventListener('submit', handleAdminLogin);

    document
      .getElementById('admin-refresh-btn')
      .addEventListener('click', loadDashboard);

    document
      .getElementById('admin-logout-btn')
      .addEventListener('click', lockAdmin);

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.remove('hidden');
      });
    });

    document
      .getElementById('cand-search')
      .addEventListener('input', renderCandidatesTable);
    document
      .getElementById('cand-status-filter')
      .addEventListener('change', renderCandidatesTable);

    document
      .getElementById('open-add-cands-btn')
      .addEventListener('click', () =>
        document.getElementById('add-cands-modal').classList.remove('hidden')
      );
    document
      .getElementById('close-add-cands-btn')
      .addEventListener('click', () =>
        document.getElementById('add-cands-modal').classList.add('hidden')
      );
    document
      .getElementById('save-bulk-cands-btn')
      .addEventListener('click', saveBulkCandidates);

    document
      .getElementById('send-invites-btn')
      .addEventListener('click', sendInviteEmails);
    document
      .getElementById('export-csv-btn')
      .addEventListener('click', exportResultsCsv);

    document
      .getElementById('close-cd-btn')
      .addEventListener('click', () =>
        document.getElementById('cand-detail-modal').classList.add('hidden')
      );

    document
      .getElementById('settings-form')
      .addEventListener('submit', saveSettingsForm);

    document
      .getElementById('save-gas-url-btn')
      .addEventListener('click', saveAndTestGasUrl);
    document
      .getElementById('clear-gas-url-btn')
      .addEventListener('click', clearGasUrl);
  }

  return {
    bindUI,
  };
})();
