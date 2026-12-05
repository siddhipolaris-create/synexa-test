/**
 * SYNEXA SOLUTIONS — Technical, Logical Aptitude & Workplace Mindset Assessment
 * Google Apps Script Backend
 *
 * Spreadsheet ID: 1mgC1gwbIlNW0q8vAjlP7VqcppWlx5ihjMM8HkF0L_ew
 *
 * Spec (from Synexa Solutions Assessment PDF):
 * - 40 MCQs across Sections A–H
 * - +2.5 marks per correct answer
 * - -0.5 marks per incorrect answer
 * - 0 marks per unanswered question
 * - Total Marks: 100 | Duration: 60 minutes | Passing Marks: 70
 */

const SPREADSHEET_ID = "1mgC1gwbIlNW0q8vAjlP7VqcppWlx5ihjMM8HkF0L_ew";
const SHEET_NAME = "Responses";
const CANDIDATES_SHEET_NAME = "Shortlisted";
const PROCTOR_SHEET_NAME = "ProctoringLogs";
const TEST_DURATION_MINUTES = 60;
const PASS_MARKS = 70;
const MARKS_CORRECT = 2.5;
const MARKS_WRONG = -0.5;
const DEFAULT_ADMIN_PASSCODE = "synexa-admin-2026";

const SECTIONS = [
  "Section A — Logical Reasoning and Mathematics",
  "Section B — Python and Programming Fundamentals",
  "Section C — APIs, JSON and Webhooks",
  "Section D — Database and Data Management",
  "Section E — n8n and Automation",
  "Section F — AI API and Document Processing",
  "Section G — Practical Security and System Thinking",
  "Section H — Mindset, Teamwork and Sportsmanship"
];

