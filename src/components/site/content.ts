import logoAsset from "@/assets/cerebrexia-crowned-logo.png.asset.json";
import wordmarkAsset from "@/assets/cerebrexia-27-transparent.png.asset.json";
import portraitAsset from "@/assets/crowned-portrait.png.asset.json";
import sceneAsset from "@/assets/royal-festival-scene.png.asset.json";

import { legacyImage } from "./legacy-images";

export const images = {
  oldLogo: legacyImage("logo-vVsmndta.webp"),
  logo: logoAsset.url,
  wordmark: wordmarkAsset.url,
  heroPoster: sceneAsset.url,
  cyberHero: portraitAsset.url,
  eventsPoster: legacyImage("events-section-poster.webp"),
  titleSponsor: legacyImage("title_sponsor-BewLCF_Z.webp"),
  powerSponsor: legacyImage("power_sponsor-DhoMhkFR.webp"),
};

const g = (n: string) => legacyImage(`${n}.webp`);
export const galleryRowA = [
  "g01-Puze_vxi", "g32-U8yUkF83", "g33-BnJO5UA7", "g05-CYQaG6el", "g10-BlPMMCLY", "g13-C9fn-gxd",
  "g15-BZE6fbOB", "g14-B9oH5cEH", "g23-DdtIvE0x", "g30-DOdAcsa5", "g02-Bb6JTWXY", "g09-Cj-fKOF-", "g12-Cn3bIqMs",
].map(g);
export const galleryRowB = [
  "g25-D_5nyNa8", "g06-C61XLtud", "g07-CjK3DXu4", "g08-BcMbYUZg", "g11-B2Hn48N_", "g16-B4naO0GL", "g17-Cb4D2O85",
  "g18-VvkMlJ4j", "g19-UpjC_J_s", "g20-Bzil5Kt7", "g22-Cjw0S2bm", "g26-XjoCsw__", "g27-BWK5FGsh", "g29-BNroNaMv",
].map(g);

export const eventCategories = ["Academic", "Literary", "Sports", "Cultural", "Art"] as const;
export type EventCategory = (typeof eventCategories)[number];

export const eventFilters = ["All Cases", ...eventCategories] as const;
export type EventFilter = (typeof eventFilters)[number];

export type FestivalEvent = { emoji: string; title: string; cat: EventCategory; img: string };

