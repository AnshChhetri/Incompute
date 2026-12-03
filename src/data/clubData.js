export const CLUB_INFO = {
  name: 'InCompute',
  formerName: 'Computing Club',
  institution: 'Inspiria Knowledge Campus',
  department: 'School of Computer Application (BCA, BSc Data Science, AI & ML, Cyber Security)',
  location: 'Inspiria Knowledge Campus, Himachal Vihar, Phase II, Matigara, Siliguri, West Bengal',
  email: 'incompute@inspiria.edu.in',
  tagline: 'Code. Lead. Grow.',
  officialInspiriaPortal: 'https://inspiria.edu.in',
  googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfm6LkSg2M_jjlbejKiXqiOcL8gqIgoAdF2j7P3fU4lUhvZmg/viewform',
  socialLinks: [
    { label: 'Inspiria Official Website', url: 'https://inspiria.edu.in' },
    { label: 'School of Computer Application', url: 'https://inspiria.edu.in/degree-courses/school-of-computer-application/' },
  ],
};

export const CHARTER_RULES = [
  {
    rule: 'No individual member or faculty names on posters, banners, or promotional material',
    meaning: 'Names appear only on the Team page and in credits. Event pages, share images, and the public calendar carry no individual names.',
  },
  {
    rule: 'No post or announcement without prior approval, and only through Inspiria’s official channels',
    meaning: 'Every notice, event, and gallery album starts as Draft and goes live only after Faculty Advisor or Chair approval.',
  },
  {
    rule: 'Every event is listed on the Inspiria website, and registration uses the official facility',
    meaning: 'Each event page links directly to the official Inspiria listing and registration facility; the site’s form acts as a backup.',
  },
  {
    rule: 'No spending without Faculty Advisor and HOD approval',
    meaning: 'We prefer free tools and hosting. Any paid domain or service goes through the Treasurer for approval first.',
  },
  {
    rule: 'At least 3 events a semester and 6 a year',
    meaning: 'The club tracks events held and planned each semester to meet the charter minimum.',
  },
  {
    rule: 'Observance days: 15 Feb, 15 Aug, 3rd Saturday of September, 30 Nov',
    meaning: 'The public calendar marks these four observance days even when no separate event is scheduled.',
  },
  {
    rule: 'Secretary keeps the roster, calendar, and minutes; Publicity archives all material',
    meaning: 'Clear role ownership across the Executive Committee, Program, Publicity, and Nominating committees.',
  },
];

export const CLUB_STRUCTURE = [
  {
    group: 'Faculty Advisors & Observer',
    description: 'Faculty mentors from the School of Computer Science who guide club plans, review meeting minutes, and approve public content.',
  },
  {
    group: 'Executive Committee',
    description: 'Chair, Vice-Chair, Secretary, and Treasurer — meets at least once a month to coordinate events, finances, and records.',
  },
  {
    group: 'Committees (Program, Publicity, Nominating)',
    description: 'Program Committee designs workshops and challenges; Publicity Committee handles posters, notices, and gallery archives; Nominating Committee guides elections.',
  },
  {
    group: 'Year Advisors (3rd & 4th Year)',
    description: 'Connect senior batches with first- and second-year students across BCA, Data Science, AI/ML, and Cyber Security.',
  },
];

// Observance Days (must always appear on calendar even if no event is planned)
export const OBSERVANCE_DAYS = [
  { id: 'obs-1', month: 1, day: 15, label: 'Observance Day (15 Feb)', description: 'Club charter observance marker.' },
  { id: 'obs-2', month: 7, day: 15, label: 'Independence Day (15 Aug)', description: 'National observance day.' },
  { id: 'obs-3', rule: 'third-saturday-sep', month: 8, label: 'Software Freedom Day (3rd Sat of Sep)', description: 'Annual celebration of Free & Open Source Software.' },
  { id: 'obs-4', month: 10, day: 30, label: 'Observance Day (30 Nov)', description: 'Club charter observance marker.' },
];

export const FAQS = [
  {
    q: 'Who can join InCompute?',
    a: 'All students from the School of Computer Application / Computer Science (BCA, BSc Data Science, AI & ML, Cyber Security, Years 1 to 4) at Inspiria Knowledge Campus can join. School students (Classes 11 & 12) can also register for open events like the December School Hackathon.',
  },
  {
    q: 'How do I register for an event?',
    a: 'Each event page links to the Google Form or official registration facility supplied by the club. The website does not collect event registration details.',
  },
  {
    q: 'Do I get certificates for participating or volunteering?',
    a: 'Yes! Official participation and volunteer certificates are issued through the club and Faculty Coordinators after event attendance is verified.',
  },
  {
    q: 'How can I suggest a workshop, hackathon, or talk?',
    a: 'Head to the Get Involved page and use the "Bring one idea" form. Once reviewed by the Program Committee and Faculty Advisor, approved ideas appear on the Public Ideas Wall for students to vote on.',
  },
  {
    q: 'Why are member names not shown on event cards or posters?',
    a: 'Per the InCompute Charter, individual member and faculty names appear only on the Team page and in official credits—never on promotional posters, banners, or the public calendar.',
  },
];