// Keep correctAnswer on the server only; never sent to candidates.
const QUESTION_BANK = [
  // SECTION A — LOGICAL REASONING AND MATHEMATICS (Q1–Q10 = 25 marks)
  {id:"Q1", section:SECTIONS[0], text:"A car travels 300 km. It travels the first 150 km at 60 km/h and the remaining 150 km at 100 km/h. What is its average speed for the entire journey?", options:{A:"75 km/h",B:"80 km/h",C:"85 km/h",D:"90 km/h"}, correctAnswer:"A"},
  {id:"Q2", section:SECTIONS[0], text:"If 5 developers can complete a task in 12 days, how many days will 10 developers take, assuming equal productivity?", options:{A:"3 days",B:"6 days",C:"8 days",D:"10 days"}, correctAnswer:"B"},
  {id:"Q3", section:SECTIONS[0], text:"Find the next number: 2, 6, 12, 20, 30, ?", options:{A:"36",B:"40",C:"42",D:"44"}, correctAnswer:"C"},
  {id:"Q4", section:SECTIONS[0], text:"A product costs ₹800. Its price increases by 25% and then decreases by 20%. What is the final price?", options:{A:"₹760",B:"₹780",C:"₹800",D:"₹820"}, correctAnswer:"C"},
  {id:"Q5", section:SECTIONS[0], text:"Amit is taller than Rahul. Rahul is taller than Neha. Who is the shortest?", options:{A:"Amit",B:"Rahul",C:"Neha",D:"Cannot determine"}, correctAnswer:"C"},
  {id:"Q6", section:SECTIONS[0], text:"A box contains 3 red balls and 2 blue balls. What is the probability of randomly selecting a blue ball?", options:{A:"20%",B:"30%",C:"40%",D:"50%"}, correctAnswer:"C"},
  {id:"Q7", section:SECTIONS[0], text:"A number is multiplied by 4 and then 12 is added. The result is 52. What is the original number?", options:{A:"8",B:"10",C:"12",D:"14"}, correctAnswer:"B"},
  {id:"Q8", section:SECTIONS[0], text:"A person travels at 40 km/h for 3 hours. How far do they travel?", options:{A:"100 km",B:"110 km",C:"120 km",D:"140 km"}, correctAnswer:"C"},
  {id:"Q9", section:SECTIONS[0], text:"If all developers are programmers and some programmers are testers, which statement is definitely true?", options:{A:"All developers are testers.",B:"All testers are developers.",C:"All developers are programmers.",D:"No developer is a tester."}, correctAnswer:"C"},
  {id:"Q10", section:SECTIONS[0], text:"A developer completes 20% of a project in 4 days. At the same constant rate, how many days will the entire project take?", options:{A:"16 days",B:"18 days",C:"20 days",D:"24 days"}, correctAnswer:"C"},

  // SECTION B — PYTHON AND PROGRAMMING FUNDAMENTALS (Q11–Q16 = 15 marks)
  {id:"Q11", section:SECTIONS[1], text:"Which Python data structure stores information in key-value pairs?", options:{A:"List",B:"Tuple",C:"Dictionary",D:"Set"}, correctAnswer:"C"},
  {id:"Q12", section:SECTIONS[1], text:"What will this code print?\nx = [10, 20, 30]\nprint(len(x))", options:{A:"2",B:"3",C:"10",D:"30"}, correctAnswer:"B"},
  {id:"Q13", section:SECTIONS[1], text:"Which keyword is used to handle exceptions in Python?", options:{A:"if",B:"for",C:"try",D:"import"}, correctAnswer:"C"},
  {id:"Q14", section:SECTIONS[1], text:"What is the correct way to check whether a dictionary contains a key named name?", options:{A:"if name in dictionary",B:'if "name" in dictionary',C:"if dictionary == name",D:"if dictionary.has(name)"}, correctAnswer:"B"},
  {id:"Q15", section:SECTIONS[1], text:"Why is input validation important in a legal document collection system?", options:{A:"To make the website colourful",B:"To ensure incoming information is in an acceptable format",C:"To increase internet speed",D:"To automatically approve legal documents"}, correctAnswer:"B"},
  {id:"Q16", section:SECTIONS[1], text:"What is the purpose of a function in Python?", options:{A:"To store images",B:"To execute reusable blocks of code",C:"To create databases automatically",D:"To connect only to the internet"}, correctAnswer:"B"},

  // SECTION C — APIs, JSON AND WEBHOOKS (Q17–Q21 = 12.5 marks)
  {id:"Q17", section:SECTIONS[2], text:"Which HTTP method is commonly used to submit a new message to a backend?", options:{A:"GET",B:"POST",C:"DELETE",D:"TRACE"}, correctAnswer:"B"},
  {id:"Q18", section:SECTIONS[2], text:"What is a webhook?", options:{A:"A database table",B:"An automatic notification sent to an endpoint when an event occurs",C:"A programming language",D:"A type of AI model"}, correctAnswer:"B"},
  {id:"Q19", section:SECTIONS[2], text:"Which of the following is valid JSON?", options:{A:'{name: "Amit"}',B:'{"name": "Amit"}',C:'{"name" = "Amit"}',D:'("name": "Amit")'}, correctAnswer:"B"},
  {id:"Q20", section:SECTIONS[2], text:"Why should an API key be kept secret?", options:{A:"It makes the application faster",B:"It can provide access to a paid or protected service",C:"It improves the design",D:"It reduces database size"}, correctAnswer:"B"},
  {id:"Q21", section:SECTIONS[2], text:"WhatsApp sends a new client message to your application. Which mechanism is most appropriate for receiving the event automatically?", options:{A:"Manual database entry",B:"Webhook",C:"Excel formula",D:"CSS"}, correctAnswer:"B"},

  // SECTION D — DATABASE AND DATA MANAGEMENT (Q22–Q25 = 10 marks)
  {id:"Q22", section:SECTIONS[3], text:"What is a primary key?", options:{A:"A password for the database",B:"A unique identifier for a database record",C:"A type of programming language",D:"A backup file"}, correctAnswer:"B"},
  {id:"Q23", section:SECTIONS[3], text:"One client can have multiple legal matters. What is the most appropriate relationship?", options:{A:"One-to-one",B:"One-to-many",C:"Many-to-one in both directions only",D:"No relationship"}, correctAnswer:"B"},
  {id:"Q24", section:SECTIONS[3], text:"Where should the actual conversation history be stored so it remains available tomorrow?", options:{A:"Only in temporary Python variables",B:"In persistent database storage",C:"Only in the AI prompt",D:"In the developer's browser"}, correctAnswer:"B"},
  {id:"Q25", section:SECTIONS[3], text:"What is the purpose of a foreign key?", options:{A:"To connect related records across database tables",B:"To encrypt a PDF",C:"To send WhatsApp messages",D:"To create an API key"}, correctAnswer:"A"},

  // SECTION E — n8n AND AUTOMATION (Q26–Q29 = 10 marks)
  {id:"Q26", section:SECTIONS[4], text:"What is n8n primarily used for in our MVP?", options:{A:"Training AI models",B:"Connecting services and automating workflows",C:"Designing legal documents",D:"Hosting mobile applications"}, correctAnswer:"B"},
  {id:"Q27", section:SECTIONS[4], text:"Which n8n node is commonly used to receive incoming webhook events?", options:{A:"Webhook",B:"Spreadsheet",C:"Schedule Trigger",D:"Email Send"}, correctAnswer:"A"},
  {id:"Q28", section:SECTIONS[4], text:"What is the purpose of an IF node?", options:{A:"To store documents",B:"To make decisions based on conditions",C:"To create a new database",D:"To train an AI model"}, correctAnswer:"B"},
  {id:"Q29", section:SECTIONS[4], text:"If the Python backend is temporarily unavailable, what is the best workflow behaviour?", options:{A:"Delete the client's message",B:"Retry appropriately, log the failure and avoid losing the message",C:"Send a random AI response",D:"Stop the entire system permanently"}, correctAnswer:"B"},

  // SECTION F — AI API AND DOCUMENT PROCESSING (Q30–Q33 = 10 marks)
  {id:"Q30", section:SECTIONS[5], text:"What is the primary purpose of an AI API in our MVP?", options:{A:"To replace the advocate",B:"To understand messages, extract information and assist in drafting",C:"To store all files permanently",D:"To create a WhatsApp account"}, correctAnswer:"B"},
  {id:"Q31", section:SECTIONS[5], text:"A client has already provided their age. What should the AI assistant do when collecting additional information?", options:{A:"Ask for their age again in every conversation",B:"Use the saved age and ask for the next missing information",C:"Ignore the previous conversation",D:"Invent the remaining details"}, correctAnswer:"B"},
  {id:"Q32", section:SECTIONS[5], text:"What is OCR used for?", options:{A:"Converting text in scanned images or documents into machine-readable text",B:"Sending emails",C:"Managing passwords",D:"Creating database tables"}, correctAnswer:"A"},
  {id:"Q33", section:SECTIONS[5], text:"The AI extracts an address from an Aadhaar document. What should the system do before using it in a legal draft?", options:{A:"Accept it without checking",B:"Verify it against the document and confirm any required details with the client",C:"Change the address automatically",D:"Ignore the original document"}, correctAnswer:"B"},

  // SECTION G — PRACTICAL SECURITY AND SYSTEM THINKING (Q34–Q35 = 5 marks)
  {id:"Q34", section:SECTIONS[6], text:"Two clients are using the same WhatsApp legal agent. How should their information be handled?", options:{A:"Store everything in one shared conversation",B:"Maintain separate client and matter records and enforce access controls",C:"Send both clients the same conversation history",D:"Store information only in AI prompts"}, correctAnswer:"B"},
  {id:"Q35", section:SECTIONS[6], text:"The AI produces a Will draft containing a beneficiary's name that the client never provided. What should the system do?", options:{A:"Accept the draft automatically",B:"Treat the name as an unverified assumption, flag it and require advocate review",C:"Submit the document",D:"Replace the name with a random name"}, correctAnswer:"B"},

  // SECTION H — MINDSET, TEAMWORK AND SPORTSMANSHIP (Q36–Q40 = 12.5 marks)
  {id:"Q36", section:SECTIONS[7], text:"You are working on a project with three other developers. Your assigned task is delayed because you are facing a technical problem. What would you do?", options:{A:"Wait until someone asks you about the progress.",B:"Blame another team member for not helping you.",C:"Try to resolve the issue, communicate the blocker to the team and ask for help if needed.",D:"Ignore the task and start working on something else."}, correctAnswer:"C"},
  {id:"Q37", section:SECTIONS[7], text:"Your teammate has written code that is not very efficient. You know a better way to solve the problem. What would you do?", options:{A:"Replace their code without informing them.",B:"Explain your approach, discuss the differences and work together to improve the solution.",C:"Tell the manager that your teammate is not capable.",D:"Let them continue even if it creates problems for the project."}, correctAnswer:"B"},
  {id:"Q38", section:SECTIONS[7], text:"During a team competition, another teammate gets recognition for a project that you also contributed significantly to. How would you react?", options:{A:"Stop contributing because you did not receive recognition.",B:"Publicly argue that you deserve more credit.",C:"Appreciate the team's achievement and communicate your contribution professionally when appropriate.",D:"Refuse to participate in future competitions."}, correctAnswer:"C"},
  {id:"Q39", section:SECTIONS[7], text:"Your senior reviews your work and points out several mistakes. You genuinely believed your work was correct. What would you do?", options:{A:"Defend every decision and refuse to make changes.",B:"Take the feedback constructively, understand the mistakes and improve your work.",C:"Feel insulted and stop asking for feedback.",D:"Ignore the feedback and submit the same work again."}, correctAnswer:"B"},
  {id:"Q40", section:SECTIONS[7], text:"Your team is close to a deadline, and suddenly a technology you planned to use stops working. What would you do?", options:{A:"Wait for the manager to find a solution.",B:"Immediately abandon the project.",C:"Explore alternatives, discuss possible solutions with the team and adapt the plan.",D:"Continue using the technology even though it is not working."}, correctAnswer:"C"}
];

