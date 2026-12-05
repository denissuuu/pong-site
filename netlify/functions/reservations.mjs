/**
 * API publique des réservations.
 *
 *   GET    /api/reservations?semaine=YYYY-MM-DD  → planning de la semaine (réservations + blocages)
 *   POST   /api/reservations                     → crée une réservation, renvoie { id, jeton, code }
 *   POST   /api/reservations/code                → retrouve une réservation à venir grâce à son code court
 *   DELETE /api/reservations/:id                 → annule (en-tête X-Jeton-Annulation ou X-Code-Annulation)
 */

import {
  maintenantParis,
  estDateValide,
  lundiDe,
  ajouterJours,
} from '../lib/temps-paris.js';
import {
  validerReservation,
  versionPublique,
  blocagePublic,
  dateMaxReservable,
  estTerminee,
  jourExpire,
  ErreurMetier,
} from '../lib/regles.js';
import {
  genererJeton,
  hacher,
  verifierJeton,
  genererId,
  dateDepuisId,
  genererCodeCourt,
  hacherCodeCourt,
  normaliserCodeCourt,
  verifierCodeCourt,
} from '../lib/securite.js';
import { lireJour, modifierJour, listerJours } from '../lib/stockage.js';
import { consommer } from '../lib/limite-debit.js';
import { json, erreur, depuisException, lireCorpsJson, idDepuisChemin } from '../lib/reponses.js';

export const config = {
  path: ['/api/reservations', '/api/reservations/:id([A-Za-z0-9_-]+)'],
};

const MAX_CREATIONS_PAR_MINUTE = 10;
// Essais de code court par minute et par IP (recherche ou annulation) : rend le tirage au hasard inutile.
const MAX_ESSAIS_CODE_PAR_MINUTE = 10;

export default async function gestionnaire(req, context) {
  try {
    const id = idDepuisChemin(req, '/api/reservations');
    if (req.method === 'GET' && !id) return await planningDeLaSemaine(req);
    if (req.method === 'POST' && !id) return await creerReservation(req, context);
    if (req.method === 'POST' && id === 'code') return await retrouverParCode(req, context);
    if (req.method === 'DELETE' && id) return await annulerReservation(req, id, context);
    return erreur('Méthode non autorisée.', 405, 'methode');
  } catch (e) {
    return depuisException(e);
  }
}

// ---------------------------------------------------------------------------
// GET : planning d'une semaine
// ---------------------------------------------------------------------------
async function planningDeLaSemaine(req) {
  const maintenant = maintenantParis();
  const param = new URL(req.url).searchParams.get('semaine');
  if (param && !estDateValide(param)) return erreur('Paramètre "semaine" invalide (YYYY-MM-DD).');

  const lundi = lundiDe(param || maintenant.date);
  const dates = Array.from({ length: 7 }, (_, i) => ajouterJours(lundi, i));

  const jours = await Promise.all(
    dates.map(async (date) => {
      // Nettoyage à la lecture : on n'affiche plus les jours expirés (> 7 jours).
      if (jourExpire(date, maintenant.date)) return { date, reservations: [], blocages: [] };
      const { donnees } = await lireJour(date);
      return {
        date,
        reservations: donnees.reservations.map(versionPublique).sort(parDebut),
        blocages: donnees.blocages.map(blocagePublic).sort(parDebut),
      };
    }),
  );

  return json({
    semaine: lundi,
    maintenant: { date: maintenant.date, heure: maintenant.heure },
    limites: {
      premiereSemaine: lundiDe(maintenant.date),
      derniereSemaine: lundiDe(dateMaxReservable(maintenant.date)),
      dateMax: dateMaxReservable(maintenant.date),
    },
    jours,
  });
}

const parDebut = (a, b) => a.debut.localeCompare(b.debut);

