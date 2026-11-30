export const profile = {
  name: "Rahul Sourv",
  firstName: "Rahul",
  lastName: "Sourv",
  role: "Full-Stack Developer",
  location: "Kolkata, India",
  email: "rahulsourv@gmail.com",
  phone: "+91 97489 68609",
  phoneHref: "tel:+919748968609",
  linkedin: "https://www.linkedin.com/in/rahulsourv",
  github: "https://github.com/rahulsourv",
  resume: "/Rahul_Sourv_Resume.pdf",
  tagline:
    "Full-stack developer shipping web apps end to end: React and Next.js interfaces, Node and Express APIs, MongoDB and MySQL data, deployed on Vercel and Render.",
  summary:
    "B.Tech IT student with hands-on experience shipping responsive web apps with React.js, Node.js, Express, MongoDB and MySQL. I care about reusable component systems, clean REST APIs, JWT-secured flows and code that stays maintainable long after launch.",
  languages: ["English", "Hindi", "Bengali"],
};

export const stats = [
  { value: 150, suffix: "+", label: "LeetCode problems solved" },
  { value: 15, suffix: "+", label: "Reusable components in one build" },
  { value: 4, suffix: "", label: "Live products shipped" },
  { value: 2027, suffix: "", label: "B.Tech IT graduation", plain: true },
];