// 40 shortlisted candidates from Students_Marked_Yes.xlsx
const SHORTLISTED_CANDIDATES = [
  ["SYN-001", "Chaitanya Bharat Khandagale", "chaitanyakhandagale15@gmail.com", "9579952699"],
  ["SYN-002", "Aradhy Pravin Jadhav", "aradhy281@gmail.com", "9503127403"],
  ["SYN-003", "Tasalima Gulab Jamadar", "tasalimaj2504@gmail.com", "9284514898"],
  ["SYN-004", "Patil Shravani Sachin", "patilshravani602@gmail.com", "9322546489"],
  ["SYN-005", "Darshan Nitin Patil", "darshannpatil20@gmail.com", "9373820920"],
  ["SYN-006", "Samay Masram", "samaymasram1404@gmail.com", "9322654069"],
  ["SYN-007", "Anuja Vijay Herwade", "anujaherwade31@gmail.com", "9561847191"],
  ["SYN-008", "Anurag Charudatta Kale", "anuragkale264@gmail.com", "8208509317"],
  ["SYN-009", "Harshada Jivandhar Keste", "kesteharshada87@gmail.com", "8888255108"],
  ["SYN-010", "Tejshree Ramesh Karande", "tejshreekarande23@gmail.com", "9730916264"],
  ["SYN-011", "Aparna Umesh Bhore", "aparnabhore14@gmail.com", "7756902730"],
  ["SYN-012", "Rushikesh Shivanand Anantpure", "anantpurerushikesh@gmail.com", "7822973489"],
  ["SYN-013", "Purva Chavare", "purvachavare5@gmail.com", "9527259972"],
  ["SYN-014", "Tejas Nandkumar Babar", "tejasbabar335@gmail.com", "9322641187"],
  ["SYN-015", "Suyash Arun Jadhav", "suyashjadhav422@gmail.com", "9699009641"],
  ["SYN-016", "Prasad Prakash Kumbhar", "prasadkumbhar985@gmail.com", "8792334393"],
  ["SYN-017", "Ayush Tanaji Adekar", "ayushadekar04@gmail.com", "7798793204"],
  ["SYN-018", "Rushikesh Ramesh Kharage", "rushikeshkharage04@gmail.com", "8799911368"],
  ["SYN-019", "pratik kumar patil", "pratikpatil12324@gmail.com", "9022073279"],
  ["SYN-020", "Prathmesh Mahadev Chopade", "prathmeshchopade96@gmail.com", "9130949522"],
  ["SYN-021", "Mrudula Rajendra Waghmode", "mrudulawaghmode11@gmail.com", "8055793517"],
  ["SYN-022", "Sanjivanee Santosh Todakar", "sanjivanee244@gmail.com", "8208101532"],
  ["SYN-023", "Pranoti Pravin Sankpal", "pranotisankpal76@gmail.com", "9322661904"],
  ["SYN-024", "Shreyash Suresh Chavare", "shreyashchavare14@gmail.com", "7532889696"],
  ["SYN-025", "Vaishnav Bhairu Tevaratti", "vaishnavtevaratti@gmail.com", "9370984500"],
  ["SYN-026", "Rutuja Rahul Dhavale", "dhavalerutuja58@gmail.com", "9665909640"],
  ["SYN-027", "Rutuja Suhas Puranik", "rutujapuranik7@gmail.com", "9404617583"],
  ["SYN-028", "Sneha Ravasaheb Patil", "snehapatil5581@gmail.com", "8530203453"],
  ["SYN-029", "Apurva Rajiv Shinde", "shindeapurva84@gmail.com", "8177883514"],
  ["SYN-030", "Swapnil Dilip Pol", "spol33161@gmail.com", "8552049341"],
  ["SYN-031", "Shweta Balu Gudase", "shwetagudse@gmail.com", "9503352510"],
  ["SYN-032", "Yogesh Shashikant Awati", "yogeshawati03@gmail.com", "8857918255"],
  ["SYN-033", "Arti Vaibhav Shintre", "aartishintre100@gmail.com", "8483843618"],
  ["SYN-034", "Swaroopa shailesh payashetti", "payashettyswaroopa@gmail.com", "9823683123"],
  ["SYN-035", "Amruta Shashikant Powar", "amrutapowar2103@gmail.com", "7588456484"],
  ["SYN-036", "Payal Gajanan Shahapure", "shahapurepayal@gmail.com", "7820866009"],
  ["SYN-037", "Sayama Javed Pendhari", "pendharisayama2612@gmail.com", "9373805793"],
  ["SYN-038", "Samiksha Sagar Danole", "samidanole@gmail.com", "8767104602"],
  ["SYN-039", "siddhant prashant latkar", "siddhalatkar@gmail.com", "9921860179"],
  ["SYN-040", "Arya Bharat Patil", "aryapatil2075@gmail.com", "9860553750"]
];