// `img` starts as the asset slug on the original site and becomes a full URL below.
const eventList: FestivalEvent[] = [
  { emoji: "🩺", title: "Basic Life Support Workshop", cat: "Academic", img: "basic-life-support-BqpYUt4X" },
  { emoji: "🪡", title: "Suture Workshop", cat: "Academic", img: "suture-DleF0Tgd" },
  { emoji: "📝", title: "Preclinical Quiz", cat: "Academic", img: "preclinical-quiz-Cvpproow" },
  { emoji: "🔬", title: "Paraclinical Quiz", cat: "Academic", img: "paraclinical-quiz-Byk28L_g" },
  { emoji: "🏥", title: "Clinical Quiz", cat: "Academic", img: "clinical-quiz-BeZOx9J-" },
  { emoji: "📋", title: "Case Presentation", cat: "Academic", img: "case-presentation-C6pi0RR-" },
  { emoji: "🗣️", title: "Agora (Debate)", cat: "Literary", img: "agora-WcUPW4YH" },
  { emoji: "✒️", title: "Hridaya (Poetry, Shayari & Elocution)", cat: "Literary", img: "hridaya-7riWKUTq" },
  { emoji: "🐝", title: "Spell Bee", cat: "Literary", img: "spell-bee-Bt2LqG2T" },
  { emoji: "🧩", title: "Cryptic Crossword", cat: "Literary", img: "cryptic-crossword-DRzIzLkR" },
  { emoji: "🎼", title: "Medimelody (Song se Syndrome)", cat: "Literary", img: "medimelody-BnwI1s8O" },
  { emoji: "🍿", title: "Pop-Culture Quiz", cat: "Literary", img: "pop-culture-quiz-D5yY6Pf1" },
  { emoji: "🧠", title: "General Quiz", cat: "Literary", img: "general-quiz-BmSpTQ6l" },
  { emoji: "🏏", title: "Cricket", cat: "Sports", img: "cricket-UZgSS_ou" },
  { emoji: "⚽", title: "Football", cat: "Sports", img: "football-DuFFy9Fv" },
  { emoji: "🏐", title: "Volleyball", cat: "Sports", img: "volleyball-CSJSzB4_" },
  { emoji: "🏸", title: "Badminton", cat: "Sports", img: "badminton-CsxZ-xIX" },
  { emoji: "🤼", title: "Kabaddi", cat: "Sports", img: "kabaddi-DSqeyAg-" },
  { emoji: "🪢", title: "Tug of War", cat: "Sports", img: "tug-of-war-Bm9VdGxu" },
  { emoji: "♟️", title: "Chess", cat: "Sports", img: "chess-K27DRmY_" },
  { emoji: "🏓", title: "Table Tennis", cat: "Sports", img: "table-tennis-DZVNQLGa" },
  { emoji: "🎯", title: "Carrom", cat: "Sports", img: "carrom-0BGdlbwO" },
  { emoji: "🏃", title: "Athletics", cat: "Sports", img: "athletics-Cacq4IjB" },
  { emoji: "🧩", title: "Rubik's Mania", cat: "Sports", img: "rubiks-mania-pUCtAooK" },
  { emoji: "⚾", title: "Mix Cricket", cat: "Sports", img: "mix-cricket-B2VLaKMy" },
  { emoji: "🎮", title: "BGMI", cat: "Sports", img: "bgmi-CEUD0Vtg" },
  { emoji: "🏃‍♂️", title: "Kho Kho", cat: "Sports", img: "kho-kho-CrZ5mndW" },
  { emoji: "🎤", title: "Swarmay (Singing)", cat: "Cultural", img: "swarmay-DoGbZvMi" },
  { emoji: "💃", title: "Flamenco (Dancing)", cat: "Cultural", img: "flamenco-CeHhgIE1" },
  { emoji: "🎥", title: "Cinematica (Film Making)", cat: "Cultural", img: "cinematica-CMkKFjZD" },
  { emoji: "🎭", title: "Abhinay", cat: "Cultural", img: "abhinay-yYDTeZ6a" },
  { emoji: "📸", title: "Nazariya (Photography)", cat: "Cultural", img: "nazariya-CoSIrmUq" },
  { emoji: "🌟", title: "Got Talent", cat: "Cultural", img: "got-talent-rBGBxN2I" },
  { emoji: "😂", title: "MemeCentral (Meme Competition)", cat: "Cultural", img: "memecentral-DclJRndt" },
  { emoji: "🎬", title: "Stardust (Bollywood Recreation)", cat: "Cultural", img: "stardust-BkgRigyy" },
  { emoji: "🎭", title: "Dharohar (Folklore)", cat: "Cultural", img: "dharohar-CmssBcYH" },
  { emoji: "👗", title: "Venust (Fashion Show)", cat: "Cultural", img: "venust-Bs8bQJUE" },
  { emoji: "👑", title: "The Desi Soiree!! (Prom Night 27)", cat: "Cultural", img: "prom-night-iip4Ugoy" },
  { emoji: "🎨", title: "Chitraganga (Painting)", cat: "Art", img: "chitraganga-DG-fowUh" },
  { emoji: "🖍️", title: "Doodle Dreams (Doodle Art)", cat: "Art", img: "doodle-dreams-DFycAqSN" },
  { emoji: "🏺", title: "Sculpture Spectacle (Clay Art)", cat: "Art", img: "sculpture-spectacle-B8QK0BGL" },
  { emoji: "✒️", title: "Tattoo Titans (Tattoo Art)", cat: "Art", img: "tattoo-titans-BggJNZIP" },
  { emoji: "🌿", title: "Mehendi Delights (Mehendi)", cat: "Art", img: "mehendi-delights-JKGArSB4" },
  { emoji: "🌸", title: "Aripan (Rangoli)", cat: "Art", img: "aripan-HjkA7cCO" },
  { emoji: "♻️", title: "Recycled Wonders (Waste Art)", cat: "Art", img: "recycled-wonders-CshDDjoe" },
  { emoji: "💻", title: "Cyber-Creation (Digital Art)", cat: "Art", img: "cyber-creation-CiNlLKAC" },
  { emoji: "👕", title: "Tee-Splash (T-Shirt Painting)", cat: "Art", img: "tee-splash-CLVfCo16" },
  { emoji: "🎭", title: "Magic Mask (Face Painting)", cat: "Art", img: "magic-mask-nL1vCtpg" },
  { emoji: "🫀", title: "Anatomical Body Painting", cat: "Art", img: "anatomical-body-painting-ChgsqEMg" },
];

