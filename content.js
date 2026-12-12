/* ------------------------------------------------------------------
   All the words on the site live here. Edit this file to update the
   portfolio — no need to touch app.js or style.css.
   Anything in [square brackets] is a placeholder waiting for you.
------------------------------------------------------------------- */
window.PORTFOLIO = {
  name: "Samarth V Urs",
  firstName: "Samarth",
  initials: "S",
  tagline: "Student, developer, and a person who cares how things feel.",
  photo: "", // optional: path to a square photo, e.g. "assets/me.jpg"

  about: {
    intro: "Hi, I'm Samarth.",
    paragraphs: [
      "[A couple of lines about who you are — what you study, what you build, what pulls you in.]",
      "[A second paragraph: the kind of work you want to do next, or what you're curious about right now.]"
    ],
    now: [
      "[Currently building …]",
      "[Currently learning …]",
      "[Currently reading …]"
    ],
    toolkit: ["JavaScript", "Python", "HTML / CSS", "Git", "Figma"],
    education: "[Degree] — [College / University], [Years]"
  },

  projects: [
    {
      title: "Portafoglio",
      year: "2026",
      tags: ["HTML", "CSS", "JavaScript"],
      blurb: "This site. A tiny desktop in ink wash, where every page is a window.",
      detail: "A portfolio built as a minimal operating system: a multilingual greeting, a login screen, and a desktop where projects, writing and contact open as draggable windows. No frameworks — plain HTML, CSS and JS.",
      links: [{ label: "source", url: "https://github.com/Samarthvurs/portafoglio" }]
    },
    {
      title: "[Project name]",
      year: "[Year]",
      tags: ["[Tech]", "[Tech]"],
      blurb: "[One line on what it does.]",
      detail: "[A short paragraph: the problem, what you built, and what you learned.]",
      links: [{ label: "github", url: "#" }]
    },
    {
      title: "[Project name]",
      year: "[Year]",
      tags: ["[Tech]", "[Tech]"],
      blurb: "[One line on what it does.]",
      detail: "[A short paragraph: the problem, what you built, and what you learned.]",
      links: [{ label: "live", url: "#" }]
    },
    {
      title: "[Project name]",
      year: "[Year]",
      tags: ["[Tech]"],
      blurb: "[One line on what it does.]",
      detail: "[A short paragraph: the problem, what you built, and what you learned.]",
      links: []
    }
  ],

  articles: [
    { title: "[Article title]", date: "[Mon YYYY]", read: "5 min", url: "#" },
    { title: "[Article title]", date: "[Mon YYYY]", read: "4 min", url: "#" },
    { title: "[Article title]", date: "[Mon YYYY]", read: "7 min", url: "#" }
  ],

  contact: {
    line: "Let's make something.",
    note: "Open to internships, collaborations and good conversations.",
    channels: [
      { label: "email", value: "[your@email.com]", url: "mailto:[your@email.com]" },
      { label: "github", value: "@Samarthvurs", url: "https://github.com/Samarthvurs" },
      { label: "linkedin", value: "[linkedin.com/in/…]", url: "#" },
      { label: "instagram", value: "[@handle]", url: "#" }
    ]
  },

  /* The lanyard ID cards in "activities & leadership" */
  activities: [
    {
      org: "Developers Club",
      strap: "DEVELOPERS CLUB",
      kind: "club",
      role: "[Your role]",
      idNo: "DC·0417",
      tenure: "[20XX] — [20XX]",
      tone: "#6D8196",
      summary: "[One or two lines on what the club does and where you fit in.]",
      points: [
        "[Something you led or organised — a hackathon, workshop, session]",
        "[Something you built for or with the club]",
        "[A number that shows impact — members, attendees, events]"
      ]
    },
    {
      org: "Office of Alumni Relations",
      strap: "OFFICE OF ALUMNI RELATIONS",
      kind: "office",
      role: "[Your role]",
      idNo: "OAR·0112",
      tenure: "[20XX] — [20XX]",
      tone: "#4A4A4A",
      summary: "[One or two lines on what the office does and what you were responsible for.]",
      points: [
        "[An event, meet or reunion you helped run]",
        "[How you connected students with alumni]",
        "[A number that shows impact]"
      ]
    }
  ]
};