/* ==================== HTTP ENTRYPOINTS ==================== */

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (params.action) {
      return jsonResponse_(routeAction_(params.action, params));
    }
    try {
      return HtmlService.createHtmlOutputFromFile("Index")
        .setTitle("Synexa Solutions | Recruitment Assessment")
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    } catch (_) {
      return jsonResponse_(handleHealth_());
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const body = JSON.parse(raw);
    const action = body.action || "";
    return jsonResponse_(routeAction_(action, body));
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function routeAction_(action, payload) {
  switch (action) {
    case "health":
      return handleHealth_();
    case "getPublicConfig":
      return handleGetPublicConfig_();
    case "verifyCandidate":
      return handleVerifyCandidate_(payload);
    case "startAssessment":
      return handleStartAssessment_(payload);
    case "submitAssessment":
      return handleSubmitApi_(payload);
    case "adminLogin":
      assertAdmin_(payload);
      return { ok: true };
    case "getAdminDashboard":
      return handleGetAdminDashboard_(payload);
    case "addCandidates":
      return handleAddCandidates_(payload);
    case "resetCandidate":
      return handleResetCandidate_(payload);
    case "sendInviteEmails":
      return handleSendInviteEmails_(payload);
    case "updateSettings":
      return handleUpdateSettings_(payload);
    default:
      return { ok: false, error: "Unknown action: " + action };
  }
}

/* ==================== SHEET SETUP & QUESTIONS ==================== */

function getQuestions() {
  return {
    durationMinutes: getConfig_().durationMinutes,
    totalMarks: QUESTION_BANK.length * MARKS_CORRECT,
    questions: QUESTION_BANK.map(q => ({
      id: q.id,
      section: q.section,
      text: q.text,
      options: q.options,
      marks: MARKS_CORRECT
    }))
  };
}

function getResponseHeaders_() {
  return [
    "Timestamp",
    "Candidate Name",
    "Email",
    "Phone",
    "Score",
    "Total Marks",
    "Percentage",
    "Result",
    "Correct",
    "Wrong",
    "Unanswered",
    "Section A (/25)",
    "Section B (/15)",
    "Section C (/12.5)",
    "Section D (/10)",
    "Section E (/10)",
    "Section F (/10)",
    "Section G (/5)",
    "Section H (/12.5)",
    "Answers (JSON)"
  ];
}

function getSpreadsheet_(createIfDenied) {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty("SPREADSHEET_ID");
  if (savedId) {
    return SpreadsheetApp.openById(savedId);
  }

  try {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (err) {
    if (!createIfDenied) {
      throw new Error(
        "Cannot access spreadsheet " + SPREADSHEET_ID +
        ". Share it as Editor with this Google account, OR run setupSheet() once to auto-create a new sheet."
      );
    }
    const created = SpreadsheetApp.create("Synexa Solutions Assessment DB");
    props.setProperty("SPREADSHEET_ID", created.getId());
    Logger.log("Created new spreadsheet in current account: " + created.getUrl());
    return created;
  }
}

function setupSheet() {
  const ss = getSpreadsheet_(true);

  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    const headers = getResponseHeaders_();
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#e2e8f0");
    sheet.setFrozenRows(1);
  }

  let candSheet = ss.getSheetByName(CANDIDATES_SHEET_NAME);
  if (!candSheet) {
    candSheet = ss.insertSheet(CANDIDATES_SHEET_NAME);
    candSheet.appendRow(["CandidateID", "Name", "Email", "Phone"]);
    candSheet.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#e2e8f0");
    candSheet.setFrozenRows(1);
    candSheet.getRange(2, 1, SHORTLISTED_CANDIDATES.length, 4).setValues(SHORTLISTED_CANDIDATES);
  }

  let procSheet = ss.getSheetByName(PROCTOR_SHEET_NAME);
  if (!procSheet) {
    procSheet = ss.insertSheet(PROCTOR_SHEET_NAME);
    procSheet.appendRow(["Timestamp", "Email", "Candidate Name", "TabSwitches", "FullscreenExits", "AutoSubmitted", "ViolationLogJSON"]);
    procSheet.getRange(1, 1, 1, 7).setFontWeight("bold").setBackground("#e2e8f0");
    procSheet.setFrozenRows(1);
  }

  Logger.log("Setup complete! Spreadsheet URL: " + ss.getUrl());
  return "Ready! Spreadsheet URL: " + ss.getUrl();
}

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  return {
    examTitle: props.getProperty("EXAM_TITLE") || "Synexa Solutions | Technical, Logical Aptitude & Workplace Mindset Assessment",
    organizationName: props.getProperty("ORG_NAME") || "Synexa Solutions",
    durationMinutes: Number(props.getProperty("DURATION_MINUTES")) || TEST_DURATION_MINUTES,
    passMarks: Number(props.getProperty("PASS_MARKS")) || PASS_MARKS,
    marksCorrect: MARKS_CORRECT,
    marksWrong: MARKS_WRONG,
    maxTabSwitches: Number(props.getProperty("MAX_TAB_SWITCHES")) || 3,
    autoSubmitOnMaxViolations: (props.getProperty("AUTO_SUBMIT_VIOLATIONS") || "TRUE") === "TRUE",
    requireFullscreen: (props.getProperty("REQUIRE_FULLSCREEN") || "TRUE") === "TRUE",
    shuffleQuestions: (props.getProperty("SHUFFLE_QUESTIONS") || "FALSE") === "TRUE",
    shuffleOptions: (props.getProperty("SHUFFLE_OPTIONS") || "FALSE") === "TRUE",
    enforceShortlist: (props.getProperty("ENFORCE_SHORTLIST") || "TRUE") === "TRUE",
    sendConfirmationEmail: (props.getProperty("SEND_CONFIRM_EMAIL") || "TRUE") === "TRUE",
    showScoreToCandidate: (props.getProperty("SHOW_SCORE_TO_CANDIDATE") || "FALSE") === "TRUE",
    instructions: props.getProperty("INSTRUCTIONS") ||
      "40 MCQs across Sections A–H (Total 100 marks, 60 minutes). Marking: +2.5 correct, -0.5 wrong, 0 unanswered. Passing score: 70 marks."
  };
}

