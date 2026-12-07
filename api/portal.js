/**
 * Synexa Solutions Recruitment Assessment — Vercel Serverless API + PostgreSQL
 *
 * Environment Variables (set in Vercel -> Project Settings -> Environment Variables):
 * - DATABASE_URL (or POSTGRES_URL): PostgreSQL connection string (Neon / Supabase / etc.)
 * - ADMIN_PASSCODE (optional): overrides default admin passcode
 * - SMTP_HOST (optional, defaults to smtp.gmail.com)
 * - SMTP_PORT (optional, defaults to 465)
 * - SMTP_USER / SMTP_PASS (optional): Gmail App Password or SMTP credentials for emails
 */

const { Pool } = require('pg');
let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch (_) {
  nodemailer = null;
}

const TEST_DURATION_MINUTES = 60;
const PASS_MARKS = 70;
const MARKS_CORRECT = 2.5;
const MARKS_WRONG = -0.5;
const DEFAULT_ADMIN_PASSCODE = 'synexa-admin-2026';

const SECTIONS = [
  'Section A — Logical Reasoning and Mathematics',
  'Section B — Python and Programming Fundamentals',
  'Section C — APIs, JSON and Webhooks',
  'Section D — Database and Data Management',
  'Section E — n8n and Automation',
  'Section F — AI API and Document Processing',
  'Section G — Practical Security and System Thinking',
  'Section H — Mindset, Teamwork and Sportsmanship',
  'Section I — Advanced Aptitude & Logical Reasoning',
  'Section J — Advanced Python Programming',
];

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

  // SECTION I — ADVANCED APTITUDE & LOGICAL REASONING (Q41–Q50)
  { id: 'Q41', section: SECTIONS[8], text: 'Conditional Probability – Balls Without Replacement\n\nA box contains 3 red balls and 2 blue balls. One ball is randomly removed from the box and is not replaced. Without knowing the colour of the removed ball, what is the probability that the next ball drawn will be blue?', options: { A: '1/5', B: '1/4', C: '1/2', D: '2/5' }, correctAnswer: 'D' },
  { id: 'Q42', section: SECTIONS[8], text: 'Probability – Multiple Events\n\nTwo fair six-sided dice are rolled simultaneously. What is the probability that the sum of the numbers is greater than 8?', options: { A: '1/6', B: '5/18', C: '1/4', D: '1/3' }, correctAnswer: 'B' },
  { id: 'Q43', section: SECTIONS[8], text: 'Work & Time – Changing Work Rates\n\nA can complete a task in 12 days, while B can complete the same task in 18 days. They start working together. After 4 days, A leaves the project. How many additional days will B require to finish the remaining work?', options: { A: '6 days', B: '8 days', C: '10 days', D: '12 days' }, correctAnswer: 'B' },
  { id: 'Q44', section: SECTIONS[8], text: 'Ratio & Mixtures\n\nA container holds 40 litres of a milk-water mixture in the ratio 3:1. How many litres of water must be added to make the ratio of milk to water 3:2?', options: { A: '5 litres', B: '10 litres', C: '15 litres', D: '20 litres' }, correctAnswer: 'B' },
  { id: 'Q45', section: SECTIONS[8], text: 'Averages – Replacement Problem\n\nThe average age of 8 employees is 25 years. One employee aged 32 leaves, and a new employee joins. The average age of the group becomes 24 years. What is the age of the new employee?', options: { A: '20 years', B: '22 years', C: '24 years', D: '26 years' }, correctAnswer: 'C' },
  { id: 'Q46', section: SECTIONS[8], text: 'Permutations – Arrangement with Restrictions\n\nFive people are to be seated in a straight row. Two particular people insist on sitting next to each other. In how many different ways can all five people be arranged?', options: { A: '24', B: '36', C: '48', D: '60' }, correctAnswer: 'C' },
  { id: 'Q47', section: SECTIONS[8], text: 'Speed, Distance & Time\n\nA train crosses a stationary pole in 15 seconds while travelling at 72 km/hour. The same train crosses a platform in 25 seconds. What is the length of the platform?', options: { A: '150 metres', B: '175 metres', C: '200 metres', D: '250 metres' }, correctAnswer: 'C' },
  { id: 'Q48', section: SECTIONS[8], text: 'Number Series – Pattern Recognition\n\nFind the missing number in the following sequence:\n3, 8, 18, 38, 78, ?', options: { A: '148', B: '156', C: '158', D: '168' }, correctAnswer: 'C' },
  { id: 'Q49', section: SECTIONS[8], text: 'Logical Reasoning – Truth and Lies\n\nThree people, A, B, and C, make the following statements:\n- A says: "B is lying."\n- B says: "C is lying."\n- C says: "Both A and B are lying."\nIf exactly one person is telling the truth, who is telling the truth?', options: { A: 'Only A', B: 'Only B', C: 'Only C', D: 'None of them' }, correctAnswer: 'B' },
  { id: 'Q50', section: SECTIONS[8], text: 'Probability – Same Colour Selection\n\nA bag contains 5 red balls and 3 blue balls. Two balls are drawn randomly, one after another, without replacement. What is the probability that both balls are of the same colour?', options: { A: '13/28', B: '15/28', C: '17/28', D: '19/28' }, correctAnswer: 'A' },

  // SECTION J — ADVANCED PYTHON PROGRAMMING (Q51–Q60)
  { id: 'Q51', section: SECTIONS[9], text: 'Predict the output:\na = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)', options: { A: '[1, 2, 3]', B: '[1, 2, 3, 4]', C: '[4]', D: 'Error' }, correctAnswer: 'B' },
  { id: 'Q52', section: SECTIONS[9], text: 'Predict the output:\nnumbers = [10, 20, 30, 40, 50]\nprint(numbers[1:5:2])', options: { A: '[10, 30, 50]', B: '[20, 40]', C: '[20, 30, 40, 50]', D: '[10, 20, 30, 40, 50]' }, correctAnswer: 'B' },
  { id: 'Q53', section: SECTIONS[9], text: 'Predict the output:\ndata = {"name": "Rahul", "age": 22}\nprint(data.get("city", "Pune"))', options: { A: 'None', B: 'city', C: 'Pune', D: 'Error' }, correctAnswer: 'C' },
  { id: 'Q54', section: SECTIONS[9], text: 'Predict the output:\nfor i in range(1, 4):\n    for j in range(i):\n        print(j, end=" ")\n    print()', options: { A: '0\n0 1\n0 1 2', B: '1\n2\n3', C: '0 1 2\n0 1\n0', D: '0 0 1 0 1 2' }, correctAnswer: 'A' },
  { id: 'Q55', section: SECTIONS[9], text: 'Predict the output:\ndef add_item(item, items=[]):\n    items.append(item)\n    return items\n\nprint(add_item(1))\nprint(add_item(2))', options: { A: '[1]\n[2]', B: '[1]\n[1, 2]', C: '[1, 2]\n[1, 2]', D: 'Error' }, correctAnswer: 'B' },
  { id: 'Q56', section: SECTIONS[9], text: 'Fill in the missing code — You want to create a new list containing only even numbers from the original list:\nnumbers = [1, 2, 3, 4, 5, 6]\neven_numbers = [x for x in numbers if ______]\nprint(even_numbers)\n\nWhich expression should replace the blank?', options: { A: 'x / 2 == 0', B: 'x % 2 == 0', C: 'x * 2 == 0', D: 'x // 2 == 0' }, correctAnswer: 'B' },
  { id: 'Q57', section: SECTIONS[9], text: 'Fill in the missing code — You want to count how many times each word appears in a list:\nwords = ["apple", "banana", "apple", "orange", "banana", "apple"]\ncount = {}\nfor word in words:\n    count[word] = count.get(word, 0) + ______\nprint(count)\n\nWhich value should replace the blank?', options: { A: '0', B: '1', C: '2', D: 'word' }, correctAnswer: 'B' },
  { id: 'Q58', section: SECTIONS[9], text: 'Fill in the missing code — Error handling:\na = 10\nb = 0\ntry:\n    result = a / b\nexcept ______:\n    print("Cannot divide by zero")\n\nWhich exception should replace the blank?', options: { A: 'ValueError', B: 'TypeError', C: 'ZeroDivisionError', D: 'IndexError' }, correctAnswer: 'C' },
  { id: 'Q59', section: SECTIONS[9], text: 'Predict the output — Functions and scope:\nx = 10\ndef calculate():\n    x = 5\n    return x * 2\n\nprint(calculate())\nprint(x)', options: { A: '20\n20', B: '10\n5', C: '10\n10', D: '10\n20' }, correctAnswer: 'C' },
  { id: 'Q60', section: SECTIONS[9], text: 'Fill in the missing code — Recursion:\ndef factorial(n):\n    if n == 1:\n        return 1\n    return n * factorial(______)\n\nprint(factorial(5))\n\nWhich expression should replace the blank?', options: { A: 'n', B: 'n - 1', C: 'n + 1', D: '1' }, correctAnswer: 'B' },
];

