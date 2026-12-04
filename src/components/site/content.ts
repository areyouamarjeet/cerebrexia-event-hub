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