function getShortlist_() {
  const ss = getSpreadsheet_(false);
  const sheet = ss.getSheetByName(CANDIDATES_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) {
    return SHORTLISTED_CANDIDATES.map(r => ({
      candidateId: r[0], name: r[1], email: r[2], phone: r[3]
    }));
  }
  const rows = sheet.getDataRange().getValues();
  const list = [];
  for (let i = 1; i < rows.length; i++) {
    const email = String(rows[i][2] || "").trim().toLowerCase();
    if (!email) continue;
    list.push({
      candidateId: String(rows[i][0] || "").trim(),
      name: String(rows[i][1] || "").trim(),
      email: email,
      phone: String(rows[i][3] || "").trim()
    });
  }
  return list;
}

function hasAlreadySubmitted_(email) {
  const ss = getSpreadsheet_(false);
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return null;
  const rows = sheet.getDataRange().getValues();
  const norm = String(email || "").trim().toLowerCase();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][2] || "").trim().toLowerCase() === norm) {
      return {
        timestamp: rows[i][0] ? new Date(rows[i][0]).toISOString() : "",
        name: String(rows[i][1] || ""),
        email: norm,
        score: Number(rows[i][4]) || 0,
        total: Number(rows[i][5]) || 100,
        percentage: rows[i][6],
        result: String(rows[i][7] || "")
      };
    }
  }
  return null;
}

/* ==================== CANDIDATE HANDLERS ==================== */

function handleHealth_() {
  const cfg = getConfig_();
  const ss = getSpreadsheet_(false);
  return {
    ok: true,
    status: "connected",
    examTitle: cfg.examTitle,
    spreadsheetId: ss.getId(),
    questionCount: QUESTION_BANK.length,
    timestamp: new Date().toISOString()
  };
}

function handleGetPublicConfig_() {
  const cfg = getConfig_();
  return {
    ok: true,
    config: cfg,
    questionCount: QUESTION_BANK.length,
    totalMarks: QUESTION_BANK.length * MARKS_CORRECT
  };
}

