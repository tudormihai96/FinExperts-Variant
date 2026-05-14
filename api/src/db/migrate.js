'use strict';

const path = require('path');
// Load env BEFORE requiring db so DATABASE_URL is available
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const fs = require('fs');
const bcrypt = require('bcryptjs');
const { pool } = require('./index');

const DEFAULT_BROKERS = [
  { email: 'alexandra.achim@finexperts.ro', name: 'Alexandra Achim', brokerId: 'alexandra-achim' },
  { email: 'cristina.coman@finexperts.ro', name: 'Cristina Coman', brokerId: 'cristina-coman' },
  { email: 'ana-maria.gheorghe@finexperts.ro', name: 'Ana-Maria Erji', brokerId: 'ana-maria-erji' },
  { email: 'mihai.tudor@finexperts.ro', name: 'Mihai Tudor', brokerId: 'tudor-mihai' },
];

async function runSchema() {
  const dir = path.join(__dirname, '..', '..', 'migrations');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  for (const f of files) {
    const sql = fs.readFileSync(path.join(dir, f), 'utf8');
    await pool.query(sql);
    console.log(`[migrate] applied ${f}`);
  }
}

function uid() {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 10)
  );
}

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@finexperts.ro').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin#2026!';
  const name = process.env.ADMIN_NAME || 'Administrator';

  const { rows } = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (rows.length > 0) {
    if (String(process.env.ADMIN_RESET_PASSWORD || '').toLowerCase() === 'true') {
      const hash = await bcrypt.hash(password, 12);
      await pool.query('UPDATE users SET password_hash = $1, name = $2 WHERE email = $3', [hash, name, email]);
      console.log(`[seed] Reset admin password for ${email}`);
    }
    return;
  }
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role, broker_id, created_at)
     VALUES ($1, $2, $3, $4, 'super_admin', NULL, NOW())`,
    [uid(), name, email, hash]
  );
  console.log(`[seed] Created admin account: ${email}`);
}

async function seedBrokers() {
  const password = process.env.BROKER_DEFAULT_PASSWORD || 'finexperts2026';
  const resetAll = String(process.env.BROKER_RESET_PASSWORD || '').toLowerCase() === 'true';
  let createdCount = 0;
  let resetCount = 0;
  for (const b of DEFAULT_BROKERS) {
    const email = b.email.toLowerCase();
    const { rows } = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (rows.length > 0) {
      if (resetAll) {
        const hash = await bcrypt.hash(password, 12);
        await pool.query('UPDATE users SET password_hash = $1 WHERE email = $2', [hash, email]);
        resetCount++;
      }
      continue;
    }
    const hash = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, broker_id, created_at)
       VALUES ($1, $2, $3, $4, 'broker', $5, NOW())`,
      [uid(), b.name, email, hash, b.brokerId]
    );
    createdCount++;
  }
  if (createdCount > 0) console.log(`[seed] Created ${createdCount} broker accounts`);
  if (resetCount > 0) console.log(`[seed] Reset ${resetCount} broker passwords`);
}

const DEFAULT_BANKS = [
  { id: 'raiffeisen', name: 'Raiffeisen Bank', initials: 'RB', color: '#FFDD00', logo: '/logos/raiffeisen.svg', rate_personal: 5.55, rate_ipotecar: 4.75, dae_personal: 9.49, dae_ipotecar: 5.35, rating: 4.4, badge: 'CEA MAI BUNA OFERTA', badge_color: '#FFDD00' },
  { id: 'unicredit', name: 'UniCredit Bank', initials: 'UC', color: '#E11F26', logo: '/logos/unicredit.svg', rate_personal: 10.75, rate_ipotecar: 4.99, dae_personal: 11.60, dae_ipotecar: 5.60, rating: 4.1, badge: 'DOBANDA FIXA 5ANI 4,59%', badge_color: '#E11F26' },
  { id: 'brd', name: 'BRD', initials: 'BRD', color: '#0055A4', logo: '/logos/brd.png', rate_personal: 9.49, rate_ipotecar: 5.25, dae_personal: 10.28, dae_ipotecar: 5.85, rating: 4.3, badge: 'TOP 3 IPOTECAR', badge_color: '#0055A4' },
  { id: 'bcr', name: 'BCR', initials: 'BCR', color: '#2870ed', logo: '/logos/bcr.svg', rate_personal: 7.99, rate_ipotecar: 5.19, dae_personal: 9.20, dae_ipotecar: 5.79, rating: 4.3, badge: 'RETEA NATIONALA', badge_color: '#2870ed' },
  { id: 'intesa-sanpaolo', name: 'Intesa Sanpaolo Bank', initials: 'IS', color: '#003087', logo: '/logos/intesa.png', rate_personal: 11.49, rate_ipotecar: 5.09, dae_personal: 12.40, dae_ipotecar: 5.70, rating: 4.1, badge: null, badge_color: null },
  { id: 'garanti-bbva', name: 'Garanti BBVA', initials: 'GB', color: '#00A758', logo: '/logos/garanti.png', rate_personal: 4.99, rate_ipotecar: 5.79, dae_personal: 6.80, dae_ipotecar: 6.40, rating: 4.0, badge: 'PERSONAL 4,99%', badge_color: '#00A758' },
  { id: 'exim-bank', name: 'Exim Banca Romaneasca', initials: 'EB', color: '#00338D', logo: '/logos/exim.svg', rate_personal: 10.25, rate_ipotecar: 4.99, dae_personal: 11.10, dae_ipotecar: 5.55, rating: 4.0, badge: 'BANCA DE STAT', badge_color: '#00338D' },
  { id: 'libra-bank', name: 'Libra Internet Bank', initials: 'LB', color: '#5B21B6', logo: '/logos/libra.svg', rate_personal: 11.99, rate_ipotecar: 8.03, dae_personal: 12.90, dae_ipotecar: 8.65, rating: 3.8, badge: null, badge_color: null },
  { id: 'nexent-bank', name: 'Nexent Bank', initials: 'NB', color: '#1E293B', logo: '/logos/nexent.png', rate_personal: 13.99, rate_ipotecar: 8.09, dae_personal: 15.20, dae_ipotecar: 8.70, rating: 3.6, badge: null, badge_color: null },
  { id: 'patria-bank', name: 'Patria Bank', initials: 'PB', color: '#0B1F5C', logo: '/logos/patria.svg', rate_personal: 12.99, rate_ipotecar: 9.08, dae_personal: 14.15, dae_ipotecar: 9.70, rating: 3.7, badge: null, badge_color: null },
];