// Computing Streams & Learning Ecosystem (Inspiria School of Computer Application reference)
export const COMPUTING_STREAMS = [
  {
    code: 'BCA',
    title: 'Bachelor of Computer Application',
    focus: 'Core software engineering, databases, full-stack web development, and cloud tooling.',
    tracks: ['Web Development', 'Developer Tools', 'InCode'],
  },
  {
    code: 'BSc Data Science',
    title: 'Data Science & Analytics',
    focus: 'Big data workflows, Python analytics, statistical modelling, and industry data talks.',
    tracks: ['Data Analytics', 'Webel IT Visit', 'Power BI'],
  },
  {
    code: 'AI & ML',
    title: 'Artificial Intelligence & Machine Learning',
    focus: 'Predictive modelling, NLP, applied machine learning labs, and technical workshops.',
    tracks: ['AI & ML', 'Python Labs', 'Guest Workshops'],
  },
  {
    code: 'Cyber Security',
    title: 'Cyber Security & Digital Forensics',
    focus: 'Network defense, ethical security testing, digital forensics, and awareness sessions.',
    tracks: ['Cyber Security', 'Crime Branch Lecture', 'Testing & QA'],
  },
];

export const CAMPUS_ECOSYSTEM = [
  {
    title: 'High-Speed Computing Labs',
    text: 'Dedicated on-campus computer labs (Labs 1–3) for live coding sprints, hackathons, and security simulations.',
  },
  {
    title: 'Google Workspace & GitHub',
    text: 'Cloud-first collaboration, shared calendar sheets, and Git "Merge to Main" workflows from day one.',
  },
  {
    title: 'Industry & Alumni Connect',
    text: 'Direct exposure through Webel IT Park visits, guest lectures, and BCA/Data Science alumni mentoring.',
  },
  {
    title: 'School Outreach (Classes 11–12)',
    text: 'Annual December School Hackathon welcoming Class 11 & 12 learners across Siliguri.',
  },
];