function handleVerifyCandidate_(payload) {
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const phone = String(payload.phone || "").trim();

  if (!email) {
    return { ok: false, error: "Please enter your registered email address." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Please provide a valid email address." };
  }

  const existing = hasAlreadySubmitted_(email);
  if (existing) {
    return {
      ok: false,
      alreadySubmitted: true,
      error: "You have already submitted this assessment.",
      submission: existing
    };
  }

  const cfg = getConfig_();
  const shortlist = getShortlist_();
  const match = shortlist.find(c => c.email.toLowerCase() === email);

  if (cfg.enforceShortlist && !match) {
    return {
      ok: false,
      error: "Email not found in the shortlisted candidates list. Please use your registered email."
    };
  }

  const resolvedName = (match && match.name) || name;
  const resolvedPhone = phone || (match && match.phone) || "";
  if (!resolvedName || !resolvedPhone) {
    return { ok: false, error: "Please enter your Full Name, Registered Email, and Phone Number." };
  }

  if (match && match.phone && phone) {
    const cleanInput = phone.replace(/\D/g, "").slice(-10);
    const cleanMatch = match.phone.replace(/\D/g, "").slice(-10);
    if (cleanInput && cleanMatch && cleanInput !== cleanMatch) {
      return { ok: false, error: "Phone number does not match our shortlisted record for this email." };
    }
  }

  const props = PropertiesService.getScriptProperties();
  const startKey = "START_" + email;
  const existingStart = props.getProperty(startKey);
  let remainingSeconds = cfg.durationMinutes * 60;
  if (existingStart) {
    const elapsed = Math.floor((Date.now() - new Date(existingStart).getTime()) / 1000);
    remainingSeconds = Math.max(0, remainingSeconds - elapsed);
  }

  return {
    ok: true,
    candidate: {
      candidateId: (match && match.candidateId) || "",
      name: resolvedName,
      email: email,
      phone: resolvedPhone,
      status: existingStart ? "Started" : "Invited",
      remainingSeconds: remainingSeconds
    },
    config: cfg,
    questionCount: QUESTION_BANK.length,
    totalMarks: QUESTION_BANK.length * MARKS_CORRECT
  };
}

function handleStartAssessment_(payload) {
  const ver = handleVerifyCandidate_(payload);
  if (!ver.ok) return ver;

  const cfg = getConfig_();
  const props = PropertiesService.getScriptProperties();
  const startKey = "START_" + ver.candidate.email;
  let startTime = props.getProperty(startKey);
  if (!startTime) {
    startTime = new Date().toISOString();
    props.setProperty(startKey, startTime);
  }

  const elapsed = Math.floor((Date.now() - new Date(startTime).getTime()) / 1000);
  const remainingSeconds = Math.max(0, cfg.durationMinutes * 60 - elapsed);

  const qData = getQuestions();
  let questions = qData.questions;
  if (cfg.shuffleQuestions) {
    questions = shuffleArray_(questions);
  }

  return {
    ok: true,
    startTime: startTime,
    remainingSeconds: remainingSeconds,
    config: cfg,
    questions: questions
  };
}

function handleSubmitApi_(payload) {
  const email = String(payload.email || "").trim().toLowerCase();
  if (hasAlreadySubmitted_(email)) {
    return {
      ok: false,
      alreadySubmitted: true,
      error: "You have already submitted this assessment."
    };
  }

  const res = submitAssessment(payload);
  const cfg = getConfig_();

  try {
    const ss = getSpreadsheet_(false);
    let procSheet = ss.getSheetByName(PROCTOR_SHEET_NAME);
    if (!procSheet) {
      procSheet = ss.insertSheet(PROCTOR_SHEET_NAME);
      procSheet.appendRow(["Timestamp", "Email", "Candidate Name", "TabSwitches", "FullscreenExits", "AutoSubmitted", "ViolationLogJSON"]);
      procSheet.setFrozenRows(1);
    }
    procSheet.appendRow([
      new Date(),
      email,
      String(payload.name || "").trim(),
      Number(payload.tabSwitches) || 0,
      Number(payload.fullscreenExits) || 0,
      Boolean(payload.autoSubmitted) ? "TRUE" : "FALSE",
      JSON.stringify(payload.violationLog || [])
    ]);
  } catch (_) {}

  let emailSent = false;
  if (cfg.sendConfirmationEmail) {
    try {
      sendSubmissionEmail_({
        name: String(payload.name || "").trim(),
        email: email,
        examTitle: cfg.examTitle,
        organizationName: cfg.organizationName,
        score: res.score,
        total: res.total,
        percentage: res.percentage,
        result: res.result,
        showScore: cfg.showScoreToCandidate
      });
      emailSent = true;
    } catch (_) {}
  }

  return {
    ok: true,
    submitTime: new Date().toISOString(),
    emailSent: emailSent,
    showScore: cfg.showScoreToCandidate,
    score: res.score,
    total: res.total,
    percentage: res.percentage,
    result: res.result,
    correctCount: res.correctCount,
    wrongCount: res.wrongCount,
    unansweredCount: res.unansweredCount,
    sectionScores: res.sectionScores
  };
}

function submitAssessment(payload) {
  if (!payload || !payload.name || !payload.email || !payload.phone || !payload.answers) {
    throw new Error("Please provide your name, email, phone number and answers.");
  }

  const name = String(payload.name).trim().slice(0, 120);
  const email = String(payload.email).trim().toLowerCase().slice(0, 160);
  const phone = String(payload.phone).trim().slice(0, 30);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please provide a valid email address.");
  }

  const submittedAnswers = payload.answers;
  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const sectionScores = {};
  SECTIONS.forEach(s => {
    sectionScores[s] = 0;
  });

  const answerSummary = {};
  QUESTION_BANK.forEach(q => {
    const raw = String(submittedAnswers[q.id] || "").trim().toUpperCase();
    const chosen = ["A", "B", "C", "D"].includes(raw) ? raw : "";

    let delta = 0;
    let status = "unanswered";
    if (!chosen) {
      unansweredCount++;
    } else if (chosen === q.correctAnswer) {
      delta = MARKS_CORRECT;
      correctCount++;
      status = "correct";
    } else {
      delta = MARKS_WRONG;
      wrongCount++;
      status = "wrong";
    }

    score += delta;
    sectionScores[q.section] = Math.round((sectionScores[q.section] + delta) * 100) / 100;

    answerSummary[q.id] = {
      selected: chosen,
      correct: q.correctAnswer,
      status: status,
      marks: delta
    };
  });

  score = Math.round(score * 100) / 100;
  const total = QUESTION_BANK.length * MARKS_CORRECT; // 100
  const percentage = Math.round((score / total) * 1000) / 10;
  const passMarks = getConfig_().passMarks;
  const passed = score >= passMarks;
  const result = passed ? "PASS" : "NOT PASSED";

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getSpreadsheet_(false);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }
    if (sheet.getLastRow() === 0) {
      const headers = getResponseHeaders_();
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#e2e8f0");
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      new Date(),
      name,
      email,
      phone,
      score,
      total,
      percentage + "%",
      result,
      correctCount,
      wrongCount,
      unansweredCount,
      sectionScores[SECTIONS[0]],
      sectionScores[SECTIONS[1]],
      sectionScores[SECTIONS[2]],
      sectionScores[SECTIONS[3]],
      sectionScores[SECTIONS[4]],
      sectionScores[SECTIONS[5]],
      sectionScores[SECTIONS[6]],
      sectionScores[SECTIONS[7]],
      JSON.stringify(answerSummary)
    ]);
  } finally {
    lock.releaseLock();
  }

  return {
    success: true,
    score: score,
    total: total,
    percentage: percentage,
    result: result,
    correctCount: correctCount,
    wrongCount: wrongCount,
    unansweredCount: unansweredCount,
    sectionScores: sectionScores
  };
}

