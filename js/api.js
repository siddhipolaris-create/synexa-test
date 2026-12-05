/**
 * API Client for Google Apps Script Web App + Local Demo Mode fallback.
 *
 * Uses Content-Type: text/plain;charset=utf-8 on POST so browsers treat the request
 * as a CORS simple request and do NOT send an OPTIONS preflight (which GAS rejects).
 */
window.PortalAPI = (function () {
  const PREFIX = window.PORTAL_CONFIG.STORAGE_PREFIX;
  const GAS_URL_KEY = PREFIX + 'gas_url';
  const DEMO_DB_KEY = PREFIX + 'demo_db';

  function getGasUrl() {
    const saved = localStorage.getItem(GAS_URL_KEY);
    if (saved !== null) return saved.trim();
    if (window.PORTAL_CONFIG.USE_DATABASE && typeof window.location === 'object' && window.location.protocol !== 'file:') {
      const explicit = (window.PORTAL_CONFIG.API_URL || '').trim();
      if (explicit) return explicit;
      const p = window.location.pathname || '/';
      return (p === '/test' || p.startsWith('/test/')) ? '/test/api/portal' : '/api/portal';
    }
    return (window.PORTAL_CONFIG.GAS_WEB_APP_URL || '').trim();
  }

  function setGasUrl(url) {
    const clean = String(url || '').trim();
    if (!clean) localStorage.removeItem(GAS_URL_KEY);
    else localStorage.setItem(GAS_URL_KEY, clean);
  }

  function isDemoMode() {
    return !getGasUrl();
  }

  async function request(action, payload = {}) {
    const url = getGasUrl();
    if (!url) {
      return DemoBackend.handle(action, payload);
    }

    const isLocalApi = url.startsWith('/');
    const body = JSON.stringify(Object.assign({ action }, payload));
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': isLocalApi ? 'application/json' : 'text/plain;charset=utf-8',
      },
      body: body,
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from backend`);
    }

    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch (_) {
      throw new Error(
        'Invalid JSON returned from backend. Check deployment and DATABASE_URL configuration.'
      );
    }
  }

  async function testConnection(url) {
    const clean = String(url || '').trim();
    if (!clean) throw new Error('Please enter a Web App URL.');
    const response = await fetch(clean + '?action=health', {
      method: 'GET',
      redirect: 'follow',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data.ok) throw new Error(data.error || 'Health check failed.');
    return data;
  }

  /* ==================== LOCAL DEMO BACKEND (MIRRORS Code.gs) ==================== */
  const SECTIONS = [
    'Section A — Logical Reasoning and Mathematics',
    'Section B — Python and Programming Fundamentals',
    'Section C — APIs, JSON and Webhooks',
    'Section D — Database and Data Management',
    'Section E — n8n and Automation',
    'Section F — AI API and Document Processing',
    'Section G — Practical Security and System Thinking',
    'Section H — Mindset, Teamwork and Sportsmanship',
  ];

  const MARKS_CORRECT = 2.5;
  const MARKS_WRONG = -0.5;

  const QUESTION_BANK = [
    { id: 'Q1', section: SECTIONS[0], text: 'A car travels 300 km. It travels the first 150 km at 60 km/h and the remaining 150 km at 100 km/h. What is its average speed for the entire journey?', options: { A: '75 km/h', B: '80 km/h', C: '85 km/h', D: '90 km/h' }, correctAnswer: 'A' },
    { id: 'Q2', section: SECTIONS[0], text: 'If 5 developers can complete a task in 12 days, how many days will 10 developers take, assuming equal productivity?', options: { A: '3 days', B: '6 days', C: '8 days', D: '10 days' }, correctAnswer: 'B' },
    { id: 'Q3', section: SECTIONS[0], text: 'Find the next number: 2, 6, 12, 20, 30, ?', options: { A: '36', B: '40', C: '42', D: '44' }, correctAnswer: 'C' },
    { id: 'Q4', section: SECTIONS[0], text: 'A product costs ₹800. Its price increases by 25% and then decreases by 20%. What is the final price?', options: { A: '₹760', B: '₹780', C: '₹800', D: '₹820' }, correctAnswer: 'C' },
    { id: 'Q5', section: SECTIONS[0], text: 'Amit is taller than Rahul. Rahul is taller than Neha. Who is the shortest?', options: { A: 'Amit', B: 'Rahul', C: 'Neha', D: 'Cannot determine' }, correctAnswer: 'C' },
    { id: 'Q6', section: SECTIONS[0], text: 'A box contains 3 red balls and 2 blue balls. What is the probability of randomly selecting a blue ball?', options: { A: '20%', B: '30%', C: '40%', D: '50%' }, correctAnswer: 'C' },
    { id: 'Q7', section: SECTIONS[0], text: 'A number is multiplied by 4 and then 12 is added. The result is 52. What is the original number?', options: { A: '8', B: '10', C: '12', D: '14' }, correctAnswer: 'B' },
    { id: 'Q8', section: SECTIONS[0], text: 'A person travels at 40 km/h for 3 hours. How far do they travel?', options: { A: '100 km', B: '110 km', C: '120 km', D: '140 km' }, correctAnswer: 'C' },
    { id: 'Q9', section: SECTIONS[0], text: 'If all developers are programmers and some programmers are testers, which statement is definitely true?', options: { A: 'All developers are testers.', B: 'All testers are developers.', C: 'All developers are programmers.', D: 'No developer is a tester.' }, correctAnswer: 'C' },
    { id: 'Q10', section: SECTIONS[0], text: 'A developer completes 20% of a project in 4 days. At the same constant rate, how many days will the entire project take?', options: { A: '16 days', B: '18 days', C: '20 days', D: '24 days' }, correctAnswer: 'C' },

    { id: 'Q11', section: SECTIONS[1], text: 'Which Python data structure stores information in key-value pairs?', options: { A: 'List', B: 'Tuple', C: 'Dictionary', D: 'Set' }, correctAnswer: 'C' },
    { id: 'Q12', section: SECTIONS[1], text: 'What will this code print?\nx = [10, 20, 30]\nprint(len(x))', options: { A: '2', B: '3', C: '10', D: '30' }, correctAnswer: 'B' },
    { id: 'Q13', section: SECTIONS[1], text: 'Which keyword is used to handle exceptions in Python?', options: { A: 'if', B: 'for', C: 'try', D: 'import' }, correctAnswer: 'C' },
    { id: 'Q14', section: SECTIONS[1], text: 'What is the correct way to check whether a dictionary contains a key named name?', options: { A: 'if name in dictionary', B: 'if "name" in dictionary', C: 'if dictionary == name', D: 'if dictionary.has(name)' }, correctAnswer: 'B' },
    { id: 'Q15', section: SECTIONS[1], text: 'Why is input validation important in a legal document collection system?', options: { A: 'To make the website colourful', B: 'To ensure incoming information is in an acceptable format', C: 'To increase internet speed', D: 'To automatically approve legal documents' }, correctAnswer: 'B' },
    { id: 'Q16', section: SECTIONS[1], text: 'What is the purpose of a function in Python?', options: { A: 'To store images', B: 'To execute reusable blocks of code', C: 'To create databases automatically', D: 'To connect only to the internet' }, correctAnswer: 'B' },

    { id: 'Q17', section: SECTIONS[2], text: 'Which HTTP method is commonly used to submit a new message to a backend?', options: { A: 'GET', B: 'POST', C: 'DELETE', D: 'TRACE' }, correctAnswer: 'B' },
    { id: 'Q18', section: SECTIONS[2], text: 'What is a webhook?', options: { A: 'A database table', B: 'An automatic notification sent to an endpoint when an event occurs', C: 'A programming language', D: 'A type of AI model' }, correctAnswer: 'B' },
    { id: 'Q19', section: SECTIONS[2], text: 'Which of the following is valid JSON?', options: { A: '{name: "Amit"}', B: '{"name": "Amit"}', C: '{"name" = "Amit"}', D: '("name": "Amit")' }, correctAnswer: 'B' },
    { id: 'Q20', section: SECTIONS[2], text: 'Why should an API key be kept secret?', options: { A: 'It makes the application faster', B: 'It can provide access to a paid or protected service', C: 'It improves the design', D: 'It reduces database size' }, correctAnswer: 'B' },
    { id: 'Q21', section: SECTIONS[2], text: 'WhatsApp sends a new client message to your application. Which mechanism is most appropriate for receiving the event automatically?', options: { A: 'Manual database entry', B: 'Webhook', C: 'Excel formula', D: 'CSS' }, correctAnswer: 'B' },

    { id: 'Q22', section: SECTIONS[3], text: 'What is a primary key?', options: { A: 'A password for the database', B: 'A unique identifier for a database record', C: 'A type of programming language', D: 'A backup file' }, correctAnswer: 'B' },
    { id: 'Q23', section: SECTIONS[3], text: 'One client can have multiple legal matters. What is the most appropriate relationship?', options: { A: 'One-to-one', B: 'One-to-many', C: 'Many-to-one in both directions only', D: 'No relationship' }, correctAnswer: 'B' },
    { id: 'Q24', section: SECTIONS[3], text: 'Where should the actual conversation history be stored so it remains available tomorrow?', options: { A: 'Only in temporary Python variables', B: 'In persistent database storage', C: 'Only in the AI prompt', D: "In the developer's browser" }, correctAnswer: 'B' },
    { id: 'Q25', section: SECTIONS[3], text: 'What is the purpose of a foreign key?', options: { A: 'To connect related records across database tables', B: 'To encrypt a PDF', C: 'To send WhatsApp messages', D: 'To create an API key' }, correctAnswer: 'A' },

    { id: 'Q26', section: SECTIONS[4], text: 'What is n8n primarily used for in our MVP?', options: { A: 'Training AI models', B: 'Connecting services and automating workflows', C: 'Designing legal documents', D: 'Hosting mobile applications' }, correctAnswer: 'B' },
    { id: 'Q27', section: SECTIONS[4], text: 'Which n8n node is commonly used to receive incoming webhook events?', options: { A: 'Webhook', B: 'Spreadsheet', C: 'Schedule Trigger', D: 'Email Send' }, correctAnswer: 'A' },
    { id: 'Q28', section: SECTIONS[4], text: 'What is the purpose of an IF node?', options: { A: 'To store documents', B: 'To make decisions based on conditions', C: 'To create a new database', D: 'To train an AI model' }, correctAnswer: 'B' },
    { id: 'Q29', section: SECTIONS[4], text: 'If the Python backend is temporarily unavailable, what is the best workflow behaviour?', options: { A: "Delete the client's message", B: 'Retry appropriately, log the failure and avoid losing the message', C: 'Send a random AI response', D: 'Stop the entire system permanently' }, correctAnswer: 'B' },

    { id: 'Q30', section: SECTIONS[5], text: 'What is the primary purpose of an AI API in our MVP?', options: { A: 'To replace the advocate', B: 'To understand messages, extract information and assist in drafting', C: 'To store all files permanently', D: 'To create a WhatsApp account' }, correctAnswer: 'B' },
    { id: 'Q31', section: SECTIONS[5], text: 'A client has already provided their age. What should the AI assistant do when collecting additional information?', options: { A: 'Ask for their age again in every conversation', B: 'Use the saved age and ask for the next missing information', C: 'Ignore the previous conversation', D: 'Invent the remaining details' }, correctAnswer: 'B' },
    { id: 'Q32', section: SECTIONS[5], text: 'What is OCR used for?', options: { A: 'Converting text in scanned images or documents into machine-readable text', B: 'Sending emails', C: 'Managing passwords', D: 'Creating database tables' }, correctAnswer: 'A' },
    { id: 'Q33', section: SECTIONS[5], text: 'The AI extracts an address from an Aadhaar document. What should the system do before using it in a legal draft?', options: { A: 'Accept it without checking', B: 'Verify it against the document and confirm any required details with the client', C: 'Change the address automatically', D: 'Ignore the original document' }, correctAnswer: 'B' },

    { id: 'Q34', section: SECTIONS[6], text: 'Two clients are using the same WhatsApp legal agent. How should their information be handled?', options: { A: 'Store everything in one shared conversation', B: 'Maintain separate client and matter records and enforce access controls', C: 'Send both clients the same conversation history', D: 'Store information only in AI prompts' }, correctAnswer: 'B' },
    { id: 'Q35', section: SECTIONS[6], text: "The AI produces a Will draft containing a beneficiary's name that the client never provided. What should the system do?", options: { A: 'Accept the draft automatically', B: 'Treat the name as an unverified assumption, flag it and require advocate review', C: 'Submit the document', D: 'Replace the name with a random name' }, correctAnswer: 'B' },

    { id: 'Q36', section: SECTIONS[7], text: 'You are working on a project with three other developers. Your assigned task is delayed because you are facing a technical problem. What would you do?', options: { A: 'Wait until someone asks you about the progress.', B: 'Blame another team member for not helping you.', C: 'Try to resolve the issue, communicate the blocker to the team and ask for help if needed.', D: 'Ignore the task and start working on something else.' }, correctAnswer: 'C' },
    { id: 'Q37', section: SECTIONS[7], text: 'Your teammate has written code that is not very efficient. You know a better way to solve the problem. What would you do?', options: { A: 'Replace their code without informing them.', B: 'Explain your approach, discuss the differences and work together to improve the solution.', C: 'Tell the manager that your teammate is not capable.', D: 'Let them continue even if it creates problems for the project.' }, correctAnswer: 'B' },
    { id: 'Q38', section: SECTIONS[7], text: 'During a team competition, another teammate gets recognition for a project that you also contributed significantly to. How would you react?', options: { A: 'Stop contributing because you did not receive recognition.', B: 'Publicly argue that you deserve more credit.', C: "Appreciate the team's achievement and communicate your contribution professionally when appropriate.", D: 'Refuse to participate in future competitions.' }, correctAnswer: 'C' },
    { id: 'Q39', section: SECTIONS[7], text: 'Your senior reviews your work and points out several mistakes. You genuinely believed your work was correct. What would you do?', options: { A: 'Defend every decision and refuse to make changes.', B: 'Take the feedback constructively, understand the mistakes and improve your work.', C: 'Feel insulted and stop asking for feedback.', D: 'Ignore the feedback and submit the same work again.' }, correctAnswer: 'B' },
    { id: 'Q40', section: SECTIONS[7], text: 'Your team is close to a deadline, and suddenly a technology you planned to use stops working. What would you do?', options: { A: 'Wait for the manager to find a solution.', B: 'Immediately abandon the project.', C: 'Explore alternatives, discuss possible solutions with the team and adapt the plan.', D: 'Continue using the technology even though it is not working.' }, correctAnswer: 'C' },
  ];

  const SHORTLIST = [
    ['SYN-001', 'Chaitanya Bharat Khandagale', 'chaitanyakhandagale15@gmail.com', '9579952699'],
    ['SYN-002', 'Aradhy Pravin Jadhav', 'aradhy281@gmail.com', '9503127403'],
    ['SYN-003', 'Tasalima Gulab Jamadar', 'tasalimaj2504@gmail.com', '9284514898'],
    ['SYN-004', 'Patil Shravani Sachin', 'patilshravani602@gmail.com', '9322546489'],
    ['SYN-005', 'Darshan Nitin Patil', 'darshannpatil20@gmail.com', '9373820920'],
    ['SYN-006', 'Samay Masram', 'samaymasram1404@gmail.com', '9322654069'],
    ['SYN-007', 'Anuja Vijay Herwade', 'anujaherwade31@gmail.com', '9561847191'],
    ['SYN-008', 'Anurag Charudatta Kale', 'anuragkale264@gmail.com', '8208509317'],
    ['SYN-009', 'Harshada Jivandhar Keste', 'kesteharshada87@gmail.com', '8888255108'],
    ['SYN-010', 'Tejshree Ramesh Karande', 'tejshreekarande23@gmail.com', '9730916264'],
    ['SYN-011', 'Aparna Umesh Bhore', 'aparnabhore14@gmail.com', '7756902730'],
    ['SYN-012', 'Rushikesh Shivanand Anantpure', 'anantpurerushikesh@gmail.com', '7822973489'],
    ['SYN-013', 'Purva Chavare', 'purvachavare5@gmail.com', '9527259972'],
    ['SYN-014', 'Tejas Nandkumar Babar', 'tejasbabar335@gmail.com', '9322641187'],
    ['SYN-015', 'Suyash Arun Jadhav', 'suyashjadhav422@gmail.com', '9699009641'],
    ['SYN-016', 'Prasad Prakash Kumbhar', 'prasadkumbhar985@gmail.com', '8792334393'],
    ['SYN-017', 'Ayush Tanaji Adekar', 'ayushadekar04@gmail.com', '7798793204'],
    ['SYN-018', 'Rushikesh Ramesh Kharage', 'rushikeshkharage04@gmail.com', '8799911368'],
    ['SYN-019', 'pratik kumar patil', 'pratikpatil12324@gmail.com', '9022073279'],
    ['SYN-020', 'Prathmesh Mahadev Chopade', 'prathmeshchopade96@gmail.com', '9130949522'],
    ['SYN-021', 'Mrudula Rajendra Waghmode', 'mrudulawaghmode11@gmail.com', '8055793517'],
    ['SYN-022', 'Sanjivanee Santosh Todakar', 'sanjivanee244@gmail.com', '8208101532'],
    ['SYN-023', 'Pranoti Pravin Sankpal', 'pranotisankpal76@gmail.com', '9322661904'],
    ['SYN-024', 'Shreyash Suresh Chavare', 'shreyashchavare14@gmail.com', '7532889696'],
    ['SYN-025', 'Vaishnav Bhairu Tevaratti', 'vaishnavtevaratti@gmail.com', '9370984500'],
    ['SYN-026', 'Rutuja Rahul Dhavale', 'dhavalerutuja58@gmail.com', '9665909640'],
    ['SYN-027', 'Rutuja Suhas Puranik', 'rutujapuranik7@gmail.com', '9404617583'],
    ['SYN-028', 'Sneha Ravasaheb Patil', 'snehapatil5581@gmail.com', '8530203453'],
    ['SYN-029', 'Apurva Rajiv Shinde', 'shindeapurva84@gmail.com', '8177883514'],
    ['SYN-030', 'Swapnil Dilip Pol', 'spol33161@gmail.com', '8552049341'],
    ['SYN-031', 'Shweta Balu Gudase', 'shwetagudse@gmail.com', '9503352510'],
    ['SYN-032', 'Yogesh Shashikant Awati', 'yogeshawati03@gmail.com', '8857918255'],
    ['SYN-033', 'Arti Vaibhav Shintre', 'aartishintre100@gmail.com', '8483843618'],
    ['SYN-034', 'Swaroopa shailesh payashetti', 'payashettyswaroopa@gmail.com', '9823683123'],
    ['SYN-035', 'Amruta Shashikant Powar', 'amrutapowar2103@gmail.com', '7588456484'],
    ['SYN-036', 'Payal Gajanan Shahapure', 'shahapurepayal@gmail.com', '7820866009'],
    ['SYN-037', 'Sayama Javed Pendhari', 'pendharisayama2612@gmail.com', '9373805793'],
    ['SYN-038', 'Samiksha Sagar Danole', 'samidanole@gmail.com', '8767104602'],
    ['SYN-039', 'siddhant prashant latkar', 'siddhalatkar@gmail.com', '9921860179'],
    ['SYN-040', 'Arya Bharat Patil', 'aryapatil2075@gmail.com', '9860553750'],
  ];

  const DemoBackend = {
    seed() {
      return {
        config: {
          examTitle: 'Synexa Solutions | Technical, Logical Aptitude & Workplace Mindset Assessment',
          organizationName: 'Synexa Solutions',
          durationMinutes: 60,
          passMarks: 70,
          marksCorrect: MARKS_CORRECT,
          marksWrong: MARKS_WRONG,
          maxTabSwitches: 3,
          autoSubmitOnMaxViolations: true,
          requireFullscreen: true,
          shuffleQuestions: false,
          shuffleOptions: false,
          enforceShortlist: true,
          sendConfirmationEmail: true,
          showScoreToCandidate: false,
          instructions:
            '40 MCQs across Sections A–H (Total 100 marks, 60 minutes). Marking: +2.5 correct, -0.5 wrong, 0 unanswered. Passing score: 70 marks.',
        },
        adminPasscode: 'synexa-admin-2026',
        shortlist: SHORTLIST.map(([candidateId, name, email, phone]) => ({
          candidateId,
          name,
          email,
          phone,
        })),
        starts: {},
        responses: {},
      };
    },

    load() {
      try {
        const raw = localStorage.getItem(DEMO_DB_KEY);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      const fresh = this.seed();
      this.save(fresh);
      return fresh;
    },

    save(db) {
      localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
    },

    shuffle(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },

    handle(action, payload) {
      const db = this.load();
      const cfg = db.config;

      switch (action) {
        case 'getPublicConfig':
          return {
            ok: true,
            config: cfg,
            questionCount: QUESTION_BANK.length,
            totalMarks: QUESTION_BANK.length * MARKS_CORRECT,
          };

        case 'verifyCandidate': {
          const email = String(payload.email || '').trim().toLowerCase();
          const name = String(payload.name || '').trim();
          const phone = String(payload.phone || '').trim();
          if (!email) return { ok: false, error: 'Please enter your registered email address.' };

          if (db.responses[email]) {
            return {
              ok: false,
              alreadySubmitted: true,
              error: 'You have already submitted this assessment.',
              submission: db.responses[email],
            };
          }

          const match = db.shortlist.find((c) => c.email.toLowerCase() === email);
          if (cfg.enforceShortlist && !match) {
            return {
              ok: false,
              error: 'Email not found in the shortlisted list. Try chaitanyakhandagale15@gmail.com in Demo Mode.',
            };
          }

          const resolvedName = (match && match.name) || name;
          const resolvedPhone = phone || (match && match.phone) || '';
          if (!resolvedName || !resolvedPhone) {
            return { ok: false, error: 'Please enter Full Name, Email, and Phone Number.' };
          }
          if (match && match.phone && phone) {
            const cleanIn = phone.replace(/\D/g, '').slice(-10);
            const cleanMatch = match.phone.replace(/\D/g, '').slice(-10);
            if (cleanIn && cleanMatch && cleanIn !== cleanMatch) {
              return { ok: false, error: 'Phone number does not match shortlisted record.' };
            }
          }

          let remainingSeconds = cfg.durationMinutes * 60;
          if (db.starts[email]) {
            const elapsed = Math.floor((Date.now() - new Date(db.starts[email]).getTime()) / 1000);
            remainingSeconds = Math.max(0, remainingSeconds - elapsed);
          }

          return {
            ok: true,
            candidate: {
              candidateId: (match && match.candidateId) || '',
              name: resolvedName,
              email,
              phone: resolvedPhone,
              status: db.starts[email] ? 'Started' : 'Invited',
              remainingSeconds,
            },
            config: cfg,
            questionCount: QUESTION_BANK.length,
            totalMarks: QUESTION_BANK.length * MARKS_CORRECT,
          };
        }

        case 'startAssessment': {
          const ver = this.handle('verifyCandidate', payload);
          if (!ver.ok) return ver;
          const email = ver.candidate.email;
          if (!db.starts[email]) {
            db.starts[email] = new Date().toISOString();
            this.save(db);
          }
          const elapsed = Math.floor((Date.now() - new Date(db.starts[email]).getTime()) / 1000);
          const remainingSeconds = Math.max(0, cfg.durationMinutes * 60 - elapsed);
          let questions = QUESTION_BANK.map((q) => ({
            id: q.id,
            section: q.section,
            text: q.text,
            options: q.options,
            marks: MARKS_CORRECT,
          }));
          if (cfg.shuffleQuestions) questions = this.shuffle(questions);
          return {
            ok: true,
            startTime: db.starts[email],
            remainingSeconds,
            config: cfg,
            questions,
          };
        }

        case 'submitAssessment': {
          const email = String(payload.email || '').trim().toLowerCase();
          if (db.responses[email]) {
            return { ok: false, alreadySubmitted: true, error: 'Already submitted.' };
          }
          const answers = payload.answers || {};
          let score = 0;
          let correctCount = 0;
          let wrongCount = 0;
          let unansweredCount = 0;
          const sectionScores = {};
          SECTIONS.forEach((s) => {
            sectionScores[s] = 0;
          });

          const answerSummary = {};
          QUESTION_BANK.forEach((q) => {
            const raw = String(answers[q.id] || '').trim().toUpperCase();
            const chosen = ['A', 'B', 'C', 'D'].includes(raw) ? raw : '';
            let delta = 0;
            let status = 'unanswered';
            if (!chosen) {
              unansweredCount++;
            } else if (chosen === q.correctAnswer) {
              delta = MARKS_CORRECT;
              correctCount++;
              status = 'correct';
            } else {
              delta = MARKS_WRONG;
              wrongCount++;
              status = 'wrong';
            }
            score += delta;
            sectionScores[q.section] = Math.round((sectionScores[q.section] + delta) * 100) / 100;
            answerSummary[q.id] = {
              selected: chosen,
              correct: q.correctAnswer,
              status,
              marks: delta,
            };
          });

          score = Math.round(score * 100) / 100;
          const total = QUESTION_BANK.length * MARKS_CORRECT;
          const percentage = Math.round((score / total) * 1000) / 10;
          const passed = score >= cfg.passMarks;
          const result = passed ? 'PASS' : 'NOT PASSED';
          const submitTime = new Date().toISOString();

          db.responses[email] = {
            timestamp: submitTime,
            name: payload.name,
            email,
            phone: payload.phone,
            score,
            total,
            percentage,
            result,
            correctCount,
            wrongCount,
            unansweredCount,
            sectionScores,
            answers: answerSummary,
            tabSwitches: Number(payload.tabSwitches) || 0,
            fullscreenExits: Number(payload.fullscreenExits) || 0,
            totalWarnings: Number(payload.totalWarnings) || ((Number(payload.tabSwitches) || 0) + (Number(payload.fullscreenExits) || 0)),
            autoSubmitted: Boolean(payload.autoSubmitted),
            violationLog: payload.violationLog || [],
          };
          this.save(db);

          return {
            ok: true,
            submitTime,
            emailSent: false,
            demoEmailNote: 'Simulated in Demo Mode (connect Apps Script for MailApp emails).',
            showScore: cfg.showScoreToCandidate,
            score,
            total,
            percentage,
            result,
            correctCount,
            wrongCount,
            unansweredCount,
            sectionScores,
          };
        }

        case 'adminLogin':
          return String(payload.passcode || '').trim() === db.adminPasscode
            ? { ok: true }
            : { ok: false, error: 'Invalid admin passcode.' };

        case 'getAdminDashboard': {
          if (String(payload.passcode || '').trim() !== db.adminPasscode) {
            return { ok: false, error: 'Invalid admin passcode.' };
          }
          const candidates = db.shortlist.map((c) => {
            const em = c.email.toLowerCase();
            const resp = db.responses[em];
            const started = Boolean(db.starts[em]);
            return {
              candidateId: c.candidateId,
              name: resp ? resp.name : c.name,
              email: em,
              phone: resp ? resp.phone : c.phone,
              status: resp ? 'Submitted' : started ? 'Started' : 'Invited',
              submitTime: resp ? resp.timestamp : '',
              score: resp ? resp.score : null,
              totalMarks: 100,
              percentage: resp ? resp.percentage : null,
              result: resp ? resp.result : '',
              passed: resp ? resp.result === 'PASS' : false,
              correctCount: resp ? resp.correctCount : null,
              wrongCount: resp ? resp.wrongCount : null,
              unansweredCount: resp ? resp.unansweredCount : null,
              sectionScores: resp ? resp.sectionScores : null,
              tabSwitches: resp ? resp.tabSwitches : 0,
              fullscreenExits: resp ? resp.fullscreenExits : 0,
              autoSubmitted: resp ? resp.autoSubmitted : false,
              answers: resp ? resp.answers : null,
              violationLog: resp ? resp.violationLog : [],
            };
          });
          return {
            ok: true,
            config: cfg,
            sections: SECTIONS,
            candidates,
            questions: QUESTION_BANK,
            spreadsheetUrl: '',
          };
        }

        case 'addCandidates': {
          if (String(payload.passcode || '').trim() !== db.adminPasscode) {
            return { ok: false, error: 'Unauthorized' };
          }
          let added = 0;
          let skipped = 0;
          (payload.candidates || []).forEach((c) => {
            const email = String(c.email || '').trim().toLowerCase();
            const name = String(c.name || '').trim();
            if (!email || !name || db.shortlist.some((x) => x.email.toLowerCase() === email)) {
              skipped++;
              return;
            }
            db.shortlist.push({
              candidateId: c.candidateId || `SYN-${String(db.shortlist.length + 1).padStart(3, '0')}`,
              name,
              email,
              phone: c.phone || '',
            });
            added++;
          });
          this.save(db);
          return { ok: true, added, skipped };
        }

        case 'resetCandidate': {
          if (String(payload.passcode || '').trim() !== db.adminPasscode) {
            return { ok: false, error: 'Unauthorized' };
          }
          const email = String(payload.email || '').trim().toLowerCase();
          if (!email) return { ok: false, error: 'Missing candidate email.' };
          delete db.responses[email];
          delete db.starts[email];
          this.save(db);
          return { ok: true, email };
        }

        case 'sendInviteEmails':
          return {
            ok: false,
            error: 'Email sending requires a connected Google Apps Script deployment.',
          };

        case 'updateSettings': {
          if (String(payload.passcode || '').trim() !== db.adminPasscode) {
            return { ok: false, error: 'Unauthorized' };
          }
          Object.assign(db.config, payload.settings || {});
          if (payload.newAdminPasscode && payload.newAdminPasscode.trim()) {
            db.adminPasscode = payload.newAdminPasscode.trim();
          }
          this.save(db);
          return { ok: true };
        }

        default:
          return { ok: false, error: 'Unknown action: ' + action };
      }
    },
  };

  return {
    getGasUrl,
    setGasUrl,
    isDemoMode,
    request,
    testConnection,
  };
})();