// Team Roster (Blueprint Section 4: Faculty, Executive Committee, Committees, Year Advisors)
// No personal email addresses or phone numbers are exposed on public profiles.
export const TEAM_DATA = [
  {
    id: 'tm-hod',
    name: 'Dr. Partha Sarathi Chakraborty',
    role: 'Faculty Advisor · Head of School',
    group: 'Faculty',
    course: 'School of Computer Science & Application',
    bio: 'Ph.D. CSE (IIT Patna), 17+ years teaching experience. Specialises in Cybersecurity, AI/ML, and NLP. Guides club charter alignment, academic scheduling, and official university approvals.',
    skills: ['Cybersecurity', 'AI/ML', 'NLP', 'Academic Governance'],
    photoConsent: true,
    photoUrl: '/team/dr-partha.jpg',
  },
  {
    id: 'tm-faculty-1',
    name: 'Mr. Jyotirmoi Biswakarma',
    role: 'Faculty Advisor · Assistant Professor',
    group: 'Faculty',
    course: 'School of Computer Application',
    bio: 'M.Sc. Computational Science (Data Science, BHU). Expertise in Python, Java, Web Development, and Data Analysis. Reviews technical event plans and lab allocations.',
    skills: ['Python', 'Java', 'Web Dev', 'Data Analysis'],
    photoConsent: true,
    photoUrl: '/team/mr-jyotirmoi.jpg',
  },
  {
    id: 'tm-observer',
    name: 'Mr. Aritra Dey',
    role: 'Faculty Observer',
    group: 'Faculty',
    course: 'School of Computer Science',
    bio: 'M.Tech/B.Tech Computer Science. Supports responsibility allocation, semester action plans, and student leadership reviews.',
    skills: ['Strategy', 'Leadership', 'Software Engineering'],
    photoConsent: true,
    photoUrl: '/team/mr-aritra.jpg',
  },
  {
    id: 'tm-chair',
    name: 'Bharati Roy',
    role: 'Chair · Executive Committee',
    group: 'Executive Committee',
    course: 'BSc Data Science',
    bio: 'Leads the club, chairs monthly Executive Committee meetings, and coordinates official content approvals with Faculty Advisors.',
    skills: ['Leadership', 'Data Science', 'Club Governance'],
    photoConsent: true,
  },
  {
    id: 'tm-vice-chair',
    name: 'Gareema Kumari Gupta',
    role: 'Vice-Chair · Executive Committee',
    group: 'Executive Committee',
    course: 'AI & ML',
    bio: 'Conceptualised the Styled CSS workshop and leads the 1–4 June Developer Tools workshop while supporting cross-committee coordination.',
    skills: ['AI & ML', 'CSS & UI', 'Developer Tools'],
    photoConsent: true,
  },
  {
    id: 'tm-secretary',
    name: 'Simple Agrawal',
    role: 'Secretary · Executive Committee',
    group: 'Executive Committee',
    course: 'AI & ML',
    bio: 'Issues official meeting minutes after Faculty Advisor review, maintains the single-source event calendar sheet, and keeps the club roster.',
    skills: ['Documentation', 'Calendar Ops', 'AI & ML'],
    photoConsent: true,
  },
  {
    id: 'tm-treasurer',
    name: 'Aman Kumar Ranjan',
    role: 'Treasurer · Executive Committee',
    group: 'Executive Committee',
    course: 'BCA',
    bio: 'Keeps the club’s financial records, champions zero-budget free tooling, and routes any paid service requests for Faculty Advisor & HOD approval.',
    skills: ['Financial Records', 'BCA', 'Resource Planning'],
    photoConsent: true,
  },
  {
    id: 'tm-prog-1',
    name: 'Arya Shree',
    role: 'Program Committee',
    group: 'Committees',
    course: 'BCA',
    bio: 'Conceptualised the Technical Hunt and serves as event owner for InCode (28–29 Jan 2027), shaping hands-on coding experiences.',
    skills: ['InCode Owner', 'Technical Hunt', 'Event Design'],
    photoConsent: true,
  },
  {
    id: 'tm-prog-2',
    name: 'Supratik Gope',
    role: 'Program Committee',
    group: 'Committees',
    course: 'BCA',
    bio: 'Lead for the 10 February coding challenge and coordinates problem-solving sprints and peer technical labs.',
    skills: ['Coding Challenge', 'Algorithms', 'Problem Solving'],
    photoConsent: true,
  },
  {
    id: 'tm-pub-1',
    name: 'Charu Rathi',
    role: 'Publicity Committee',
    group: 'Committees',
    course: 'AI & ML',
    bio: 'Designs charter-compliant posters and announcements while ensuring zero individual names appear on promotional banners.',
    skills: ['Posters', 'Announcements', 'Visual Design'],
    photoConsent: true,
  },
  {
    id: 'tm-pub-2',
    name: 'Rishikesh Kumar Shah',
    role: 'Publicity Committee',
    group: 'Committees',
    course: 'BCA',
    bio: 'Prepares event announcements, verifies student photo consent records, and archives club media in the Event Gallery.',
    skills: ['Publicity', 'Media Consent', 'Archiving'],
    photoConsent: true,
  },
  {
    id: 'tm-nom-1',
    name: 'Ayush Prasad',
    role: 'Nominating Committee',
    group: 'Committees',
    course: 'BCA',
    bio: 'Facilitates transparent office-bearer nominations and annual club elections in coordination with senior Year Advisors.',
    skills: ['Elections', 'Governance', 'Onboarding'],
    photoConsent: true,
  },
  {
    id: 'tm-nom-2',
    name: 'Kusum Singh',
    role: 'Nominating Committee',
    group: 'Committees',
    course: 'BCA',
    bio: 'Supports fair election procedures, committee role transitions, and member onboarding across semesters.',
    skills: ['Elections', 'Peer Review', 'Coordination'],
    photoConsent: true,
  },
  {
    id: 'tm-ya-3',
    name: 'Ridam Rabi Das',
    role: '3rd Year Advisor',
    group: 'Year Advisors',
    course: 'BCA · 3rd Year',
    bio: 'Serves as the direct link to the 3rd-year batch, mentoring junior students and coordinating technical volunteers.',
    skills: ['3rd Year Liaison', 'Mentoring', 'BCA'],
    photoConsent: true,
  },
  {
    id: 'tm-ya-4',
    name: 'Biplob Sinha',
    role: '4th Year Advisor',
    group: 'Year Advisors',
    course: 'BSc Data Science · 4th Year',
    bio: 'Connects the 4th-year batch with club leadership, guides annual club elections, and advises on career and capstone readiness.',
    skills: ['4th Year Liaison', 'Elections Guide', 'Data Science'],
    photoConsent: true,
  },
];