export const events: FestivalEvent[] = eventList.map((e) => ({ ...e, img: g(e.img) }));

export const stats = [
  { value: 11, suffix: "ordinal", label: "Edition" },
  { value: 100, suffix: "+", label: "Colleges Invited" },
  { value: 70, suffix: "+", label: "Total Events" },
  { value: 6, suffix: "", label: "Categories" },
];

export const faqs = [
  { q: "When will CEREBREXIA take place?", a: "CEREBREXIA 2027 takes place at IGIMS Patna — dates revealing soon. Schedule updates will be published on the official website and social-media channels." },
  { q: "How can I register?", a: "Sign in with Google, complete your CEREBREXIA profile, confirm the participant mobile number, then build your registration with Basic Registration (BR), individual events, or both." },
  { q: "Is there a participation fee?", a: "Basic Registration (BR) costs ₹2,000. Individual competitions or workshops may be selected alongside or with Basic Registration (BR)." },
  { q: "Can participants enter multiple events?", a: "Yes, participants may register for multiple eligible events, subject to schedule availability and individual event rules." },
  { q: "Who can participate?", a: "Participation is generally open to students currently enrolled in recognized colleges or universities. Individual events may have additional eligibility rules." },
  { q: "Will participants receive certificates?", a: "Certificates may be issued to eligible participants and winners according to the rules of each event." },
  { q: "Is accommodation available?", a: "A confirmed Delegate Registration makes the user eligible to apply for accommodation. Accommodation is separately charged, subject to availability and not guaranteed." },
  { q: "Are Pronites included with Basic Registration (BR)?", a: "Opening Night, Star Night, Pro Night and Grand Finale Night are included with Basic Registration (BR). Event-only registration covers only the selected competitions or workshops and does not automatically include Pronite admission. Entry requires an active personal QR credential and valid identity card and remains subject to security checks and venue capacity." },
];

export const about = {
  directorPhoto: legacyImage("director_photo-BivuYAuU.webp"),
  campusImage: legacyImage("campus_blueprint-Cf2SMJd9.webp"),
  intro:
    "CEREBREXIA is the annual socio-cultural and academic festival of the Indira Gandhi Institute of Medical Sciences, Patna — an autonomous institute of the Government of Bihar founded in 1983 and spread across a 131-acre campus at Sheikhpura. Since its first formal edition in 2017, the fest has brought together medical and non-medical students through academics, culture, sport and creative competition.",
  message:
    "It is a matter of great pride and privilege to welcome you all to Cerebrexia '27. Over the years, this festival has grown into a symbol of our vibrant campus life, blending rigorous academics with extraordinary cultural and sports talents. I invite every student to participate, explore their potential, and make memories that will last a lifetime.",
  facts: [
    { label: "Established", value: "19 November 1983" },
    { label: "Campus", value: "131 acres, Sheikhpura, Patna" },
    { label: "Hospital", value: "≈1,070 beds" },
    { label: "MBBS Seats", value: "150 per year" },
    { label: "Governance", value: "Autonomous — Government of Bihar" },
    { label: "Fest Dates", value: "Dates revealing soon" },
  ],
};

