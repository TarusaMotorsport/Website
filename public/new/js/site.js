/* ==========================================================================
   TARUSA MOTORSPORT · SITE PAGES CONTENT (About, Achievements, Team, Media, Support)
   --------------------------------------------------------------------------
   Copied from the current React site (src/data/aboutData.js, mediaData.js,
   AchievementsSection.jsx, CTASection.jsx, pages/Sponsor.jsx) so nothing is lost.
   Edit text here. Team members come from data/team.csv, photos from photos/.
   ========================================================================== */

export const contact = {
  email: "tarusacusat@gmail.com",
  phone: "+91 907 227 8931",
  phoneHref: "tel:+919072278931",
  instagram: "https://www.instagram.com/tarusamotorsport/",
  instagramHandle: "@tarusamotorsport",
  linkedin: "https://www.linkedin.com/company/tarusamotorsport/",
  footer: "© 2026 Tarusa Motorsports · School of Engineering, CUSAT",
};

export const about = {
  badge: "Est. 2017 · CUSAT",
  title: "Who we are",
  mission:
    "Tarusa Motorsport is CUSAT's official off-road racing team — a student-led engineering collective building and racing hydrogen-powered ATVs in the SAEINDIA Baja series. We exist to push the limits of clean mobility, hands-on engineering, and competitive motorsport.",
  stats: [
    { value: "2017", label: "Founded" },
    { value: "3×", label: "AIR 1 wins" },
    { value: "35+", label: "Active members" },
    { value: "H₂", label: "Hydrogen-powered" },
  ],
  story: [
    "Our journey began in 2017–18 when a group of CUSAT engineering students entered the student motorsports scene through SAE India Baja. From day one, we were driven by one thing: the thrill of building something real and racing it on rough terrain.",
    "Like many teams around the world, our progress was temporarily paused during the COVID-19 pandemic. In 2022, we regrouped with renewed determination and redefined our direction, transitioning from mBAJA (internal combustion) to eBAJA (electric) as we began exploring emerging technologies.",
    "Soon after, we took an even bigger step forward by entering the hydrogen BAJA category. In 2024, our efforts culminated in a major milestone when we secured All India Rank 1 in hBAJA, with our vehicle running on a CNG & petrol bi-fuel system — setting a new technological benchmark for our university.",
    "In 2025 we returned with an HCNG blend (hydrogen + CNG + petrol), earning AIR 7 overall and AIR 1 in both the Cost Event and the Statics Event. In 2026 we secured AIR 1 in the 3D Print Sync Event and AIR 3 in the Cost Event. Today, we're building our 2027 machine — a purpose-built hydrogen ATV engineered from the ground up, targeting our best competition performance yet.",
  ],
  hydrogenIntro:
    "When the world is debating whether to go electric or stick with fossil fuels, we made a different choice. Hydrogen gives us the performance of combustion with the sustainability of clean energy — and that's exactly the kind of engineering challenge we live for.",
  hydrogenSteps: [
    { title: "Hydrogen as fuel", text: "Our vehicle runs on hydrogen gas in a combustion engine — not a fuel cell. This keeps the system mechanically accessible while dramatically cutting carbon emissions." },
    { title: "Bi-fuel system", text: "We operate a bi-fuel system (hydrogen + petrol) as a backup and range extender. This means our vehicle can compete across a full Baja event without needing external hydrogen supply infrastructure." },
    { title: "Why not just EV?", text: "Electric Bajas exist. But hydrogen offers real-world applicability in remote terrain, faster refuel times, and system complexity that gives our team deeper engineering experience beyond just battery management." },
    { title: "Competition impact", text: "The SAEINDIA hBaja category is India's first student hydrogen motorsport competition class. We didn't just enter it — we won it. AIR 1 in 2024." },
  ],
  hydrogenAchievement:
    "AIR 1 — hBaja 2024 · AIR 1 Cost & Statics — hBaja 2025 · AIR 1 3D Print Sync — hBaja 2026. Three national rank-1 wins and counting.",
  activities: [
    { title: "Vehicle design & build", text: "End-to-end vehicle engineering — chassis, suspension, drivetrain, hydrogen fuel system, and safety systems. We build everything in-house." },
    { title: "National competitions", text: "We compete in SAEINDIA Baja events held across India, going up against top engineering colleges in design, performance, and endurance stages." },
    { title: "Hands-on engineering education", text: "Every student on the team gets real-world engineering experience — from CAD and FEA to welding, wiring, and competition track driving." },
    { title: "Sustainable mobility research", text: "We're actively advancing hydrogen combustion research in the Indian student engineering community." },
    { title: "Industry partnerships", text: "We collaborate with sponsors for material supply, technical mentorship, and real-world industry exposure for students." },
    { title: "Community & outreach", text: "Through Instagram, LinkedIn, workshops, and campus events, we share our journey and inspire future engineers." },
  ],
};

// Achievements (from data/achievements.csv on the main site). `year` links to that pit.
export const achievements = [
  { year: 2026, event: "SAEINDIA hBaja", result: "AIR 1 — 3D Print Sync · AIR 3 — Cost Event", rank: "AIR 1", highlight: true,
    text: "Secured AIR 1 in the 3D Print Sync Event and AIR 3 in the Cost Event — showcasing our strengths in advanced manufacturing and cost-effective vehicle development." },
  { year: 2025, event: "SAEINDIA hBaja", result: "AIR 7 Overall · AIR 1 — Cost & Statics Events", rank: "AIR 7",
    text: "Competed with a hydrogen–CNG–petrol bi-fuel (HCNG blend) system. Earned AIR 7 overall and AIR 1 in both the Cost Event and the Statics Event." },
  { year: 2024, event: "SAEINDIA hBaja", result: "All India Rank 1", rank: "AIR 1",
    text: "Entered the inaugural hydrogen ATV category and secured the top position nationally with a CNG & petrol bi-fuel system — a first for our university." },
  { year: 2022, event: "SAEINDIA eBaja (Virtual)", result: "Virtual Participation", rank: "eBaja",
    text: "Strategic comeback after COVID-19 pause. Pivoted from IC to electric powertrain." },
  { year: 2018, event: "SAEINDIA Baja / FMEA", result: "Debut Season", rank: "Debut", label: "2017–18",
    text: "Tarusa's first competition season. Made our presence felt in the student motorsport scene." },
];

