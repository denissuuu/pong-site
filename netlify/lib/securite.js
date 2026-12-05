/**
 * Sécurité : jetons d'annulation, identifiants, authentification admin.
 */

import { randomBytes, createHash, createHmac, timingSafeEqual } from 'node:crypto';

/** Jeton secret d'annulation : 32 octets aléatoires (256 bits), encodé en base64url. */
export function genererJeton() {
  return randomBytes(32).toString('base64url');
}

/** Hash SHA-256 (hexadécimal) — seul ce hash est stocké côté serveur. */
export function hacher(texte) {
  return createHash('sha256').update(String(texte), 'utf8').digest('hex');
}

/** Compare deux chaînes en temps constant (évite les attaques par mesure du temps). */
function egaliteTempsConstant(a, b) {
  // On compare les hash : longueurs toujours identiques, et aucune fuite de longueur.
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Vérifie un jeton d'annulation fourni par le navigateur contre le hash stocké.
 * @returns {boolean}
 */
export function verifierJeton(jeton, hashStocke) {
  if (typeof jeton !== 'string' || jeton.length < 20 || jeton.length > 200) return false;
  if (typeof hashStocke !== 'string' || hashStocke.length !== 64) return false;
  const hashFourni = Buffer.from(hacher(jeton), 'hex');
  const attendu = Buffer.from(hashStocke, 'hex');
  return attendu.length === 32 && timingSafeEqual(hashFourni, attendu);
}

// ---------------------------------------------------------------------------
// Code d'annulation court (à noter ou à dicter) : 8 caractères, ex. « K7FM-3QXA »
// ---------------------------------------------------------------------------

/** Alphabet sans caractères ambigus (pas de 0/O, 1/I/L). 31^8 ≈ 850 milliards de codes. */
const ALPHABET_CODE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LONGUEUR_CODE = 8;

/** Tire un code au hasard (tirage uniforme : on rejette les octets qui biaiseraient le modulo). */
export function genererCodeCourt() {
  const limite = 256 - (256 % ALPHABET_CODE.length);
  let code = '';
  while (code.length < LONGUEUR_CODE) {
    for (const octet of randomBytes(16)) {
      if (octet < limite && code.length < LONGUEUR_CODE) code += ALPHABET_CODE[octet % ALPHABET_CODE.length];
    }
  }
  return code;
}

/** « k7fm 3qxa », « K7FM-3QXA »… → « K7FM3QXA », ou null si la saisie ne peut pas être un code. */
export function normaliserCodeCourt(saisie) {
  if (typeof saisie !== 'string' || saisie.length > 40) return null;
  const code = saisie.toUpperCase().replace(/[\s-]/g, '');
  const motif = new RegExp(`^[${ALPHABET_CODE}]{${LONGUEUR_CODE}}$`);
  return motif.test(code) ? code : null;
}

/** Hash stocké côté serveur (le code lui-même n'est jamais stocké). */
export const hacherCodeCourt = (code) => hacher(`code-annulation:${code}`);

/** Vérifie une saisie de code contre le hash stocké, en temps constant. */
export function verifierCodeCourt(saisie, hashStocke) {
  const code = normaliserCodeCourt(saisie);
  if (!code || typeof hashStocke !== 'string' || hashStocke.length !== 64) return false;
  return timingSafeEqual(Buffer.from(hacherCodeCourt(code), 'hex'), Buffer.from(hashStocke, 'hex'));
}

/**
 * Identifiant de réservation ou de blocage. La date est incluse dans l'id, ce qui permet
 * de retrouver directement le document du jour : "r_2026-11-23_Xy3…".
 */
export function genererId(prefixe, date) {
  return `${prefixe}_${date}_${randomBytes(9).toString('base64url')}`;
}

/** Décode un id et renvoie sa date, ou null si le format est invalide. */
export function dateDepuisId(id, prefixe) {
  const motif = new RegExp(`^${prefixe}_(\\d{4}-\\d{2}-\\d{2})_[A-Za-z0-9_-]{12}$`);
  const m = typeof id === 'string' ? id.match(motif) : null;
  return m ? m[1] : null;
}

/**
 * Vérifie le mot de passe admin envoyé dans l'en-tête "Authorization: Bearer <mot de passe>".
 * Le mot de passe attendu vient UNIQUEMENT de la variable d'environnement ADMIN_PASSWORD.
 * @returns {'ok' | 'absent' | 'non-configure' | 'refuse'}
 */
export function verifierAdmin(req, motDePasseAttendu = process.env.ADMIN_PASSWORD) {
  if (!motDePasseAttendu) return 'non-configure';
  const entete = req.headers.get('authorization') || '';
  const m = entete.match(/^Bearer (.+)$/);
  if (!m) return 'absent';
  return egaliteTempsConstant(m[1], motDePasseAttendu) ? 'ok' : 'refuse';
}

/**
 * Sel secret de l'empreinte IP : variable d'environnement SEL_IP (recommandé, voir README).
 * À défaut, il est dérivé de ADMIN_PASSWORD, déjà secret. Le sel doit rester STABLE d'une
 * requête à l'autre : un sel tiré au hasard à chaque démarrage rendrait les compteurs
 * anti-abus inopérants (chaque instance, voire chaque requête en local, aurait le sien).
 */
const SEL_IP = process.env.SEL_IP || hacher(`sel-ip:${process.env.ADMIN_PASSWORD || 'ping-pong-saulnieres'}`);

/**
 * Empreinte courte de l'IP pour la limitation de débit : on ne stocke jamais l'IP en clair.
 * - HMAC avec un sel secret : sans le sel, impossible de retrouver l'IP en testant
 *   toutes les adresses possibles (il n'y en a que ~4 milliards en IPv4).
 * - Le jour (UTC) entre dans le calcul : les empreintes changent chaque jour et
 *   ne permettent pas de suivre une même personne d'un jour à l'autre.
 */
export function empreinteIp(ip, jour = new Date().toISOString().slice(0, 10), sel = SEL_IP) {
  return createHmac('sha256', sel).update(`${jour}:${ip || 'inconnue'}`).digest('hex').slice(0, 24);
}