export const pronites = [
  { tag: "Opening Night", day: "Pronite 1", date: "Date revealing soon", title: "The Gates Open", act: "Bollywood singer + DJ", img: legacyImage("bands-BHGXiM__.webp"), text: "The fest begins the way every good story should — loud. A Bollywood singer takes the stage, and a DJ keeps the crowd going." },
  { tag: "Star Night", day: "Pronite 2", date: "Date revealing soon", title: "The Marquee Evening", act: "Bollywood singer + Fashion show", img: legacyImage("concert-CknUyxJG.webp"), text: "The biggest evening of the fest, split into two signature acts: live Bollywood music first, followed by the grand Fashion Show." },
  { tag: "Pro Night", day: "Pronite 3", date: "Date revealing soon", title: "The Final Stretch", act: "Bollywood singer + DJ", img: legacyImage("dance-CTM6YDH_.webp"), text: "One last Bollywood singer performance and a DJ-led close, before the grand finale." },
  { tag: "Grand Finale Night", day: "Pronite 4", date: "Date revealing soon", title: "The Last Signal", act: "Bollywood singer + DJ", img: legacyImage("g01-Puze_vxi.webp"), text: "The closing night of the month-long fest — one final headline set before Cerebrexia '27 becomes next year's memory." },
];

export const accommodation = {
  boys: ["24×7 security and CCTV-monitored hostel premises", "Purified drinking water", "Well-maintained washrooms with daily housekeeping", "Common area for relaxation & interaction", "High-speed Wi-Fi access", "On-campus medical support available round the clock", "Vegetarian and non-vegetarian meals in the designated mess area. Meal schedule shared during registration."],
  girls: ["Safe, clean, and furnished rooms", "24×7 female security personnel & CCTV surveillance", "Purified drinking water", "Well-maintained washrooms with daily housekeeping", "High-speed Wi-Fi access", "On-campus medical support available round the clock", "Vegetarian and non-vegetarian meals in the designated mess area. Meal schedule shared during registration."],
  rules: ["A Basic Registration (BR) pass is mandatory for accommodation; no accommodation will be provided without availing Basic Registration.", "All residents must carry their college ID card or Aadhaar card at all times.", "Maintain hostel decorum and cleanliness.", "No late-night entry/exit without prior permission.", "Participants are responsible for their personal belongings."],
  contacts: [
    { name: "Ankit Kumar", role: "Accommodation coordinator", phone: "8405060345" },
    { name: "Mritunjay", role: "Accommodation coordinator", phone: "7903660938" },
    { name: "Swati Singh", role: "Accommodation coordinator (girls)", phone: "6200337540" },
  ],
};

export const contact = {
  email: "cerebrexia26igims@gmail.com",
  whatsapp: [
    { name: "Divyansh", phone: "+91 82717 91542" },
    { name: "Veer", phone: "+91 91281 87476" },
  ],
  address: "IGIMS, Sheikhpura, Patna – 800014",
  instagram: "@igimsfest",
};