const SHORTLISTED_CANDIDATES = [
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

const DEFAULT_SETTINGS_MAP = {
  EXAM_TITLE: 'Synexa Solutions | Technical, Logical Aptitude & Workplace Mindset Assessment',
  ORG_NAME: 'Synexa Solutions',
  DURATION_MINUTES: String(TEST_DURATION_MINUTES),
  PASS_MARKS: String(PASS_MARKS),
  MAX_TAB_SWITCHES: '3',
  AUTO_SUBMIT_VIOLATIONS: 'TRUE',
  REQUIRE_FULLSCREEN: 'TRUE',
  SHUFFLE_QUESTIONS: 'FALSE',
  SHUFFLE_OPTIONS: 'FALSE',
  ENFORCE_SHORTLIST: 'TRUE',
  SEND_CONFIRM_EMAIL: 'TRUE',
  SHOW_SCORE_TO_CANDIDATE: 'FALSE',
  ADMIN_PASSCODE: DEFAULT_ADMIN_PASSCODE,
  INSTRUCTIONS:
    '40 MCQs across Sections A–H (Total 100 marks, 60 minutes). Marking: +2.5 correct, -0.5 wrong, 0 unanswered. Passing score: 70 marks.',
};

function getConnectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.SUPABASE_DB_URL ||
    ''
  ).trim();
}

