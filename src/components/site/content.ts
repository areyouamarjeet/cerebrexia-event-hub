const A = "https://www.cerebrexiaigims.com";

export const images = {
  logo: `${A}/assets/logo-vVsmndta.webp`,
  heroPoster: `${A}/events-bg-poster.webp`,
  eventsPoster: `${A}/events-section-poster.webp`,
  titleSponsor: `${A}/assets/title_sponsor-BewLCF_Z.webp`,
  powerSponsor: `${A}/assets/power_sponsor-DhoMhkFR.webp`,
};

const g = (n: string) => `${A}/assets/${n}.webp`;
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

export const eventFilters = ["All Cases", "Basic Registration (BR)", ...eventCategories] as const;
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
  { emoji: "👑", title: "The Desi Soiree!! (Prom Night 26)", cat: "Cultural", img: "prom-night-iip4Ugoy" },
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
  { value: 51, suffix: "st", label: "Edition Live" },
  { value: 100, suffix: "+", label: "Colleges Invited" },
  { value: 70, suffix: "+", label: "Total Events" },
  { value: 6, suffix: "", label: "Categories" },
];

export const faqs = [
  { q: "When will CEREBREXIA take place?", a: "CEREBREXIA 2026 takes place December 18–20, 2026 at IGIMS Patna. Schedule updates will be published on the official website and social-media channels." },
  { q: "How can I register?", a: "Sign in with Google, complete your CEREBREXIA profile, confirm the participant mobile number, then build your registration with Basic Registration (BR), individual events, or both." },
  { q: "Is there a participation fee?", a: "Basic Registration (BR) costs ₹2,000. Individual competitions or workshops may be selected alongside or with Basic Registration (BR)." },
  { q: "Can participants enter multiple events?", a: "Yes, participants may register for multiple eligible events, subject to schedule availability and individual event rules." },
  { q: "Who can participate?", a: "Participation is generally open to students currently enrolled in recognized colleges or universities. Individual events may have additional eligibility rules." },
  { q: "Will participants receive certificates?", a: "Certificates may be issued to eligible participants and winners according to the rules of each event." },
  { q: "Is accommodation available?", a: "A confirmed Delegate Registration makes the user eligible to apply for accommodation. Accommodation is separately charged, subject to availability and not guaranteed." },
  { q: "Are Pronites included with Basic Registration (BR)?", a: "Opening Night, Star Night and Pro Night are included with Basic Registration (BR). Event-only registration covers only the selected competitions or workshops and does not automatically include Pronite admission. Entry requires an active personal QR credential and valid identity card and remains subject to security checks and venue capacity." },
];