export const projects = [
  {
    id: "01",
    slug: "hv-nutrition",
    title: "HV Nutrition",
    type: "Supplement Store & QR Verification",
    role: "Full-Stack Developer",
    year: "2026",
    timeline: "Nov 2026",
    status: "Live in production",
    image: "/projects/v2/hv-cover.jpg",
    url: "https://hv-nutrition.vercel.app/",
    description:
      "A full-stack site for a client's whey protein brand: an animated Next.js storefront on top of an Express + MongoDB API with a JWT-secured admin, QR product verification and printable labels.",
    tech: ["Next.js", "Tailwind CSS", "GSAP", "Framer Motion", "Node.js", "Express", "MongoDB"],
    tagline: "A bold storefront for a client's protein brand, with a QR code on every tub that customers scan to check what they bought.",
    overview: [
      "HV Nutrition is a sports-nutrition brand from Uttarpara with its own whey protein tub. I built the brand's site end to end for the client: a magazine-style, motion-heavy storefront that showcases 16 products across five categories, plus the backend that runs the catalogue behind it.",
      "Every product variant gets a permanent QR code. Customers scan the label on the tub and land on a page that confirms the registered product. Behind the scenes, an admin dashboard manages categories and products, uploads images, prints QR labels and tracks scans.",
    ],
    stats: [
      { value: 16, suffix: "", label: "Products in the catalogue" },
      { value: 5, suffix: "", label: "Product categories" },
      { value: 3, suffix: "", label: "QR label formats (PNG, SVG, PDF)" },
      { value: 2, suffix: "", label: "Apps: storefront and REST API" },
    ],
    contributions: [
      "Designed and built the Next.js storefront: animated hero, category index, filterable shop, product pages and brand story, using GSAP, Framer Motion and Lenis smooth scrolling.",
      "Built the Express 5 + MongoDB REST API with JWT auth, role-based admin routes, Zod validation, rate limiting and Cloudinary image uploads.",
      "Implemented a permanent QR identity per product with a public verification page, scan analytics and printable PNG, SVG and PDF labels, then deployed the frontend on Vercel and the API on Render.",
    ],
    features: [
      { title: "Animated storefront", text: "Oversized type, a floating hero tub and scroll-driven sections built with GSAP and Framer Motion." },
      { title: "Shop with filters", text: "Filter by category and maximum price, and sort by price or newest, across 16 products." },
      { title: "QR verification", text: "Scanning the label on a tub opens a public page that confirms the registered product and its details." },
      { title: "Admin dashboard", text: "Secure sign-in to manage categories and products, upload images, and edit nutrition info and prices." },
      { title: "Printable labels", text: "Download QR codes as PNG or SVG, or export A4 PDF label sheets for many products at once." },
      { title: "Scan analytics", text: "Daily scans, top-scanned products and a full scan history, without storing raw IP addresses." },
    ],
    gallery: [
      { src: "/projects/v2/hv-tub.jpg", path: "/", caption: "The tub: a scroll-driven nutrition breakdown" },
      { src: "/projects/v2/hv-shop.jpg", path: "/shop", caption: "Shop with category and price filters" },
      { src: "/projects/v2/hv-product.jpg", path: "/products/hv-nutrition-whey-protein-chocolate-1kg", caption: "Product page for HV Whey Protein" },
      { src: "/projects/v2/hv-categories.jpg", path: "/", caption: "Shop-by-category index with live counts" },
      { src: "/projects/v2/hv-verified.jpg", path: "/verified", caption: "Verified: FSSAI registration and how to check it" },
    ],
    mobile: "/projects/hv-mobile.png",
    stack: [
      { name: "Next.js", use: "App Router storefront, product pages and admin views" },
      { name: "Tailwind CSS", use: "Brand system and responsive layouts" },
      { name: "GSAP + Framer Motion", use: "Scroll-driven scenes, hero motion and micro-interactions" },
      { name: "Node.js + Express", use: "REST API for catalogue, auth, QR codes and analytics" },
      { name: "MongoDB", use: "Products, categories, QR identities and scan history" },
      { name: "JWT + Zod", use: "Admin authentication and request validation" },
      { name: "Vercel + Render", use: "Frontend and API hosting" },
    ],
  },
  {
    id: "02",
    slug: "hexa-global-placement",
    title: "Hexa Global Placement",
    type: "Hospitality Recruitment Platform",
    role: "Lead Developer",
    year: "2026",
    timeline: "Jul — Nov 2026",
    status: "Live in production",
    image: "/projects/v2/hexa-cover.jpg",
    url: "https://www.hexaglobalplacement.com/",
    description:
      "A React platform showcasing international hospitality careers. 15+ reusable Tailwind components, interactive navigation and application-focused flows, tuned for every screen size and shipped to production on Vercel.",
    tech: ["React.js", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
    tagline: "A recruitment platform that takes candidates from their first click to an international career.",
    overview: [
      "Hexa Global Placement is a recruitment and placement institution that connects candidates with hospitality, vocational and internship opportunities across Europe, the Gulf and the United States. As Lead Developer I built its web platform end to end, with a modular, component-based React frontend that presents programs, services and destinations and guides every visitor toward applying.",
      "The site had to feel premium and trustworthy while carrying a lot of information: 12+ destination countries, per-country program brochures, services, and legal pages. I focused on a clear hierarchy, reusable layouts and fast, responsive pages so candidates always know where to go next.",
    ],
    stats: [
      { value: 15, suffix: "+", label: "Reusable React components" },
      { value: 12, suffix: "+", label: "Destination countries showcased" },
      { value: 3, suffix: "", label: "Program tracks" },
      { value: 3, suffix: "", label: "Breakpoints tuned (desktop, tablet, mobile)" },
    ],
    contributions: [
      "Developed a React platform that showcases international hospitality career and placement opportunities, built on a modular, component-based frontend.",
      "Designed 15+ reusable React components with Tailwind CSS and implemented interactive navigation and application-focused user flows.",
      "Optimised responsive layouts for desktop, tablet and mobile, and deployed the production application on Vercel.",
    ],
    features: [
      { title: "Programs catalogue", text: "Internship, placement and work & study tracks, with a downloadable brochure for each destination country." },
      { title: "Services hub", text: "Visa assistance, documentation, interview prep and employer coordination, each explained on its own page." },
      { title: "Apply-first flows", text: "Persistent Apply Now actions and a registration section, so every page leads toward an application." },
      { title: "Trust signals", text: "Partner brands, placement stats, testimonials and full legal pages (privacy, terms, refund and disclaimer)." },
      { title: "Component system", text: "Cards, pills, stat blocks and section shells reused across every route for a consistent look." },
      { title: "Responsive by default", text: "Layouts tuned for three breakpoints, with a collapsible mobile navigation." },
    ],
    gallery: [
      { src: "/projects/v2/hexa-expertise.jpg", path: "/", caption: "Expertise: matching, documentation and onboarding" },
      { src: "/projects/v2/hexa-programs-cards.jpg", path: "/", caption: "Placement programs by destination" },
      { src: "/projects/v2/hexa-services.jpg", path: "/services", caption: "Services: visa assistance by type" },
      { src: "/projects/v2/hexa-work-study.jpg", path: "/programs/swp", caption: "Work & Study vocational programs" },
    ],
    mobile: "/projects/hexa-mobile.png",
    stack: [
      { name: "React.js", use: "Component-based UI and page routing" },
      { name: "Tailwind CSS", use: "Design tokens, reusable components and responsive layouts" },
      { name: "Node.js + Express", use: "Backend services and REST endpoints" },
      { name: "MongoDB", use: "Data storage" },
      { name: "Vercel", use: "Production hosting and deployments" },
    ],
  },
  {
    id: "03",
    slug: "imeet-2026",
    title: "iMeet 2026",
    type: "Departmental Fest Website",
    role: "Tech Lead",
    year: "2026",
    timeline: "Nov 2026 — Present",
    status: "In progress",
    image: "/projects/v2/imeet-cover.jpg",
    url: "https://imeet-1.vercel.app/",
    description:
      "Leading the tech team for RCCIIT's IT fest. I built the landing page and the complete frontend with React, Tailwind and Framer Motion, and fixed backend issues found in production.",
    tech: ["React.js", "Tailwind CSS", "Framer Motion", "JavaScript"],
    tagline: "The online home of IMEET 2026, the IT department's annual tech fest at RCCIIT, Kolkata.",
    overview: [
      "IMEET is the annual technical fest of the Department of Information Technology at RCC Institute of Information Technology, held on 19–20 November 2026. As Tech Lead I coordinate the technical development of the fest website, and I built the landing page and the complete frontend myself.",
      "The site is staged like a cinematic, Japanese-inspired world around the theme Inspire · Innovate · Impact. It has an illustrated hero, a live countdown, 13 events across four categories, and team, gallery and partner pages, with Framer Motion animation throughout.",
    ],
    stats: [
      { value: 13, suffix: "", label: "Events listed" },
      { value: 4, suffix: "", label: "Event categories" },
      { value: 2, suffix: "", label: "Fest days" },
      { value: 100, suffix: "%", label: "Frontend built by me" },
    ],
    contributions: [
      "Serving as Tech Lead for the departmental fest and coordinating the technical development of the website.",
      "Developed the landing page and the complete frontend with JavaScript, React.js, Tailwind CSS and Framer Motion.",
      "Found and resolved backend issues that surfaced in production.",
    ],
    features: [
      { title: "Cinematic landing", text: "Illustrated hero, falling petals, a looping theme marquee and scroll-driven scenes." },
      { title: "Live countdown", text: "Counts down to the opening on 19 November in Kolkata time (IST)." },
      { title: "Events by category", text: "Technical, non-technical, gaming and creative events, each with its own detail page." },
      { title: "Organising team", text: "Faculty mentors and student committees, filterable by department." },
      { title: "Gallery archive", text: "A visual record of the fest, alongside partner and contact pages." },
      { title: "Ambient sound", text: "An optional soundtrack with a mute toggle that stays on screen." },
    ],
    gallery: [
      { src: "/projects/v2/imeet-categories.jpg", path: "/events", caption: "Events by category" },
      { src: "/projects/v2/imeet-about.jpg", path: "/", caption: "About the fest" },
      { src: "/projects/v2/imeet-ribbons.jpg", path: "/", caption: "Theme ribbons: Inspire · Innovate · Impact" },
      { src: "/projects/v2/imeet-arena.jpg", path: "/events", caption: "The Arena: events landing" },
    ],
    mobile: "/projects/imeet-mobile.png",
    stack: [
      { name: "React.js", use: "Page structure, routing and stateful UI such as the countdown and filters" },
      { name: "Tailwind CSS", use: "Theming and responsive layout" },
      { name: "Framer Motion", use: "Entrance animations, scroll scenes and micro-interactions" },
      { name: "JavaScript", use: "Interaction logic and production bug fixes" },
      { name: "Vercel", use: "Hosting and preview deployments" },
    ],
  },
  {
    id: "04",
    slug: "daymark",
    title: "Daymark",
    type: "Digital Journal Web App",
    role: "Lead / Frontend Developer",
    year: "2026",
    timeline: "Aug 2026",
    status: "Live",
    image: "/projects/daymark-dashboard.png",
    url: "https://journal-app-uby1.vercel.app/login",
    description:
      "A full-stack journal for writing something worth remembering. Create, view, edit and manage entries through REST APIs backed by MongoDB, with 10+ reusable UI components.",
    tech: ["React.js", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
    tagline: "A journal for writing something worth remembering, one page a day.",
    overview: [
      "Daymark is a full-stack digital journal. Each day you get a prompt, write an entry and build a streak, and writing today's entry unlocks your friends' days, which turns journaling into a quiet social ritual.",
      "I led the build and owned the frontend. I wrote REST APIs on Node and Express for creating, viewing, editing and managing entries, connected them to MongoDB for persistent storage, and composed the interface from 10+ reusable UI components.",
    ],
    stats: [
      { value: 10, suffix: "+", label: "Reusable UI components" },
      { value: 7, suffix: "", label: "App sections" },
      { value: 4, suffix: "", label: "CRUD operations on entries" },
      { value: 2, suffix: "", label: "Themes (light and dark)" },
    ],
    contributions: [
      "Built a responsive full-stack journal application with React, Node.js, Express and MongoDB, supporting create, view, edit and manage workflows.",
      "Developed REST APIs for journal data and connected the frontend to backend services and MongoDB for persistent storage and retrieval.",
      "Created 10+ reusable UI components with an emphasis on maintainability and usability, and deployed the application on Vercel.",
    ],
    features: [
      { title: "Daily ritual", text: "A fresh prompt every day. Today stays unmarked until you write, and writing unlocks your friends' entries." },
      { title: "Rich-text editor", text: "Headings, lists, quotes, code, links, undo and redo, a live word count and a keyboard shortcut to save." },
      { title: "Streak tracker", text: "A weekly momentum grid that rewards showing up every day." },
      { title: "Social layer", text: "Friends, requests, messages and a discover feed, with a visibility setting on every entry." },
      { title: "Secure accounts", text: "Username and password sign-in, protected routes and per-user data." },
      { title: "Light and dark themes", text: "A theme toggle, plus a bottom tab bar on mobile." },
    ],
    gallery: [
      { src: "/projects/v2/daymark-login.jpg", path: "/login", caption: "Entrance: sign in or create an account" },
      { src: "/projects/daymark-write.png", path: "/journal/write", caption: "The writing editor, which opens on 'Dear today,'" },
    ],
    mobile: "/projects/daymark-mobile.png",
    stack: [
      { name: "React.js", use: "Single-page app, views and the editor UI" },
      { name: "Node.js + Express", use: "REST API for entries, users and the social features" },
      { name: "MongoDB", use: "Persistent storage for entries and relationships" },
      { name: "Tailwind CSS", use: "Component styling and the light and dark themes" },
      { name: "GitHub + Vercel", use: "Version control and deployment" },
    ],
  },
];

export const getProject = (slug) => projects.find((p) => p.slug === slug);
export const getNextProject = (slug) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};

export const journey = [
  {
    period: "Nov 2026",
    role: "Full-Stack Developer",
    org: "HV Nutrition · Client project",
    note: "Built a protein brand's storefront and its Express + MongoDB backend with QR product verification.",
    image: "/projects/v2/hv-cover.jpg",
  },
  {
    period: "Nov 2026 — Now",
    role: "Tech Lead",
    org: "iMeet · RCC Institute of IT",
    note: "Coordinating development of the departmental fest website and owning the entire frontend.",
    image: "/projects/v2/imeet-cover.jpg",
  },
  {
    period: "Jul — Nov 2026",
    role: "Lead Developer",
    org: "Hexa Global Placement",
    note: "Built a component-driven recruitment platform from scratch and deployed it to production.",
    image: "/projects/v2/hexa-cover.jpg",
  },
  {
    period: "Aug 2026",
    role: "Lead / Frontend Developer",
    org: "Daymark",
    note: "Designed and shipped a full-stack journaling app with REST APIs and persistent storage.",
    image: "/projects/daymark-dashboard.png",
  },
  {
    period: "2023 — 2027",
    role: "B.Tech, Information Technology",
    org: "RCC Institute of Information Technology",
    note: "DSA, Algorithm Design, OOD, Operating Systems, DBMS, Software Engineering.",
    image: null,
  },
];

export const toolkit = [
  {
    title: "Frontend",
    items: [
      "React.js",
      "JavaScript (ES6+)",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Framer Motion",
      "Responsive Design",
      "Component Architecture",
    ],
  },
  {
    title: "Backend",
    items: ["Node.js", "Express.js", "REST APIs", "CRUD Operations", "Frontend ↔ Backend Integration"],
  },
  { title: "Databases", items: ["MongoDB", "MySQL", "SQL", "Database Integration"] },
  {
    title: "Auth & Security",
    items: ["JWT Authentication", "Bcrypt Hashing", "Protected Routes", "Authorization", "Input Validation"],
  },
  {
    title: "APIs & Tools",
    items: ["Postman", "Third-party APIs", "Git", "GitHub", "VS Code", "npm", "Vercel"],
  },
  {
    title: "Core CS",
    items: ["Java", "Data Structures & Algorithms", "OOP", "Operating Systems", "DBMS", "Complexity Analysis"],
  },
];

export const marqueeA = [
  "React.js",
  "JavaScript",
  "Tailwind CSS",
  "Framer Motion",
  "GSAP",
  "Next.js",
  "Responsive UI",
];

export const marqueeB = [
  "Node.js",
  "Express",
  "MongoDB",
  "MySQL",
  "REST APIs",
  "JWT Auth",
  "Vercel",
];