function sendSubmissionEmail_(info) {
  const subject = `[${info.organizationName}] Assessment Submission Confirmed`;
  const scoreHtml = info.showScore
    ? `<div style="margin:14px 0;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
         <p style="margin:0 0 6px;"><strong>Score:</strong> ${info.score} / ${info.total} (${info.percentage}%)</p>
         <p style="margin:0;"><strong>Result:</strong> ${escapeHtml_(info.result)}</p>
       </div>`
    : "<p>Our hiring team will review all submissions and contact you regarding next steps.</p>";

  MailApp.sendEmail({
    to: info.email,
    subject: subject,
    htmlBody: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;line-height:1.5;">
        <h2 style="color:#2563eb;">${escapeHtml_(info.examTitle)}</h2>
        <p>Hi ${escapeHtml_(info.name)},</p>
        <p>Your assessment responses have been securely recorded.</p>
        ${scoreHtml}
      </div>
    `
  });
}

/* ==================== ADMIN HANDLERS ==================== */

function assertAdmin_(payload) {
  const props = PropertiesService.getScriptProperties();
  const expected = props.getProperty("ADMIN_PASSCODE") || DEFAULT_ADMIN_PASSCODE;
  const provided = String((payload && payload.passcode) || "").trim();
  if (!provided || provided !== expected) {
    throw new Error("Invalid admin passcode.");
  }
}

function handleGetAdminDashboard_(payload) {
  assertAdmin_(payload);
  const ss = getSpreadsheet_(false);
  const shortlist = getShortlist_();
  const cfg = getConfig_();

  const respSheet = ss.getSheetByName(SHEET_NAME);
  const respRows = respSheet && respSheet.getLastRow() > 1 ? respSheet.getDataRange().getValues() : [];
  const respByEmail = {};
  for (let i = 1; i < respRows.length; i++) {
    const r = respRows[i];
    const em = String(r[2] || "").trim().toLowerCase();
    if (!em) continue;
    const secScores = {};
    SECTIONS.forEach((s, idx) => {
      secScores[s] = Number(r[11 + idx]) || 0;
    });
    respByEmail[em] = {
      timestamp: r[0] ? new Date(r[0]).toISOString() : "",
      name: String(r[1] || ""),
      email: em,
      phone: String(r[3] || ""),
      score: Number(r[4]) || 0,
      total: Number(r[5]) || 100,
      percentage: parseFloat(String(r[6] || "0").replace("%", "")) || 0,
      result: String(r[7] || ""),
      correctCount: Number(r[8]) || 0,
      wrongCount: Number(r[9]) || 0,
      unansweredCount: Number(r[10]) || 0,
      sectionScores: secScores,
      answers: safeJsonParse_(r[19], {})
    };
  }

  const procSheet = ss.getSheetByName(PROCTOR_SHEET_NAME);
  const procRows = procSheet && procSheet.getLastRow() > 1 ? procSheet.getDataRange().getValues() : [];
  const procByEmail = {};
  for (let i = 1; i < procRows.length; i++) {
    const r = procRows[i];
    const em = String(r[1] || "").trim().toLowerCase();
    if (!em) continue;
    procByEmail[em] = {
      tabSwitches: Number(r[3]) || 0,
      fullscreenExits: Number(r[4]) || 0,
      autoSubmitted: String(r[5] || "").toUpperCase() === "TRUE",
      violationLog: safeJsonParse_(r[6], [])
    };
  }

  const props = PropertiesService.getScriptProperties();
  const seenEmails = {};
  const candidates = [];

  shortlist.forEach(c => {
    const em = c.email.toLowerCase();
    seenEmails[em] = true;
    const resp = respByEmail[em];
    const proc = procByEmail[em] || { tabSwitches: 0, fullscreenExits: 0, autoSubmitted: false, violationLog: [] };
    const started = Boolean(props.getProperty("START_" + em));

    candidates.push({
      candidateId: c.candidateId,
      name: resp ? resp.name : c.name,
      email: em,
      phone: resp ? resp.phone : c.phone,
      status: resp ? "Submitted" : started ? "Started" : "Invited",
      submitTime: resp ? resp.timestamp : "",
      score: resp ? resp.score : null,
      totalMarks: resp ? resp.total : 100,
      percentage: resp ? resp.percentage : null,
      result: resp ? resp.result : "",
      passed: resp ? resp.result === "PASS" : false,
      correctCount: resp ? resp.correctCount : null,
      wrongCount: resp ? resp.wrongCount : null,
      unansweredCount: resp ? resp.unansweredCount : null,
      sectionScores: resp ? resp.sectionScores : null,
      tabSwitches: proc.tabSwitches,
      fullscreenExits: proc.fullscreenExits,
      autoSubmitted: proc.autoSubmitted,
      answers: resp ? resp.answers : null,
      violationLog: proc.violationLog
    });
  });

  Object.keys(respByEmail).forEach(em => {
    if (seenEmails[em]) return;
    const resp = respByEmail[em];
    const proc = procByEmail[em] || { tabSwitches: 0, fullscreenExits: 0, autoSubmitted: false, violationLog: [] };
    candidates.push({
      candidateId: "EXT",
      name: resp.name,
      email: em,
      phone: resp.phone,
      status: "Submitted",
      submitTime: resp.timestamp,
      score: resp.score,
      totalMarks: resp.total,
      percentage: resp.percentage,
      result: resp.result,
      passed: resp.result === "PASS",
      correctCount: resp.correctCount,
      wrongCount: resp.wrongCount,
      unansweredCount: resp.unansweredCount,
      sectionScores: resp.sectionScores,
      tabSwitches: proc.tabSwitches,
      fullscreenExits: proc.fullscreenExits,
      autoSubmitted: proc.autoSubmitted,
      answers: resp.answers,
      violationLog: proc.violationLog
    });
  });

  return {
    ok: true,
    config: cfg,
    sections: SECTIONS,
    candidates: candidates,
    questions: QUESTION_BANK,
    spreadsheetUrl: ss.getUrl()
  };
}

function handleAddCandidates_(payload) {
  assertAdmin_(payload);
  const list = Array.isArray(payload.candidates) ? payload.candidates : [];
  if (list.length === 0) return { ok: false, error: "No candidates provided." };

  const ss = getSpreadsheet_(false);
  let sheet = ss.getSheetByName(CANDIDATES_SHEET_NAME);
  if (!sheet) {
    setupSheet();
    sheet = ss.getSheetByName(CANDIDATES_SHEET_NAME);
  }

  const existing = sheet.getDataRange().getValues();
  const seen = {};
  for (let i = 1; i < existing.length; i++) {
    seen[String(existing[i][2] || "").trim().toLowerCase()] = true;
  }

  let added = 0;
  let skipped = 0;
  list.forEach(c => {
    const cid = String(c.candidateId || "").trim() || ("SYN-" + (existing.length + added));
    const name = String(c.name || "").trim();
    const email = String(c.email || "").trim().toLowerCase();
    const phone = String(c.phone || "").trim();
    if (!name || !email || seen[email]) {
      skipped++;
      return;
    }
    sheet.appendRow([cid, name, email, phone]);
    seen[email] = true;
    added++;
  });

  return { ok: true, added: added, skipped: skipped };
}

function handleResetCandidate_(payload) {
  assertAdmin_(payload);
  const email = String(payload.email || "").trim().toLowerCase();
  if (!email) {
    return { ok: false, error: "Candidate email is required to reset attempt." };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getSpreadsheet_(false);

    // 1. Remove any submitted rows in Responses matching this email (bottom-up)
    const respSheet = ss.getSheetByName(SHEET_NAME);
    let removedResponses = 0;
    if (respSheet && respSheet.getLastRow() > 1) {
      const rows = respSheet.getDataRange().getValues();
      for (let i = rows.length - 1; i >= 1; i--) {
        if (String(rows[i][2] || "").trim().toLowerCase() === email) {
          respSheet.deleteRow(i + 1);
          removedResponses++;
        }
      }
    }

    // 2. Remove any prior proctoring logs for this email (bottom-up)
    const procSheet = ss.getSheetByName(PROCTOR_SHEET_NAME);
    if (procSheet && procSheet.getLastRow() > 1) {
      const pRows = procSheet.getDataRange().getValues();
      for (let i = pRows.length - 1; i >= 1; i--) {
        if (String(pRows[i][1] || "").trim().toLowerCase() === email) {
          procSheet.deleteRow(i + 1);
        }
      }
    }

    // 3. Clear start timer property so candidate gets fresh duration
    PropertiesService.getScriptProperties().deleteProperty("START_" + email);

    return { ok: true, email: email, removedResponses: removedResponses };
  } finally {
    lock.releaseLock();
  }
}

function handleSendInviteEmails_(payload) {
  assertAdmin_(payload);
  const portalUrl = String(payload.portalUrl || "").trim();
  if (!portalUrl) return { ok: false, error: "Please provide the Assessment Portal URL." };

  const cfg = getConfig_();
  const shortlist = getShortlist_();
  let sent = 0;
  const errors = [];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  shortlist.forEach(c => {
    if (hasAlreadySubmitted_(c.email)) return;
    if (!emailRegex.test(c.email)) {
      errors.push(`${c.candidateId}: invalid email (${c.email})`);
      return;
    }
    try {
      MailApp.sendEmail({
        to: c.email,
        subject: `[${cfg.organizationName}] Recruitment Assessment Invitation`,
        htmlBody: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;line-height:1.5;">
            <h2 style="color:#2563eb;">${escapeHtml_(cfg.examTitle)}</h2>
            <p>Hi ${escapeHtml_(c.name)},</p>
            <p>You have been shortlisted for the <strong>${escapeHtml_(cfg.examTitle)}</strong>.</p>
            <div style="margin:16px 0;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
              <p style="margin:0 0 6px;"><strong>Assessment Link:</strong> <a href="${escapeHtml_(portalUrl)}">${escapeHtml_(portalUrl)}</a></p>
              <p style="margin:0 0 6px;"><strong>Registered Email:</strong> ${escapeHtml_(c.email)}</p>
              <p style="margin:0;"><strong>Registered Phone:</strong> ${escapeHtml_(c.phone)}</p>
            </div>
            <p>Duration: ${cfg.durationMinutes} minutes (40 MCQs, 100 marks; +2.5 correct, -0.5 incorrect, 0 unanswered). Please use a desktop/laptop browser and do not switch tabs.</p>
          </div>
        `
      });
      sent++;
      Utilities.sleep(150);
    } catch (err) {
      errors.push(`${c.email}: ${err.message || String(err)}`);
    }
  });

  return { ok: true, sent: sent, failedCount: errors.length, errors: errors };
}