async function seedBanks() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS cnt FROM banks');
  if (rows[0].cnt > 0) return;
  for (const b of DEFAULT_BANKS) {
    await pool.query(
      `INSERT INTO banks (id, name, logo, color, initials, rate_personal, rate_ipotecar, dae_personal, dae_ipotecar, rating, badge, badge_color)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO NOTHING`,
      [b.id, b.name, b.logo, b.color, b.initials, b.rate_personal, b.rate_ipotecar, b.dae_personal, b.dae_ipotecar, b.rating, b.badge, b.badge_color]
    );
  }
  console.log(`[seed] Created ${DEFAULT_BANKS.length} banks`);
}

async function seedSettings() {
  await pool.query(
    `INSERT INTO site_settings (id) VALUES ('main') ON CONFLICT (id) DO NOTHING`
  );
  // Pre-populate with current site copy on FIRST run only (each field is patched only if NULL)
  const DEFAULTS = {
    company_name: 'FinExperts',
    company_tagline: 'Experți în Credite',
    seo_title: 'FinExperts — Calculator credite & broker autorizat',
    seo_description: 'Compară gratuit ofertele celor 10 bănci partenere. Calculează rata, găsește cea mai bună dobândă, aplică online.',
    seo_keywords: 'credit, ipotecar, nevoi personale, refinanțare, broker credite, FinExperts',
    hero_slogan: 'Credite mai inteligente. Negociate de experți.',
    hero_subtitle: 'Accesăm toate ofertele de la 10 bănci partenere din România și negociem în locul tău. Rapid, gratuit, profesional.',
    hero_cta_primary: 'Calculează rata',
    hero_cta_secondary: 'Aplică acum',
    about_intro: 'Suntem un broker autorizat de credite cu experiență în piața financiară din România. Misiunea noastră este să facem creditarea accesibilă, transparentă și avantajoasă pentru fiecare client.',
    about_mission: 'Negociem în locul tău cu cele 10 bănci partenere pentru a obține dobânda minimă posibilă. Suntem membri ai Asociației Române a Brokerilor de Credite (ARBC).',
    guides_intro: 'Ghiduri practice despre credite ipotecare, nevoi personale, refinanțare și soluții pentru PFA. Articole scrise de experți, actualizate constant.',
    testimonials_title: 'Ce spun clienții noștri',
    testimonials_subtitle: 'Peste 200 de clienți satisfăcuți care au obținut cele mai bune oferte cu ajutorul nostru.',
    contact_phone: '0799 715 101',
    contact_email: 'office@finexperts.ro',
    contact_address: 'București, Sector 1',
    office_hours: 'L-V 09:00 — 17:30',
    contact_cta_title: 'Hai să vorbim despre creditul tău',
    contact_cta_text: 'Suntem la dispoziția ta. Un broker dedicat te va contacta în maxim 2 ore în timpul programului.',
    footer_copyright: '© FinExperts. Toate drepturile rezervate.',
    footer_note: 'FinExperts este broker autorizat de credit, membru ARBC. Informațiile prezentate au caracter informativ. Condițiile finale ale creditului sunt stabilite de instituția bancară.',
    footer_anpc_link: 'https://anpc.ro',
    footer_sol_link: 'https://ec.europa.eu/consumers/odr',
    ircc_value: '5.58%',
  };
  for (const [col, val] of Object.entries(DEFAULTS)) {
    await pool.query(
      `UPDATE site_settings SET ${col} = $1 WHERE id = 'main' AND (${col} IS NULL OR ${col} = '')`,
      [val]
    );
  }
}

async function runMigrations({ exit = false } = {}) {
  try {
    console.log('[migrate] Running schema migrations...');
    await runSchema();
    console.log('[migrate] Schema OK');
    await seedAdmin();
    await seedBrokers();
    await seedBanks();
    await seedSettings();
    console.log('[migrate] Seed OK');
    if (exit) {
      await pool.end();
      process.exit(0);
    }
  } catch (err) {
    console.error('[migrate] FAILED:', err.message || err);
    if (err.code) console.error('  SQL state:', err.code);
    if (err.detail) console.error('  Detail:', err.detail);
    if (exit) {
      await pool.end().catch(() => {});
      process.exit(1);
    }
    throw err;
  }
}

if (require.main === module) {
  runMigrations({ exit: true });
}

module.exports = { runMigrations };
