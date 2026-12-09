// SQLite database: schema + first-run seed data for Studio A1 — Premium Salon & Make Up Studio, College Square, Cuttack.
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

// Vercel's filesystem is read-only except /tmp (and /tmp is wiped between instances).
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/studioa1-data' : path.join(__dirname, 'data'));
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'studioa1.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, category TEXT DEFAULT '', icon TEXT DEFAULT 'sparkle',
  summary TEXT DEFAULT '', description TEXT DEFAULT '', points TEXT DEFAULT '', price TEXT DEFAULT '', duration TEXT DEFAULT '',
  image TEXT DEFAULT '', is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, badge TEXT DEFAULT '', duration TEXT DEFAULT '',
  schedule TEXT DEFAULT '', summary TEXT DEFAULT '', description TEXT DEFAULT '', syllabus TEXT DEFAULT '', plan TEXT DEFAULT '',
  best_for TEXT DEFAULT '', fee TEXT DEFAULT '', certificate TEXT DEFAULT '', image TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS offers (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, badge TEXT DEFAULT '', price TEXT DEFAULT '', old_price TEXT DEFAULT '',
  details TEXT DEFAULT '', valid_till TEXT DEFAULT '', image TEXT DEFAULT '', active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS team (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, role TEXT DEFAULT '', bio TEXT DEFAULT '', specialties TEXT DEFAULT '',
  photo TEXT DEFAULT '', bookable INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY, image TEXT NOT NULL DEFAULT '', caption TEXT DEFAULT '', category TEXT DEFAULT 'Salon',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reels (
  id INTEGER PRIMARY KEY, title TEXT DEFAULT '', video TEXT NOT NULL DEFAULT '', poster TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, rating INTEGER DEFAULT 5, text TEXT NOT NULL, tag TEXT DEFAULT '', active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY, kind TEXT DEFAULT 'appointment', source TEXT DEFAULT 'website',
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT DEFAULT '',
  service TEXT DEFAULT '', course TEXT DEFAULT '', appt_date TEXT DEFAULT '', appt_time TEXT DEFAULT '',
  artist_pref TEXT DEFAULT '', people TEXT DEFAULT '', location TEXT DEFAULT '', address TEXT DEFAULT '', message TEXT DEFAULT '',
  status TEXT DEFAULT 'new', price_quoted TEXT DEFAULT '', advance TEXT DEFAULT '',
  artist_id INTEGER REFERENCES team(id) ON DELETE SET NULL, notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS appt_date_idx ON appointments (appt_date, appt_time);
`);

const DEFAULT_SETTINGS = {
  business_name: 'Studio A1',
  tagline: 'Premium Salon & Make Up Studio in College Square, Cuttack',
  slogan: 'Premium Salon & Make Up Studio',
  ladies_note: '4.9 ★ from 700+ Google reviews',
  hero_title: 'Look good. Feel premium.',
  hero_subtitle: 'Haircuts, hair smoothing and hair spa, facials, head massage, manicure and pedicure — and bridal, reception and party makeup — by a polite, caring team that takes care of your hair type and skin type. In a spotless, beautifully designed salon at College Square, Cuttack.',
  hero_image: '/media/photos/bride-pink-lehenga.jpg',
  hero_image2: '/media/photos/reception-gold-wall.jpg',
  hero_image3: '/media/photos/party-look.jpg',
  about_title: 'A premium salon experience in the heart of Cuttack',
  about_text: 'Studio A1 is a premium salon and make up studio at College Square, Cuttack. From a quick haircut or a relaxing hair spa to complete bridal makeup, every client gets the same care: a consultation about your hair type and skin type, professional products, and a team that is polite, cooperative and attentive to every little detail.\n\nOur salon is designed to make you feel special the moment you walk in — and we keep it spotlessly clean and sanitised between every client. Over 700 clients have rated us 4.9 on Google for our service, our staff and our results.',
  phone: '+91 79910 47222',
  phone2: '',
  whatsapp: '917991047222',
  email: '',
  address: 'College Square, near Cuttack Sweets Stall, Ranihat Colony, Cuttack, Odisha 753003',
  hours: '',
  map_link: 'https://maps.app.goo.gl/8dS9scaxPSybcGyS6',
  map_embed: 'Studio A1 Salon, College Square, Cuttack',
  google_rating: '4.9',
  google_reviews: '711',
  instagram: '',
  facebook: '',
  youtube: '',
  announcement: 'Wedding season bookings open — bridal, reception & party makeup',
  open_time: '10:00',
  close_time: '20:00',
  slot_minutes: '30',
  slot_capacity: '3',
  closed_days: '',
  home_service: '1',
};

function seed() {
  const ins = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ins.run(k, v);

  if (!db.prepare('SELECT 1 FROM users').get()) {
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
      .run(process.env.ADMIN_USER || 'admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'studioa1@123', 10));
  }
  if (db.prepare('SELECT COUNT(*) c FROM services').get().c) return;

  const P = (n) => `/media/photos/${n}.jpg`;
  // Services from the signboard and the Google review topics (bridal makeup, hair smoothing, hair spa, party makeup,
  // head massage, facial massage, reception makeup). Prices are left empty until the client confirms them.
  const services = [
    ['Bridal Makeup', 'Makeup & Bridal', 'crown', 'Your wedding-day look — flawless, long-lasting and photo-ready.',
      'Your wedding look, planned with you. Our makeup artists match the base, eyes and lips to your skin, your lehenga and your jewellery, and finish with a hairstyle and dupatta setting that stays perfect through every ritual and photo.',
      'Look consultation before the wedding\nSkin prep and long-wear base\nBridal hairstyle and dupatta setting\nAt the salon or at your venue', P('bride-red-lehenga'), 1],
    ['Reception & Engagement Makeup', 'Makeup & Bridal', 'sparkle', 'Glamorous looks for receptions, engagements and sangeet.',
      'Make an entrance at your reception, engagement or sangeet — a glamorous, camera-ready look with a hairstyle to match your outfit.',
      'Reception and engagement looks\nSoft glam or full glam\nHairstyle to match the outfit\nCamera-ready finish', P('bride-grey-lehenga'), 1],
    ['Party Makeup', 'Makeup & Bridal', 'star', 'Polished looks for parties, functions and photo shoots.',
      'Birthdays, family functions, festivals and photo shoots — a polished makeup look and hairstyle that suit the occasion, your outfit and your style.',
      'Party and function looks\nPhoto-shoot makeup\nHairstyling and draping\nMakeup for family members', P('party-look'), 1],
    ['Saree Draping & Hairdo', 'Makeup & Bridal', 'saree', 'Neat drapes and elegant hairdos for every occasion.',
      'A perfectly draped saree or dupatta and an elegant hairdo — on its own or with your makeup.',
      'Saree and dupatta draping\nBuns, braids and curls\nAccessory setting', '', 0],
    ['Haircut & Styling', 'Hair', 'scissors', 'A cut that suits your face, your hair and your routine.',
      'Our stylists listen first, look at your hair type and face shape, and suggest a cut that is easy to manage every day — finished with a wash and blow-dry.',
      'Consultation for your hair type\nTrims, layers and new looks\nWash and blow-dry\nStyling advice', P('styling-stations'), 1],
    ['Hair Smoothing & Keratin', 'Hair', 'comb', 'Smooth, frizz-free, manageable hair that lasts for months.',
      'Say goodbye to frizz. Smoothing and keratin treatments with professional products leave your hair soft, shiny and easy to manage for months.',
      'Hair smoothing\nKeratin treatment\nProfessional products\nAftercare advice', P('wash-stations'), 1],
    ['Hair Spa', 'Hair', 'drop', 'Deep nourishment for dry, damaged or tired hair.',
      'A relaxing hair spa that deeply conditions and repairs your hair — chosen for your hair type — with a soothing massage.',
      'Hair-type based spa\nDeep conditioning\nScalp massage\nSoft, shiny finish', '', 1],
    ['Hair Colour & Highlights', 'Hair', 'sparkle', 'Global colour, highlights and root touch-up.',
      'Cover greys, refresh your shade or try something new — global colour, highlights and root touch-up with professional colour products.',
      'Global colour and root touch-up\nHighlights\nColour consultation\nColour-care advice', '', 0],
    ['Head Massage', 'Hair', 'leaf', 'Relaxing oil head massage to release stress.',
      'Unwind with a relaxing head massage — good for stress, sleep and healthy hair.',
      'Oil head massage\nNeck and shoulder relaxation\nGood for hair and scalp health', '', 0],
    ['Facials & Clean-ups', 'Skin & Face', 'leaf', 'Glow, clean-up and skin-type facials with facial massage.',
      'Facials and clean-ups chosen for your skin type, with a relaxing facial massage — for a fresh glow before a function or as regular skin care.',
      'Skin-type consultation\nClean-ups and glow facials\nFacial massage\nPre-bridal skin plans', '', 1],
    ['Threading & Waxing', 'Skin & Face', 'brow', 'Neat brows and smooth skin.',
      'Precise threading for brows and face, and clean, hygienic waxing.',
      'Eyebrow shaping\nFace threading\nArms, legs and full-body waxing\nClean and hygienic', '', 0],
    ['Manicure & Pedicure', 'Hands & Feet', 'nail', 'Relaxing manicures and spa pedicures.',
      'Soft hands and happy feet — manicures and spa pedicures in our comfortable pedicure chairs, finished with neat nails and polish.',
      'Classic and spa manicure\nSpa pedicure\nNail shaping and polish\nComfortable pedicure station', P('salon-chairs'), 1],
  ];
  const sIns = db.prepare('INSERT INTO services (title, slug, category, icon, summary, description, points, image, is_featured, sort) VALUES (?,?,?,?,?,?,?,?,?,?)');
  services.forEach((s, i) => sIns.run(s[0], slugify(s[0]), s[1], s[2], s[3], s[4], s[5], s[6], s[7], i));

  db.prepare('INSERT INTO team (name, role, bio, specialties, photo, bookable, sort) VALUES (?,?,?,?,?,?,?)').run(
    'The Studio A1 team', 'Stylists, makeup artists & therapists',
    'Our clients keep mentioning the same things: polite, cooperative staff who take proper care of every little detail, and who look at your hair type and skin type before they start.',
    'Hair type & skin type consultation\nBridal, reception & party makeup\nHair smoothing & hair spa\nSpotless, sanitised salon', P('salon-interior'), 0, 0);

  const gIns = db.prepare('INSERT INTO gallery (image, caption, category, sort) VALUES (?,?,?,?)');
  [
    [P('bride-pink-lehenga'), 'Bridal look at Studio A1', 'Makeup & Bridal'],
    [P('reception-gold-wall'), 'Our reception', 'Salon'],
    [P('bride-red-lehenga'), 'Bridal look in a red lehenga', 'Makeup & Bridal'],
    [P('salon-interior'), 'Inside the salon', 'Salon'],
    [P('bride-grey-lehenga'), 'Reception look', 'Makeup & Bridal'],
    [P('party-look'), 'Party & photo-shoot look', 'Makeup & Bridal'],
    [P('styling-stations'), 'Styling stations', 'Salon'],
    [P('reception-green-wall'), 'Opening day at Studio A1', 'Salon'],
    [P('salon-chairs'), 'Pedicure and styling area', 'Salon'],
    [P('wash-stations'), 'Hair wash stations', 'Salon'],
    [P('glass-door-logo'), 'Welcome to Studio A1', 'Salon'],
    [P('storefront'), 'Find us at College Square', 'Salon'],
  ].forEach((g, i) => gIns.run(g[0], g[1], g[2], i));

  // Genuine Google reviews, copied from the screenshots the client provided (long ones end where Google cut them off).
  const rev = db.prepare('INSERT INTO reviews (name, rating, text, tag, sort) VALUES (?,?,?,?,?)');
  [
    ['Anjali Sodi', 5, 'Thank you for ur service. Professional staff with polite behaviour.service was amazing nd they took proper care of every little detail. I\'m very happy. Lovely place for good beauty services. Once again Thank uuh so much for ur cooperation..❤️', 'Salon'],
    ['Gautam Gautam', 5, 'Absolutely loved my first experience here. The staff were so polite nd attentive,nd the service was done with great care. The salon has a lovely atmosphere, nd I\'m really happy with the results. Definitely a place I\'d love to visit again.Highly recommend..', 'Salon'],
    ['Anjali Kanta', 5, 'I had a really good experience at this salon for my first visit. The staff was friendly, professional, and welcoming. The service was excellent, and I was very happy with the results. Everything was clean and well-maintained…', 'First visit'],
    ['Sourav Mukherjee', 5, 'absolutly fantastic hospitality by Dev they take special care of hair type and skin type and then provide service accordingly keeping cleanliness as a major objective…', 'Hair & skin'],
  ].forEach((r, i) => rev.run(r[0], r[1], r[2], r[3], i));
}

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim()
    .replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
}
function uniqueSlug(table, base, excludeId) {
  let slug = slugify(base), n = 1;
  const q = db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`);
  while (q.get(slug, excludeId || 0)) slug = `${slugify(base)}-${++n}`;
  return slug;
}
function getSettings() {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = r.value;
  return out;
}

seed();
module.exports = { db, getSettings, slugify, uniqueSlug, DEFAULT_SETTINGS };