function handleUpdateSettings_(payload) {
  assertAdmin_(payload);
  const s = payload.settings || {};
  const props = PropertiesService.getScriptProperties();

  if (s.examTitle !== undefined) props.setProperty("EXAM_TITLE", String(s.examTitle));
  if (s.organizationName !== undefined) props.setProperty("ORG_NAME", String(s.organizationName));
  if (s.durationMinutes !== undefined) props.setProperty("DURATION_MINUTES", String(s.durationMinutes));
  if (s.passMarks !== undefined) props.setProperty("PASS_MARKS", String(s.passMarks));
  if (s.maxTabSwitches !== undefined) props.setProperty("MAX_TAB_SWITCHES", String(s.maxTabSwitches));
  if (s.autoSubmitOnMaxViolations !== undefined) props.setProperty("AUTO_SUBMIT_VIOLATIONS", s.autoSubmitOnMaxViolations ? "TRUE" : "FALSE");
  if (s.requireFullscreen !== undefined) props.setProperty("REQUIRE_FULLSCREEN", s.requireFullscreen ? "TRUE" : "FALSE");
  if (s.shuffleQuestions !== undefined) props.setProperty("SHUFFLE_QUESTIONS", s.shuffleQuestions ? "TRUE" : "FALSE");
  if (s.shuffleOptions !== undefined) props.setProperty("SHUFFLE_OPTIONS", s.shuffleOptions ? "TRUE" : "FALSE");
  if (s.enforceShortlist !== undefined) props.setProperty("ENFORCE_SHORTLIST", s.enforceShortlist ? "TRUE" : "FALSE");
  if (s.sendConfirmationEmail !== undefined) props.setProperty("SEND_CONFIRM_EMAIL", s.sendConfirmationEmail ? "TRUE" : "FALSE");
  if (s.showScoreToCandidate !== undefined) props.setProperty("SHOW_SCORE_TO_CANDIDATE", s.showScoreToCandidate ? "TRUE" : "FALSE");
  if (s.instructions !== undefined) props.setProperty("INSTRUCTIONS", String(s.instructions));
  if (payload.newAdminPasscode && String(payload.newAdminPasscode).trim()) {
    props.setProperty("ADMIN_PASSCODE", String(payload.newAdminPasscode).trim());
  }

  return { ok: true };
}

/* ==================== HELPERS ==================== */

function shuffleArray_(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function safeJsonParse_(val, fallback) {
  try {
    return val ? JSON.parse(String(val)) : fallback;
  } catch (_) {
    return fallback;
  }
}

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