export const media = {
  intro: "Behind the scenes, on the track, and everything in between. Follow our build journey.",
  // Photos are picked up automatically from photos/ (see Tarusa_Photos_Needed.xlsx).
  categories: { car: "Cars", track: "Competition", team: "Team", build: "Build", award: "Awards", extra: "More" },
  videos: [
    { title: "hBaja 2024 — Competition highlights", text: "Full event highlights from our AIR 1 run at SAEINDIA hBaja 2024.", url: "https://www.instagram.com/tarusamotorsport/" },
    { title: "2025 build teaser", text: "First look at our new hydrogen buggy build in progress.", url: "https://www.instagram.com/tarusamotorsport/" },
  ],
  // Add press articles here: { title, source, date, url }. Entries without a real url are hidden.
  press: [],
};

export const support = {
  title: "Support Tarusa Motorsports",
  intro: "Join hands with CUSAT's official off-road racing team. Your support drives innovation in sustainable mobility and empowers the next generation of engineers.",
  fundProgress: 43, // % of the build fund raised (shown as a progress bar)
  presets: [100, 500, 1000, 5000],
  upiBase: "upi://pay?pa=919072278931@federal&pn=ADARSH%20N&cu=INR&tn=Payment",
  razorpay: "https://pages.razorpay.com/contribute-to-tarusa",
  why: [
    { title: "Prime branding & visibility", text: "Your logo featured on our vehicle, team uniforms, and pit banners — ensuring maximum on-ground presence at major national competitions." },
    { title: "Digital & media promotion", text: "Get featured across our high-engagement social media campaigns, website, and team content — reaching a wide audience of students, tech enthusiasts, and industry professionals." },
    { title: "Exclusive networking access", text: "Connect directly with top student talent, industry leaders, and educators through events, workshops, and campus initiatives." },
    { title: "Access to CUSAT's talent pool", text: "Engage with the bright minds of CUSAT — future engineers, researchers, and changemakers ready to shape tomorrow." },
    { title: "Technical integration", text: "Showcase your technologies, tools, or components on a live racing vehicle. Get real-world feedback and visibility at national-level engineering events." },
    { title: "Brand growth & impact", text: "Associate your brand with innovation, sustainability, and youth empowerment. Create lasting impact in engineering education and motorsports." },
  ],
  tiers: [
    { title: "Title Sponsor", price: "5,00,000", benefits: ["Exclusive naming rights", "Prime logo placement on vehicle", "Featured in all media content", "VIP access to events", "Direct talent engagement"] },
    { title: "Gold Sponsor", price: "2,00,000", benefits: ["Large logo on vehicle", "Premium media coverage", "Event participation", "Team engagement sessions", "Technical collaboration"] },
    { title: "Silver Sponsor", price: "1,00,000", benefits: ["Logo on vehicle", "Social media features", "Event invitations", "Team updates", "Networking opportunities"] },
    { title: "Custom Package", benefits: ["Flexible engagement options", "Customized visibility plan", "Targeted collaboration", "Tailored benefits package", "Contact us to discuss"] },
  ],
  faq: [
    { q: "Is my contribution tax-deductible?", a: "As a student team, we are not GST registered. Contributions are not eligible for 80G tax deduction. All payments go through our Razorpay account registered under our Team Captain, Nadec Biju, on behalf of Tarusa Motorsports." },
    { q: "How are funds used?", a: "100% of contributions go directly to vehicle development — sourcing components (suspension, drivetrain, hydrogen system), manufacturing, tooling, and competition registration and travel." },
    { q: "How will I know my donation was used well?", a: "We document and share our build progress actively on Instagram (@tarusamotorsport) and LinkedIn. Sponsors and major contributors receive direct build updates from the team." },
    { q: "Can I sponsor specific components instead of donating cash?", a: "Absolutely. We welcome in-kind sponsorships — materials, components, tooling, or software. Contact us at tarusacusat@gmail.com to discuss." },
    { q: "What do corporate sponsors get?", a: "Logo placement on the vehicle, team uniforms, and pit banners. Featured social media coverage. VIP invitations to competitions. Talent networking sessions. See our corporate packages above." },
  ],
};

// "What's next" cards (from the home page of the current site)
export const nextSteps = [
  { title: "Support us", text: "Help us bring our hydrogen ATV to life. Every contribution goes directly into vehicle development.", cta: "Back our team", go: "#support", progress: true },
  { title: "Sponsor us", text: "Fuel the build. Every rupee goes directly to vehicle development.", cta: "Become a sponsor", go: "#support/corporate" },
  { title: "Follow the build", text: "Real-time updates on Instagram.", cta: "@tarusamotorsport", href: "https://www.instagram.com/tarusamotorsport/" },
  { title: "Connect with us", text: "For partnerships, sponsorship opportunities, and collaborations.", cta: "LinkedIn", href: "https://www.linkedin.com/company/tarusamotorsport/" },
];
