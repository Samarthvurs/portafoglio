/* ------------------------------------------------------------------
   All the words on the site live here. Edit this file to update the
   portfolio — no need to touch app.js or style.css.
   Anything in [square brackets] is a placeholder waiting for you.
------------------------------------------------------------------- */
window.PORTFOLIO = {
  name: "Samarth V Urs",
  fullName: "Samarth Veeraraje Urs",
  firstName: "Samarth",
  initials: "S",
  tagline: "",
  avatar: "assets/me.webp?v=2", // illustrated portrait used in the terminal banner
  photo: "", // optional: path to a square photo, e.g. "assets/me.jpg"
  idPhoto: "assets/id.webp", // the portrait printed on the id cards

  /* The first thing on the website: a "case file" that plays out as you scroll.
     Each group shows on one side of the portrait, then gives way to the next. */
  intro: {
    hello: "Hi, I'm",
    file: "case file: the person behind the desk",
    stanzas: [
      ["I like to explore.", "Tabs, streets, ideas — usually all three at once.", "Curiosity first. Plans later.", "The detour is often the point."],
      ["I like to design.", "A shape is never just a shape.", "Type is never just type.", "If it doesn't make someone stop and look again, it isn't done."],
      ["I like to break stuff.", "Properly. On purpose. With permission.", "You learn how a thing works", "the moment it stops working."],
      ["Then I put it back together.", "Better, ideally.", "I'd rather ask a stranger question", "than give a safe answer.", "Hello, properly."]
    ]
  },

  about: {
    // the about section: a hello and one line. *stars* mark the highlighted phrases.
    hello: "Hi, I'm",
    name: "Samarth",
    line: "I'm a *B.Tech Computer Science and Engineering (Cybersecurity)* student at *Manipal Institute of Technology, Bengaluru.*",
    stamp: "6th sem",
    intro: "Hi, I'm Samarth.",
    paragraphs: [
      "I'm a B.Tech Computer Science and Engineering (Cybersecurity) student at Manipal Institute of Technology, Bengaluru. I like owning the whole thing — the data, the model, the API and the screen someone actually uses.",
      "Recently that's meant an AI study assistant on Azure and a machine-learning platform that predicts EV battery health. Outside of code I like running things: events, clubs, and the people who make them work."
    ],
    now: [
      "Studying — B.Tech CSE (Cybersecurity), 6th semester",
      "Leading — as Vice Chair of the Office of Alumni Relations",
      "Supporting — peers on campus with the Peer Support Club"
    ],
    toolkit: ["Python", "Java", "C", "SQL (Postgres)", "JavaScript", "HTML / CSS", "Pandas", "scikit-learn", "PyTorch", "FastAPI", "Django", "Azure", "Git"],
    education: "B.Tech CSE (Cybersecurity) — Manipal Institute of Technology, Bengaluru · 2024 — present · CGPA 8.07"
  },

  /* Projects. On the website each one gets its own pinned "stage":
     kind / role / problem / built are shown there in detail. */
  projects: [
    {
      title: "PayShield",
      year: "2026",
      tags: ["Python", "FastAPI", "PostgreSQL", "MongoDB", "scikit-learn", "Gemini API"],
      blurb: "A payment API that can't charge you twice — with a fraud model watching every transaction.",
      kind: "fintech · ml",
      role: "Design & code · solo",
      problem: "Payments have to stay correct under concurrency, and fraud has to be caught without blocking real customers.",
      built: [
        "A real-time payment API with idempotency keys and row locking, proven by tests to stop double charges and overspending under concurrent requests",
        "A gradient-boosting fraud model trained on 1.3M transactions — 0.85 PR-AUC at a 0.08% false-positive rate on 555K unseen later ones",
        "A Gemini decline explainer grounded in a fraud guide via pgvector RAG (100% hit rate @3); card numbers are tokenized and never reach the LLM",
        "Load-tested to 98.6 payments/sec at 390 ms p95 after fixing a CPU thread-contention bottleneck (4.6× faster); 49 tests, 96% coverage, CI"
      ],
      detail: "A real-time payment API with idempotency keys and row locking, a gradient-boosting fraud model (0.85 PR-AUC at 0.08% FPR on 555K unseen transactions), a Gemini decline explainer grounded with pgvector RAG, and load testing to 98.6 payments/sec at 390 ms p95. 49 tests, 96% coverage, CI.",
      links: [{ label: "GitHub", url: "https://github.com/Samarthvurs/PayShield" }]
    },
    {
      title: "ClaimGuard",
      year: "2026",
      tags: ["Python", "LightGBM", "SHAP", "Gemini API", "FastAPI", "Streamlit"],
      blurb: "Catching insurance claims likely to be denied — before they're submitted.",
      kind: "healthtech · ml",
      role: "Design & code · solo",
      problem: "Denied claims cost time and money; most of the reasons are visible in the paperwork beforehand.",
      built: [
        "A claim denial-risk model on 30K synthetic claims with a time-based split — LightGBM hit 0.816 PR-AUC (vs 0.793 baseline) at 92% precision",
        "A Gemini document checker with PII redaction and verbatim-evidence checks; prompt tuning raised F1 from 0.81 to 0.92",
        "Hardened the LLM against prompt injection, cutting attack success from 33% to 0% with 100% grounded evidence",
        "A FastAPI + Streamlit review app with human-in-the-loop decisions; 53 tests, 82% coverage, CI"
      ],
      detail: "A claim denial-risk model (LightGBM, 0.816 PR-AUC at 92% precision), a Gemini document checker with PII redaction and verbatim-evidence checks (F1 0.81 → 0.92), prompt-injection hardening (33% → 0% attack success), and a FastAPI + Streamlit human-in-the-loop review app. 53 tests, 82% coverage, CI.",
      links: [{ label: "GitHub", url: "https://github.com/Samarthvurs/ClaimGuard" }]
    },
    {
      title: "Intelligent Study Assistant",
      year: "",
      tags: ["Azure Cosmos DB", "Azure OpenAI", "REST APIs", "Git"],
      blurb: "Upload your study material; get learning resources back.",
      kind: "cloud · ai",
      role: "Database & AI pipeline · team project",
      problem: "Turning a pile of notes and PDFs into something you can actually study from takes hours.",
      built: [
        "Designed the application database on Azure Cosmos DB — users, subjects, uploaded files and async processing states",
        "Built the AI document pipeline: secure uploads, text extraction and cloud storage",
        "Generated learning resources automatically with Azure OpenAI",
        "Worked in an agile team with code reviews throughout"
      ],
      detail: "I designed the application database on Azure Cosmos DB (users, subjects, uploaded files and async processing states) and built the full AI document pipeline: secure uploads, text extraction, cloud storage and automatic generation of learning resources with Azure OpenAI. Built in an agile team with code reviews throughout.",
      links: [{ label: "GitHub", url: "https://github.com/Z33xD/studytubby" }]
    },
    {
      title: "Battery Intelligence Platform",
      year: "",
      tags: ["Pandas", "scikit-learn", "XGBoost", "SHAP", "FastAPI", "Streamlit"],
      blurb: "Predicting EV battery health, and explaining why.",
      kind: "machine learning",
      role: "End-to-end ML pipeline",
      problem: "A battery-health number is only useful if you can see why the model believes it.",
      built: [
        "Data ingestion, preprocessing and feature engineering with Pandas",
        "Regression models (scikit-learn, XGBoost) with SHAP explainability",
        "A FastAPI backend serving inference",
        "A Streamlit dashboard for analytics"
      ],
      detail: "An end-to-end machine-learning pipeline for electric-vehicle battery health: data ingestion, preprocessing and feature engineering, regression models with SHAP explainability, a FastAPI backend for inference and a Streamlit dashboard for analytics.",
      links: [{ label: "GitHub", url: "https://github.com/Samarthvurs/battery-intelligence-platform" }]
    },
    {
      title: "El Plan STEM",
      year: "2025",
      tags: ["Django", "MongoDB", "Google Gemini", "sentence-transformers", "TensorFlow", "scikit-learn"],
      blurb: "Learning physics and maths through Formula 1 — lap times, pit stops and an AI race engineer for a tutor.",
      kind: "web · ai",
      role: "Backend & integration · team project",
      problem: "STEM lands better when it's about something you already care about.",
      built: [
        "Set up the Django backend from scratch — project structure, URL mapping and the first pages",
        "Integrated both chatbots into the site: the F1 quiz tutor on Gemini and the general F1 assistant with semantic search",
        "Fixed and polished the chat experience, including the live typing animation",
        "Prepared the app for deployment"
      ],
      detail: "A Django web app that teaches STEM through Formula 1: a Gemini-powered tutor that writes quiz questions from real lap times, pit stops and driver stats and explains answers with F1 analogies, a general F1 assistant with semantic vector search, notes, and graphs of race data. I built the backend structure and integrated the chatbots into the site.",
      links: [{ label: "GitHub", url: "https://github.com/Z33xD/El-Plan-STEM" }]
    },
    {
      title: "Clipit",
      year: "2025",
      tags: ["JavaScript", "Chrome Extensions API", "HTML", "CSS"],
      blurb: "A clipboard that floats on any webpage — drop in text, links and images, export it all as a PDF.",
      kind: "browser extension",
      role: "Design & code · solo",
      problem: "Research means copying from twenty tabs into nowhere in particular.",
      built: [
        "A draggable floating icon that opens into a drop zone on any page — drag, drop or paste text and images",
        "A toolbar popup to add notes, clear everything and export the whole clipboard as a PDF",
        "Everything stored locally in the browser, with the page and popup talking over extension messaging"
      ],
      detail: "A Chrome/Edge extension for collecting research: a floating, draggable clipboard on every page that takes text, links and images by drag-and-drop or paste, plus a toolbar popup to manage items and export them as a PDF. All data stays local in the browser.",
      links: [
        { label: "GitHub", url: "https://github.com/Samarthvurs/Clipit" },
        { label: "Demo video", url: "https://youtu.be/PwszbVKQZ8M" }
      ]
    },
    {
      title: "Portafoglio",
      year: "2026",
      tags: ["HTML", "CSS", "JavaScript"],
      blurb: "This site. A tiny desktop in ink wash, where every page is a window.",
      kind: "web · design",
      role: "Design & code · solo",
      problem: "Most portfolios are a scroll of cards. I wanted one you could poke at.",
      built: [
        "A multilingual greeting and a sign-in animation drawn on canvas",
        "A desktop with draggable, minimisable windows, a terminal and lanyard ID cards",
        "This scrolling site beneath it, staged and animated in plain CSS and JS",
        "No frameworks — plain HTML, CSS and JavaScript"
      ],
      detail: "A portfolio built as a minimal operating system: a multilingual greeting, a sign-in, and a desktop where projects, a résumé and a terminal open as draggable windows. No frameworks — plain HTML, CSS and JS.",
      links: [{ label: "GitHub", url: "https://github.com/Samarthvurs/portafoglio" }]
    }
  ],


  contact: {
    line: "Let's make something.",
    note: "Open to internships, collaborations and good conversations.",
    channels: [
      { label: "email", value: "samarthvurs@gmail.com", url: "mailto:samarthvurs@gmail.com" },
      { label: "github", value: "@Samarthvurs", url: "https://github.com/Samarthvurs" },
      { label: "linkedin", value: "linkedin.com/in/samarth-v-urs", url: "https://www.linkedin.com/in/samarth-v-urs" }
    ]
  },

  /* The lanyard ID cards in "activities & leadership" */
  activities: [
    {
      org: "Developers Club",
      strap: "DEVELOPERS CLUB · MIT BENGALURU",
      kind: "club",
      role: "General Secretary",
      idNo: "DC·0625",
      tenure: "Jun 2025 — May 2026",
      tone: "#6D8196",
      summary: "Ran the club's day-to-day: events, members, cross-team coordination and outreach to alumni, industry and student communities.",
      points: [
        "Led club operations and event planning",
        "Organised coding sessions, hackathons and workshops",
        "Built outreach with alumni and industry professionals"
      ]
    },
    {
      org: "Office of Alumni Relations",
      strap: "OFFICE OF ALUMNI RELATIONS · MIT BENGALURU",
      kind: "office",
      role: "Vice Chair",
      idNo: "OAR·VC01",
      tenure: "[20XX] — Present",
      tone: "#3E3E3E",
      summary: "Help steer the office: its events, its outreach and the student team behind them.",
      points: [
        "Help lead the office alongside the Chair",
        "Oversee the student team and its event calendar",
        "Keep alumni, students and the institute connected"
      ]
    },
    {
      org: "Office of Alumni Relations",
      strap: "OFFICE OF ALUMNI RELATIONS · MIT BENGALURU",
      kind: "office",
      role: "Head of Events",
      idNo: "OAR·0126",
      tenure: "Jan 2026 — [20XX]",
      tone: "#4A4A4A",
      summary: "Plan and run the events that bring alumni and students together.",
      points: [
        "Lead planning, logistics and execution of alumni events",
        "Run networking and mentorship programmes",
        "Coordinate alumni, internal teams and external partners"
      ]
    },
    {
      org: "Peer Support Club",
      strap: "PEER SUPPORT CLUB · MAHE BENGALURU",
      kind: "club",
      role: "Peer Supporter",
      idNo: "PSC·0825",
      tenure: "Aug 2025 — Present",
      tone: "#56687A",
      summary: "Helping build a safe, inclusive campus where it's normal to ask for help.",
      points: [
        "Promote mental-health awareness on campus",
        "Gatekeeper-trained in support and early intervention",
        "A listening ear for students who need one"
      ]
    }
  ],

  /* The résumé window. Leave pdf empty to hide the download button,
     or set it to a file in the repo, e.g. "resume.pdf". */
  resume: {
    pdf: "",
    location: "Bengaluru, India",
    education: [
      {
        title: "Manipal Institute of Technology",
        sub: "B.Tech in Computer Science and Engineering (Cybersecurity) · CGPA 8.07",
        when: "2024 — present",
        note: "Coursework: data structures & algorithms, OOP, computer networks, digital forensics, incident response, cryptography, data analytics & visualisation."
      }
    ],
    leadership: [
      { title: "General Secretary", sub: "Developers Club, MIT Bengaluru", when: "Jun 2025 — May 2026" },
      { title: "Vice Chair", sub: "Office of Alumni Relations, MIT Bengaluru", when: "[20XX] — present" },
      { title: "Head of Events", sub: "Office of Alumni Relations, MIT Bengaluru", when: "Jan 2026 — [20XX]" },
      { title: "Peer Supporter", sub: "Peer Support Club, MAHE Bengaluru · Gatekeeper-trained", when: "Aug 2025 — present" }
    ],
    skills: [
      { group: "languages", items: "Java, Python, C, SQL (Postgres), JavaScript, HTML/CSS" },
      { group: "data & ml", items: "Pandas, NumPy, Matplotlib, Seaborn, PyTorch, TensorFlow, scikit-learn — EDA, feature engineering, model training & evaluation" },
      { group: "other", items: "Git/GitHub, Azure, Django, REST APIs, Agile, SDLC" }
    ],
    certificates: [
      "Google Cybersecurity Professional Certificate — Google",
      "McKinsey Forward Program — McKinsey.org",
      "Data Analytics Foundation — DeepLearning.AI",
      "Supervised Machine Learning — Stanford / DeepLearning.AI",
      "Advanced Learning Algorithms — Stanford / DeepLearning.AI",
      "Healthcare IT Support — Johns Hopkins University"
    ]
  }
};