function getPool() {
  const connStr = getConnectionString();
  if (!connStr) {
    throw new Error(
      'Database is not configured yet. Add DATABASE_URL in Vercel Environment Variables.'
    );
  }
  if (!globalThis.__synexaPgPool) {
    const disableSsl =
      process.env.DATABASE_SSL === 'false' ||
      connStr.includes('localhost') ||
      connStr.includes('127.0.0.1');
    globalThis.__synexaPgPool = new Pool({
      connectionString: connStr,
      ssl: disableSsl ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 20000,
    });
  }
  return globalThis.__synexaPgPool;
}

async function ensureSchema(pool) {
  if (!globalThis.__synexaInitPromise) {
    globalThis.__synexaInitPromise = (async () => {
      await pool.query(`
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
      `);

      // Seed default settings once
      const settingKeys = Object.keys(DEFAULT_SETTINGS_MAP);
      const settingVals = settingKeys.map((k) => DEFAULT_SETTINGS_MAP[k]);
      await pool.query(
        `INSERT INTO portal_settings (key, value)
         SELECT * FROM UNNEST($1::text[], $2::text[])
         ON CONFLICT (key) DO NOTHING`,
        [settingKeys, settingVals]
      );

      // Seed 40 shortlisted candidates if empty
      const { rows } = await pool.query(
        'SELECT COUNT(*)::int AS cnt FROM shortlisted_candidates'
      );
      if (rows[0].cnt === 0) {
        const ids = SHORTLISTED_CANDIDATES.map((c) => c[0]);
        const names = SHORTLISTED_CANDIDATES.map((c) => c[1]);
        const emails = SHORTLISTED_CANDIDATES.map((c) => c[2].toLowerCase());
        const phones = SHORTLISTED_CANDIDATES.map((c) => c[3]);
        await pool.query(
          `INSERT INTO shortlisted_candidates (candidate_id, name, email, phone)
           SELECT * FROM UNNEST($1::text[], $2::text[], $3::text[], $4::text[])
           ON CONFLICT (candidate_id) DO NOTHING`,
          [ids, names, emails, phones]
        );
      }
    })().catch((err) => {
      globalThis.__synexaInitPromise = null;
      throw err;
    });
  }
  await globalThis.__synexaInitPromise;
}

