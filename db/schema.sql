-- Synexa Solutions Recruitment Assessment — PostgreSQL Schema & Seed
-- Run this once in Neon or Supabase SQL Editor (also auto-initialized by api/portal.js).

CREATE TABLE IF NOT EXISTS shortlisted_candidates (
  candidate_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shortlisted_email ON shortlisted_candidates (LOWER(email));

CREATE TABLE IF NOT EXISTS exam_attempts (
  email TEXT PRIMARY KEY,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS responses (
  id SERIAL PRIMARY KEY,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  score NUMERIC(6, 2) NOT NULL,
  total_marks NUMERIC(6, 2) NOT NULL DEFAULT 100,
  percentage NUMERIC(5, 1) NOT NULL,
  result TEXT NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0,
  wrong_count INTEGER NOT NULL DEFAULT 0,
  unanswered_count INTEGER NOT NULL DEFAULT 0,
  section_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_responses_email ON responses (LOWER(email));

CREATE TABLE IF NOT EXISTS proctoring_logs (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email TEXT NOT NULL,
  candidate_name TEXT NOT NULL,
  tab_switches INTEGER NOT NULL DEFAULT 0,
  fullscreen_exits INTEGER NOT NULL DEFAULT 0,
  auto_submitted BOOLEAN NOT NULL DEFAULT FALSE,
  violation_log_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_proctoring_email ON proctoring_logs (LOWER(email));

CREATE TABLE IF NOT EXISTS portal_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT INTO portal_settings (key, value) VALUES
  ('EXAM_TITLE', 'Synexa Solutions | Technical, Logical Aptitude & Workplace Mindset Assessment'),
  ('ORG_NAME', 'Synexa Solutions'),
  ('DURATION_MINUTES', '60'),
  ('PASS_MARKS', '70'),
  ('MAX_TAB_SWITCHES', '3'),
  ('AUTO_SUBMIT_VIOLATIONS', 'TRUE'),
  ('REQUIRE_FULLSCREEN', 'TRUE'),
  ('SHUFFLE_QUESTIONS', 'FALSE'),
  ('SHUFFLE_OPTIONS', 'FALSE'),
  ('ENFORCE_SHORTLIST', 'TRUE'),
  ('SEND_CONFIRM_EMAIL', 'TRUE'),
  ('SHOW_SCORE_TO_CANDIDATE', 'FALSE'),
  ('ADMIN_PASSCODE', 'synexa-admin-2026'),
  ('INSTRUCTIONS', '40 MCQs across Sections A–H (Total 100 marks, 60 minutes). Marking: +2.5 correct, -0.5 wrong, 0 unanswered. Passing score: 70 marks.')
ON CONFLICT (key) DO NOTHING;

INSERT INTO shortlisted_candidates (candidate_id, name, email, phone) VALUES
  ('SYN-001', 'Chaitanya Bharat Khandagale', 'chaitanyakhandagale15@gmail.com', '9579952699'),
  ('SYN-002', 'Aradhy Pravin Jadhav', 'aradhy281@gmail.com', '9503127403'),
  ('SYN-003', 'Tasalima Gulab Jamadar', 'tasalimaj2504@gmail.com', '9284514898'),
  ('SYN-004', 'Patil Shravani Sachin', 'patilshravani602@gmail.com', '9322546489'),
  ('SYN-005', 'Darshan Nitin Patil', 'darshannpatil20@gmail.com', '9373820920'),
  ('SYN-006', 'Samay Masram', 'samaymasram1404@gmail.com', '9322654069'),
  ('SYN-007', 'Anuja Vijay Herwade', 'anujaherwade31@gmail.com', '9561847191'),
  ('SYN-008', 'Anurag Charudatta Kale', 'anuragkale264@gmail.com', '8208509317'),
  ('SYN-009', 'Harshada Jivandhar Keste', 'kesteharshada87@gmail.com', '8888255108'),
  ('SYN-010', 'Tejshree Ramesh Karande', 'tejshreekarande23@gmail.com', '9730916264'),
  ('SYN-011', 'Aparna Umesh Bhore', 'aparnabhore14@gmail.com', '7756902730'),
  ('SYN-012', 'Rushikesh Shivanand Anantpure', 'anantpurerushikesh@gmail.com', '7822973489'),
  ('SYN-013', 'Purva Chavare', 'purvachavare5@gmail.com', '9527259972'),
  ('SYN-014', 'Tejas Nandkumar Babar', 'tejasbabar335@gmail.com', '9322641187'),
  ('SYN-015', 'Suyash Arun Jadhav', 'suyashjadhav422@gmail.com', '9699009641'),
  ('SYN-016', 'Prasad Prakash Kumbhar', 'prasadkumbhar985@gmail.com', '8792334393'),
  ('SYN-017', 'Ayush Tanaji Adekar', 'ayushadekar04@gmail.com', '7798793204'),
  ('SYN-018', 'Rushikesh Ramesh Kharage', 'rushikeshkharage04@gmail.com', '8799911368'),
  ('SYN-019', 'pratik kumar patil', 'pratikpatil12324@gmail.com', '9022073279'),
  ('SYN-020', 'Prathmesh Mahadev Chopade', 'prathmeshchopade96@gmail.com', '9130949522'),
  ('SYN-021', 'Mrudula Rajendra Waghmode', 'mrudulawaghmode11@gmail.com', '8055793517'),
  ('SYN-022', 'Sanjivanee Santosh Todakar', 'sanjivanee244@gmail.com', '8208101532'),
  ('SYN-023', 'Pranoti Pravin Sankpal', 'pranotisankpal76@gmail.com', '9322661904'),
  ('SYN-024', 'Shreyash Suresh Chavare', 'shreyashchavare14@gmail.com', '7532889696'),
  ('SYN-025', 'Vaishnav Bhairu Tevaratti', 'vaishnavtevaratti@gmail.com', '9370984500'),
  ('SYN-026', 'Rutuja Rahul Dhavale', 'dhavalerutuja58@gmail.com', '9665909640'),
  ('SYN-027', 'Rutuja Suhas Puranik', 'rutujapuranik7@gmail.com', '9404617583'),
  ('SYN-028', 'Sneha Ravasaheb Patil', 'snehapatil5581@gmail.com', '8530203453'),
  ('SYN-029', 'Apurva Rajiv Shinde', 'shindeapurva84@gmail.com', '8177883514'),
  ('SYN-030', 'Swapnil Dilip Pol', 'spol33161@gmail.com', '8552049341'),
  ('SYN-031', 'Shweta Balu Gudase', 'shwetagudse@gmail.com', '9503352510'),
  ('SYN-032', 'Yogesh Shashikant Awati', 'yogeshawati03@gmail.com', '8857918255'),
  ('SYN-033', 'Arti Vaibhav Shintre', 'aartishintre100@gmail.com', '8483843618'),
  ('SYN-034', 'Swaroopa shailesh payashetti', 'payashettyswaroopa@gmail.com', '9823683123'),
  ('SYN-035', 'Amruta Shashikant Powar', 'amrutapowar2103@gmail.com', '7588456484'),
  ('SYN-036', 'Payal Gajanan Shahapure', 'shahapurepayal@gmail.com', '7820866009'),
  ('SYN-037', 'Sayama Javed Pendhari', 'pendharisayama2612@gmail.com', '9373805793'),
  ('SYN-038', 'Samiksha Sagar Danole', 'samidanole@gmail.com', '8767104602'),
  ('SYN-039', 'siddhant prashant latkar', 'siddhalatkar@gmail.com', '9921860179'),
  ('SYN-040', 'Arya Bharat Patil', 'aryapatil2075@gmail.com', '9860553750')
ON CONFLICT (candidate_id) DO NOTHING;