// ---------------------------------------------------------------------------
// POST : créer une réservation
// ---------------------------------------------------------------------------
async function creerReservation(req, context) {
  // Anti-abus : 10 créations max par minute et par IP.
  const autorise = await consommer('creation', context.ip, MAX_CREATIONS_PAR_MINUTE);
  if (!autorise) {
    return erreur(
      'Trop de réservations en peu de temps. Patiente une minute avant de réessayer.',
      429,
      'trop-de-requetes',
      { 'retry-after': '60' },
    );
  }

  const demande = await lireCorpsJson(req);
  if (!estDateValide(demande?.date)) throw new ErreurMetier('Date invalide.', 400, 'date');

  const jeton = genererJeton();
  const code = genererCodeCourt();

  const reservation = await modifierJour(demande.date, (jour) => {
    // Revalidation COMPLÈTE à chaque essai, avec l'état le plus récent du jour.
    const valide = validerReservation(demande, jour, maintenantParis());
    const nouvelle = {
      id: genererId('r', valide.date),
      ...valide,
      hashJeton: hacher(jeton), // seul le hash est stocké
      hashCode: hacherCodeCourt(code), // idem pour le code court
      creeLe: new Date().toISOString(),
    };
    jour.reservations.push(nouvelle);
    return nouvelle;
  });

  return json({ id: reservation.id, jeton, code, reservation: versionPublique(reservation) }, 201);
}

// ---------------------------------------------------------------------------
// Code court : limitation des essais
// ---------------------------------------------------------------------------
async function essaiDeCodeAutorise(context) {
  return consommer('code', context.ip, MAX_ESSAIS_CODE_PAR_MINUTE);
}
const tropDEssais = () =>
  erreur('Trop d\'essais de code en peu de temps. Patiente une minute avant de réessayer.', 429, 'trop-de-requetes', {
    'retry-after': '60',
  });

// ---------------------------------------------------------------------------
// POST /code : retrouver une réservation à venir grâce à son code court
// ---------------------------------------------------------------------------
async function retrouverParCode(req, context) {
  if (!(await essaiDeCodeAutorise(context))) return tropDEssais();

  const { code: saisie } = (await lireCorpsJson(req)) ?? {};
  const code = normaliserCodeCourt(saisie);
  if (!code) {
    return erreur('Ce code n\'a pas le bon format : 8 lettres et chiffres, par exemple K7FM-3QXA.', 400, 'code');
  }

  // On cherche parmi les jours à venir seulement : on ne peut plus annuler un créneau passé.
  const maintenant = maintenantParis();
  const hash = hacherCodeCourt(code);
  const dates = (await listerJours()).filter((d) => d >= maintenant.date);
  for (const date of dates) {
    const { donnees } = await lireJour(date);
    const r = donnees.reservations.find((x) => x.hashCode === hash);
    if (r && !estTerminee(r, maintenant)) return json({ reservation: versionPublique(r) });
  }
  return erreur('Aucune réservation à venir ne correspond à ce code.', 404, 'introuvable');
}

// ---------------------------------------------------------------------------
// DELETE : annuler sa réservation grâce au jeton (cet appareil) ou au code court
// ---------------------------------------------------------------------------
async function annulerReservation(req, id, context) {
  const date = dateDepuisId(id, 'r');
  if (!date) return erreur('Réservation introuvable.', 404, 'introuvable');

  const jeton = req.headers.get('x-jeton-annulation');
  const code = req.headers.get('x-code-annulation');
  if (!jeton && !code) return erreur("Jeton d'annulation manquant.", 401, 'jeton');
  if (!jeton && !(await essaiDeCodeAutorise(context))) return tropDEssais();

  await modifierJour(date, (jour) => {
    const index = jour.reservations.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new ErreurMetier('Cette réservation a déjà été annulée ou supprimée.', 404, 'introuvable');
    }
    const r = jour.reservations[index];
    const autorise = jeton ? verifierJeton(jeton, r.hashJeton) : verifierCodeCourt(code, r.hashCode);
    if (!autorise) {
      throw jeton
        ? new ErreurMetier("Tu ne peux pas annuler cette réservation depuis cet appareil.", 403, 'jeton')
        : new ErreurMetier("Ce code d'annulation ne correspond pas à cette réservation.", 403, 'code');
    }
    if (estTerminee(r, maintenantParis())) {
      throw new ErreurMetier('Ce créneau est déjà terminé.', 400, 'passe');
    }
    jour.reservations.splice(index, 1);
  });

  return json({ ok: true, message: 'Réservation annulée.' });
}