async function getConfig(pool) {
  const { rows } = await pool.query('SELECT key, value FROM portal_settings');
  const map = Object.assign({}, DEFAULT_SETTINGS_MAP);
  rows.forEach((r) => {
    map[r.key] = r.value;
  });
  return {
    raw: map,
    publicConfig: {
      examTitle: map.EXAM_TITLE,
      organizationName: map.ORG_NAME,
      durationMinutes: Number(map.DURATION_MINUTES) || TEST_DURATION_MINUTES,
      passMarks: Number(map.PASS_MARKS) || PASS_MARKS,
      marksCorrect: MARKS_CORRECT,
      marksWrong: MARKS_WRONG,
      maxTabSwitches: Number(map.MAX_TAB_SWITCHES) || 3,
      autoSubmitOnMaxViolations: map.AUTO_SUBMIT_VIOLATIONS === 'TRUE',
      requireFullscreen: map.REQUIRE_FULLSCREEN === 'TRUE',
      shuffleQuestions: map.SHUFFLE_QUESTIONS === 'TRUE',
      shuffleOptions: map.SHUFFLE_OPTIONS === 'TRUE',
      enforceShortlist: map.ENFORCE_SHORTLIST === 'TRUE',
      sendConfirmationEmail: map.SEND_CONFIRM_EMAIL === 'TRUE',
      showScoreToCandidate: map.SHOW_SCORE_TO_CANDIDATE === 'TRUE',
      instructions: map.INSTRUCTIONS,
    },
  };
}

function getExpectedAdminPasscode(rawSettings) {
  const dbPass = String(rawSettings.ADMIN_PASSCODE || '').trim();
  const envPass = String(process.env.ADMIN_PASSCODE || '').trim();
  if (dbPass && dbPass !== DEFAULT_ADMIN_PASSCODE) return dbPass;
  return envPass || dbPass || DEFAULT_ADMIN_PASSCODE;
}