export const policies = [
  {
    id: "terms", title: "Terms & Conditions", tag: "Legal Agreement",
    points: [
      ["Introduction & Scope", "By creating an account, registering for events, or making payment on this portal, you agree to comply with and be bound by these terms. If you disagree with any part of these terms, please do not use this portal or register for the festival."],
      ["Delegate Eligibility & Identity", "Participation is open to bonafide undergraduate and postgraduate students from recognized colleges, universities, and medical institutes. Carry your original College ID and a valid Government photo ID (Aadhaar, Driving Licence or Passport) at all times. Fraudulent credentials result in immediate disqualification and forfeiture of fees."],
      ["Basic Registration (BR) & Access", "Basic Registration (BR) (₹2,000) confers a personal, non-transferable licence to enter the festival grounds and attend the Pronites. The digital QR credential cannot be transferred, resold, or exchanged. Wristbands must remain intact for the festival's duration."],
      ["Campus Discipline", "Alcohol, narcotics, contraband or weapons are strictly forbidden. Ragging, altercations, harassment, vandalism or unauthorized entry into hospital areas lead to police reporting and expulsion. The committee and campus security may refuse entry or evict anyone violating safety protocols."],
      ["Event Rules & Jury", "Rules for all 70+ events are in the official rulebooks. Decisions of judges, coordinators and juries are final. No appeals are entertained once results are declared."],
      ["Media Consent", "Participants grant IGIMS and the Cerebrexia organizing body a non-exclusive, royalty-free licence to photograph, film and broadcast their performances and likeness on official channels."],
      ["Limitation of Liability", "Participants are responsible for their belongings. IGIMS and the festival committee bear no liability for personal losses, theft, accidental injuries, or delays from unforeseen weather or civic emergencies."],
      ["Governing Law", "These terms are governed by the laws of India, with jurisdiction in Patna, Bihar."],
    ],
  },
  {
    id: "privacy", title: "Privacy Policy", tag: "Data Protection",
    points: [
      ["Our Commitment", "The Cerebrexia '27 Organising Committee at IGIMS respects your privacy. This policy details what we collect, how we store it, and how we protect it."],
      ["Information We Collect", "Identity and contact data, institutional data, event selections, sign-in data and payment identifiers — only what is needed to register you and issue credentials."],
      ["Payment Security", "We do NOT store or process your banking passwords, card CVVs, or UPI PINs. Payments are handled by Razorpay Software Private Limited."],
      ["How We Use It", "To generate QR festival credentials, enrol you in events, send schedule changes, alerts, winner notices and receipts, and verify hostel rosters and security checkpoints."],
      ["Zero Data-Selling", "We never sell your data. It is shared only with authorized IGIMS Fest Committee members, campus security, and authorities when required by law."],
      ["Grievances", "For privacy questions or corrections, write to cerebrexia26igims@gmail.com."],
    ],
  },
  {
    id: "refunds", title: "Refund & Cancellation", tag: "Payments & Refunds",
    points: [
      ["Summary", "All festival registration fees and accommodation charges are non-refundable once payment is completed. Accidental duplicate deductions are reversed automatically within 5 to 7 business days."],
      ["Duplicate Payments", "Razorpay's automated reconciliation typically detects duplicate charges and refunds the excess within 5 to 7 business days."],
      ["Reporting a Discrepancy", "If you were debited but your status isn't confirmed within 24 hours, email cerebrexia26igims@gmail.com with subject \"[Payment Discrepancy] – Your Registered Email\", including your name, email, payment ID, UTR/RRN, date and time, and a screenshot of the debit."],
      ["Force Majeure", "If the fest is cancelled entirely due to circumstances beyond IGIMS's control, the management will announce a resolution regarding partial refunds or transfer to rescheduled dates."],
      ["Disqualification", "Participants evicted or disqualified for misconduct forfeit all fees and accommodation rights with no refund."],
    ],
  },
  {
    id: "pricing", title: "Pricing & Delivery", tag: "Registration Fulfillment",
    points: [
      ["Fee Schedule", "Basic Registration (BR): ₹2,000 — admission to the Pronites and festival credential kit. Hostel Accommodation (optional): ₹150 / day, 17 – 20 Dec, in secured Boys' Hostel rooms or Girls' Lodgings. All prices in INR."],
      ["Electronic Delivery", "Credentials are issued digitally on your dashboard and by email. Nothing is shipped by post or courier."],
      ["Wristband Collection", "Security wristbands and event badges are collected in person at the campus registration counter on arrival."],
      ["Billing", "No hidden booking fees or surcharges. Invoices are delivered digitally; email the finance desk for a reimbursement receipt."],
    ],
  },
] as const;