async function assertAdmin(pool, payload) {
  const { raw, publicConfig } = await getConfig(pool);
  const expected = getExpectedAdminPasscode(raw);
  const provided = String((payload && payload.passcode) || '').trim();
  if (!provided || provided !== expected) {
    throw new Error('Invalid admin passcode.');
  }
  return { raw, publicConfig };
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getMailer() {
  if (!nodemailer) return null;
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASS || '').trim();
  if (!user || !pass) return null;
  const host = String(process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  return {
    user,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  };
}

async function sendSubmissionEmail(info) {
  const mailer = getMailer();
  if (!mailer) return false;
  const scoreHtml = info.showScore
    ? `<div style="margin:14px 0;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
         <p style="margin:0 0 6px;"><strong>Score:</strong> ${info.score} / ${info.total} (${info.percentage}%)</p>
         <p style="margin:0;"><strong>Result:</strong> ${escapeHtml(info.result)}</p>
       </div>`
    : '<p>Our hiring team will review all submissions and contact you regarding next steps.</p>';

  await mailer.transporter.sendMail({
    from: `"${info.organizationName}" <${mailer.user}>`,
    to: info.email,
    subject: `[${info.organizationName}] Assessment Submission Confirmed`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;line-height:1.5;">
        <h2 style="color:#2563eb;">${escapeHtml(info.examTitle)}</h2>
        <p>Hi ${escapeHtml(info.name)},</p>
        <p>Your assessment responses have been securely recorded.</p>
        ${scoreHtml}
      </div>
    `,
  });
  return true;
}

/* ==================== ACTION HANDLERS ==================== */

async function handleHealth(pool) {
  const { publicConfig } = await getConfig(pool);
  return {
    ok: true,
    status: 'connected',
    backend: 'postgresql',
    examTitle: publicConfig.examTitle,
    questionCount: QUESTION_BANK.length,
    timestamp: new Date().toISOString(),
  };
}

async function handleGetPublicConfig(pool) {
  const { publicConfig } = await getConfig(pool);
  return {
    ok: true,
    config: publicConfig,
    questionCount: QUESTION_BANK.length,
    totalMarks: QUESTION_BANK.length * MARKS_CORRECT,
  };
}

async function handleVerifyCandidate(pool, payload) {
  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  const phone = String(payload.phone || '').trim();

  if (!email) {
    return { ok: false, error: 'Please enter your registered email address.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  const [respRes, candRes, attemptRes, cfgObj] = await Promise.all([
    pool.query(
      'SELECT submitted_at, name, email, score, total_marks, percentage, result FROM responses WHERE LOWER(email) = $1 LIMIT 1',
      [email]
    ),
    pool.query(
      'SELECT candidate_id, name, email, phone FROM shortlisted_candidates WHERE LOWER(email) = $1 LIMIT 1',
      [email]
    ),
    pool.query(
      'SELECT started_at FROM exam_attempts WHERE LOWER(email) = $1 LIMIT 1',
      [email]
    ),
    getConfig(pool),
  ]);

  if (respRes.rows.length > 0) {
    const r = respRes.rows[0];
    return {
      ok: false,
      alreadySubmitted: true,
      error: 'You have already submitted this assessment.',
      submission: {
        timestamp: r.submitted_at,
        name: r.name,
        email: r.email,
        score: Number(r.score),
        total: Number(r.total_marks),
        percentage: Number(r.percentage),
        result: r.result,
      },
    };
  }

  const cfg = cfgObj.publicConfig;
  const match = candRes.rows[0] || null;
  if (cfg.enforceShortlist && !match) {
    return {
      ok: false,
      error:
        'Email not found in the shortlisted candidates list. Please use your registered email.',
    };
  }

  const resolvedName = (match && match.name) || name;
  const resolvedPhone = phone || (match && match.phone) || '';
  if (!resolvedName || !resolvedPhone) {
    return {
      ok: false,
      error: 'Please enter your Full Name, Registered Email, and Phone Number.',
    };
  }

  if (match && match.phone && phone) {
    const cleanInput = phone.replace(/\D/g, '').slice(-10);
    const cleanMatch = match.phone.replace(/\D/g, '').slice(-10);
    if (cleanInput && cleanMatch && cleanInput !== cleanMatch) {
      return {
        ok: false,
        error: 'Phone number does not match our shortlisted record for this email.',
      };
    }
  }

  const attempt = attemptRes.rows[0] || null;
  let remainingSeconds = cfg.durationMinutes * 60;
  if (attempt) {
    const elapsed = Math.floor(
      (Date.now() - new Date(attempt.started_at).getTime()) / 1000
    );
    remainingSeconds = Math.max(0, remainingSeconds - elapsed);
  }

  return {
    ok: true,
    candidate: {
      candidateId: (match && match.candidate_id) || '',
      name: resolvedName,
      email,
      phone: resolvedPhone,
      status: attempt ? 'Started' : 'Invited',
      remainingSeconds,
    },
    config: cfg,
    questionCount: QUESTION_BANK.length,
    totalMarks: QUESTION_BANK.length * MARKS_CORRECT,
  };
}

async function handleStartAssessment(pool, payload) {
  const ver = await handleVerifyCandidate(pool, payload);
  if (!ver.ok) return ver;

  const email = ver.candidate.email;
  await pool.query(
    `INSERT INTO exam_attempts (email, started_at)
     VALUES ($1, NOW())
     ON CONFLICT (email) DO NOTHING`,
    [email]
  );

  const { rows } = await pool.query(
    'SELECT started_at FROM exam_attempts WHERE LOWER(email) = $1 LIMIT 1',
    [email]
  );
  const startTime = rows[0].started_at;
  const elapsed = Math.floor((Date.now() - new Date(startTime).getTime()) / 1000);
  const remainingSeconds = Math.max(
    0,
    ver.config.durationMinutes * 60 - elapsed
  );

  let questions = QUESTION_BANK.map((q) => ({
    id: q.id,
    section: q.section,
    text: q.text,
    options: q.options,
    marks: MARKS_CORRECT,
  }));
  if (ver.config.shuffleQuestions) {
    questions = shuffleArray(questions);
  }

  return {
    ok: true,
    startTime: new Date(startTime).toISOString(),
    remainingSeconds,
    config: ver.config,
    questions,
  };
}

async function handleSubmitAssessment(pool, payload) {
  if (!payload || !payload.name || !payload.email || !payload.phone || !payload.answers) {
    return {
      ok: false,
      error: 'Please provide your name, email, phone number and answers.',
    };
  }

  const name = String(payload.name).trim().slice(0, 120);
  const email = String(payload.email).trim().toLowerCase().slice(0, 160);
  const phone = String(payload.phone).trim().slice(0, 30);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  const { publicConfig: cfg } = await getConfig(pool);
  const submittedAnswers = payload.answers;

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
    const raw = String(submittedAnswers[q.id] || '').trim().toUpperCase();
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

  const client = await pool.connect();
  let submitTime = new Date().toISOString();
  try {
    await client.query('BEGIN');
    const ins = await client.query(
      `INSERT INTO responses (
         name, email, phone, score, total_marks, percentage, result,
         correct_count, wrong_count, unanswered_count, section_scores, answers_json
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb)
       ON CONFLICT (email) DO NOTHING
       RETURNING submitted_at`,
      [
        name,
        email,
        phone,
        score,
        total,
        percentage,
        result,
        correctCount,
        wrongCount,
        unansweredCount,
        JSON.stringify(sectionScores),
        JSON.stringify(answerSummary),
      ]
    );

    if (ins.rows.length === 0) {
      await client.query('ROLLBACK');
      return {
        ok: false,
        alreadySubmitted: true,
        error: 'You have already submitted this assessment.',
      };
    }

    submitTime = new Date(ins.rows[0].submitted_at).toISOString();

    await client.query(
      `INSERT INTO proctoring_logs (
         email, candidate_name, tab_switches, fullscreen_exits, auto_submitted, violation_log_json
       ) VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
      [
        email,
        name,
        Number(payload.tabSwitches) || 0,
        Number(payload.fullscreenExits) || 0,
        Boolean(payload.autoSubmitted),
        JSON.stringify(payload.violationLog || []),
      ]
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  let emailSent = false;
  if (cfg.sendConfirmationEmail) {
    try {
      emailSent = await sendSubmissionEmail({
        name,
        email,
        examTitle: cfg.examTitle,
        organizationName: cfg.organizationName,
        score,
        total,
        percentage,
        result,
        showScore: cfg.showScoreToCandidate,
      });
    } catch (_) {
      emailSent = false;
    }
  }

  return {
    ok: true,
    submitTime,
    emailSent,
    demoEmailNote: emailSent
      ? undefined
      : 'Submission recorded in PostgreSQL database.',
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

async function handleGetAdminDashboard(pool, payload) {
  const { publicConfig: cfg } = await assertAdmin(pool, payload);

  const [candRes, respRes, attemptRes, procRes] = await Promise.all([
    pool.query(
      'SELECT candidate_id, name, email, phone FROM shortlisted_candidates ORDER BY candidate_id ASC'
    ),
    pool.query(
      'SELECT submitted_at, name, email, phone, score, total_marks, percentage, result, correct_count, wrong_count, unanswered_count, section_scores, answers_json FROM responses'
    ),
    pool.query('SELECT email, started_at FROM exam_attempts'),
    pool.query(
      'SELECT DISTINCT ON (LOWER(email)) email, tab_switches, fullscreen_exits, auto_submitted, violation_log_json FROM proctoring_logs ORDER BY LOWER(email), created_at DESC'
    ),
  ]);

  const respByEmail = {};
  respRes.rows.forEach((r) => {
    respByEmail[r.email.toLowerCase()] = r;
  });

  const startedSet = new Set(attemptRes.rows.map((r) => r.email.toLowerCase()));

  const procByEmail = {};
  procRes.rows.forEach((r) => {
    procByEmail[r.email.toLowerCase()] = r;
  });

  const seenEmails = new Set();
  const candidates = [];

  candRes.rows.forEach((c) => {
    const em = c.email.toLowerCase();
    seenEmails.add(em);
    const resp = respByEmail[em];
    const proc = procByEmail[em];
    const started = startedSet.has(em);

    candidates.push({
      candidateId: c.candidate_id,
      name: resp ? resp.name : c.name,
      email: em,
      phone: resp ? resp.phone : c.phone,
      status: resp ? 'Submitted' : started ? 'Started' : 'Invited',
      submitTime: resp ? new Date(resp.submitted_at).toISOString() : '',
      score: resp ? Number(resp.score) : null,
      totalMarks: resp ? Number(resp.total_marks) : 100,
      percentage: resp ? Number(resp.percentage) : null,
      result: resp ? resp.result : '',
      passed: resp ? resp.result === 'PASS' : false,
      correctCount: resp ? resp.correct_count : null,
      wrongCount: resp ? resp.wrong_count : null,
      unansweredCount: resp ? resp.unanswered_count : null,
      sectionScores: resp ? resp.section_scores : null,
      tabSwitches: proc ? proc.tab_switches : 0,
      fullscreenExits: proc ? proc.fullscreen_exits : 0,
      autoSubmitted: proc ? proc.auto_submitted : false,
      answers: resp ? resp.answers_json : null,
      violationLog: proc ? proc.violation_log_json : [],
    });
  });

  Object.keys(respByEmail).forEach((em) => {
    if (seenEmails.has(em)) return;
    const resp = respByEmail[em];
    const proc = procByEmail[em];
    candidates.push({
      candidateId: 'EXT',
      name: resp.name,
      email: em,
      phone: resp.phone,
      status: 'Submitted',
      submitTime: new Date(resp.submitted_at).toISOString(),
      score: Number(resp.score),
      totalMarks: Number(resp.total_marks),
      percentage: Number(resp.percentage),
      result: resp.result,
      passed: resp.result === 'PASS',
      correctCount: resp.correct_count,
      wrongCount: resp.wrong_count,
      unansweredCount: resp.unanswered_count,
      sectionScores: resp.section_scores,
      tabSwitches: proc ? proc.tab_switches : 0,
      fullscreenExits: proc ? proc.fullscreen_exits : 0,
      autoSubmitted: proc ? proc.auto_submitted : false,
      answers: resp.answers_json,
      violationLog: proc ? proc.violation_log_json : [],
    });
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

async function handleAddCandidates(pool, payload) {
  await assertAdmin(pool, payload);
  const list = Array.isArray(payload.candidates) ? payload.candidates : [];
  if (list.length === 0) {
    return { ok: false, error: 'No candidates provided.' };
  }

  const { rows: countRows } = await pool.query(
    'SELECT COUNT(*)::int AS cnt FROM shortlisted_candidates'
  );
  let seq = countRows[0].cnt;
  let added = 0;
  let skipped = 0;

  for (const c of list) {
    const name = String(c.name || '').trim();
    const email = String(c.email || '').trim().toLowerCase();
    const phone = String(c.phone || '').trim();
    if (!name || !email) {
      skipped++;
      continue;
    }
    const cid =
      String(c.candidateId || '').trim() ||
      `SYN-${String(++seq).padStart(3, '0')}`;
    const res = await pool.query(
      `INSERT INTO shortlisted_candidates (candidate_id, name, email, phone)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [cid, name, email, phone]
    );
    if (res.rowCount > 0) added++;
    else skipped++;
  }

  return { ok: true, added, skipped };
}

async function handleResetCandidate(pool, payload) {
  await assertAdmin(pool, payload);
  const email = String(payload.email || '').trim().toLowerCase();
  if (!email) {
    return { ok: false, error: 'Candidate email is required to reset attempt.' };
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const delResp = await client.query(
      'DELETE FROM responses WHERE LOWER(email) = $1',
      [email]
    );
    await client.query('DELETE FROM proctoring_logs WHERE LOWER(email) = $1', [
      email,
    ]);
    await client.query('DELETE FROM exam_attempts WHERE LOWER(email) = $1', [
      email,
    ]);
    await client.query('COMMIT');
    return { ok: true, email, removedResponses: delResp.rowCount };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function handleSendInviteEmails(pool, payload) {
  const { publicConfig: cfg } = await assertAdmin(pool, payload);
  const portalUrl = String(payload.portalUrl || '').trim();
  if (!portalUrl) {
    return { ok: false, error: 'Please provide the Assessment Portal URL.' };
  }

  const mailer = getMailer();
  if (!mailer) {
    return {
      ok: false,
      error:
        'SMTP is not configured. Add SMTP_USER and SMTP_PASS (Gmail App Password) in Vercel Environment Variables to send emails.',
    };
  }

  const { rows } = await pool.query(
    `SELECT s.candidate_id, s.name, s.email, s.phone
     FROM shortlisted_candidates s
     LEFT JOIN responses r ON LOWER(r.email) = LOWER(s.email)
     WHERE r.email IS NULL
     ORDER BY s.candidate_id ASC`
  );

  let sent = 0;
  const errors = [];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  for (const c of rows) {
    if (!emailRegex.test(c.email)) {
      errors.push(`${c.candidate_id}: invalid email (${c.email})`);
      continue;
    }
    try {
      await mailer.transporter.sendMail({
        from: `"${cfg.organizationName}" <${mailer.user}>`,
        to: c.email,
        subject: `[${cfg.organizationName}] Recruitment Assessment Invitation`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;line-height:1.5;">
            <h2 style="color:#2563eb;">${escapeHtml(cfg.examTitle)}</h2>
            <p>Hi ${escapeHtml(c.name)},</p>
            <p>You have been shortlisted for the <strong>${escapeHtml(cfg.examTitle)}</strong>.</p>
            <div style="margin:16px 0;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
              <p style="margin:0 0 6px;"><strong>Assessment Link:</strong> <a href="${escapeHtml(portalUrl)}">${escapeHtml(portalUrl)}</a></p>
              <p style="margin:0 0 6px;"><strong>Registered Email:</strong> ${escapeHtml(c.email)}</p>
              <p style="margin:0;"><strong>Registered Phone:</strong> ${escapeHtml(c.phone)}</p>
            </div>
            <p>Duration: ${cfg.durationMinutes} minutes (40 MCQs, 100 marks; +2.5 correct, -0.5 incorrect, 0 unanswered). Please use a desktop/laptop browser and do not switch tabs.</p>
          </div>
        `,
      });
      sent++;
    } catch (err) {
      errors.push(`${c.email}: ${err.message || String(err)}`);
    }
  }

  return { ok: true, sent, failedCount: errors.length, errors };
}

async function handleUpdateSettings(pool, payload) {
  await assertAdmin(pool, payload);
  const s = payload.settings || {};
  const entries = [];

  if (s.examTitle !== undefined) entries.push(['EXAM_TITLE', String(s.examTitle)]);
  if (s.organizationName !== undefined) entries.push(['ORG_NAME', String(s.organizationName)]);
  if (s.durationMinutes !== undefined) entries.push(['DURATION_MINUTES', String(s.durationMinutes)]);
  if (s.passMarks !== undefined) entries.push(['PASS_MARKS', String(s.passMarks)]);
  if (s.maxTabSwitches !== undefined) entries.push(['MAX_TAB_SWITCHES', String(s.maxTabSwitches)]);
  if (s.autoSubmitOnMaxViolations !== undefined) entries.push(['AUTO_SUBMIT_VIOLATIONS', s.autoSubmitOnMaxViolations ? 'TRUE' : 'FALSE']);
  if (s.requireFullscreen !== undefined) entries.push(['REQUIRE_FULLSCREEN', s.requireFullscreen ? 'TRUE' : 'FALSE']);
  if (s.shuffleQuestions !== undefined) entries.push(['SHUFFLE_QUESTIONS', s.shuffleQuestions ? 'TRUE' : 'FALSE']);
  if (s.shuffleOptions !== undefined) entries.push(['SHUFFLE_OPTIONS', s.shuffleOptions ? 'TRUE' : 'FALSE']);
  if (s.enforceShortlist !== undefined) entries.push(['ENFORCE_SHORTLIST', s.enforceShortlist ? 'TRUE' : 'FALSE']);
  if (s.sendConfirmationEmail !== undefined) entries.push(['SEND_CONFIRM_EMAIL', s.sendConfirmationEmail ? 'TRUE' : 'FALSE']);
  if (s.showScoreToCandidate !== undefined) entries.push(['SHOW_SCORE_TO_CANDIDATE', s.showScoreToCandidate ? 'TRUE' : 'FALSE']);
  if (s.instructions !== undefined) entries.push(['INSTRUCTIONS', String(s.instructions)]);
  if (payload.newAdminPasscode && String(payload.newAdminPasscode).trim()) {
    entries.push(['ADMIN_PASSCODE', String(payload.newAdminPasscode).trim()]);
  }

  if (entries.length > 0) {
    const keys = entries.map((e) => e[0]);
    const vals = entries.map((e) => e[1]);
    await pool.query(
      `INSERT INTO portal_settings (key, value)
       SELECT * FROM UNNEST($1::text[], $2::text[])
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [keys, vals]
    );
  }

  return { ok: true };
}

/* ==================== VERCEL HTTP HANDLER ==================== */

async function routeAction(pool, action, payload) {
  switch (action) {
    case 'health':
      return handleHealth(pool);
    case 'getPublicConfig':
      return handleGetPublicConfig(pool);
    case 'verifyCandidate':
      return handleVerifyCandidate(pool, payload);
    case 'startAssessment':
      return handleStartAssessment(pool, payload);
    case 'submitAssessment':
      return handleSubmitAssessment(pool, payload);
    case 'adminLogin':
      await assertAdmin(pool, payload);
      return { ok: true };
    case 'getAdminDashboard':
      return handleGetAdminDashboard(pool, payload);
    case 'addCandidates':
      return handleAddCandidates(pool, payload);
    case 'resetCandidate':
      return handleResetCandidate(pool, payload);
    case 'sendInviteEmails':
      return handleSendInviteEmails(pool, payload);
    case 'updateSettings':
      return handleUpdateSettings(pool, payload);
    default:
      return { ok: false, error: 'Unknown action: ' + action };
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    let payload = {};
    if (req.method === 'GET') {
      payload = req.query || {};
    } else if (req.body && typeof req.body === 'object') {
      payload = req.body;
    } else if (typeof req.body === 'string' && req.body.trim()) {
      payload = JSON.parse(req.body);
    }

    const action = payload.action || 'health';
    const pool = getPool();
    await ensureSchema(pool);
    const result = await routeAction(pool, action, payload);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(200).json({
      ok: false,
      error: err.message || String(err),
    });
  }
};
