/**
 * Informations des mentions légales et de la notice « données personnelles » (pied de page).
 *
 * Tout ce qui vaut A_COMPLETER doit être rempli avant la mise en ligne :
 * le build de production Netlify échoue tant qu'il en reste (voir scripts/prerendu.mjs).
 */
export const A_COMPLETER = 'À COMPLÉTER';

export const MENTIONS = {
  // Éditeur du site : la commune
  editeur: {
    nom: 'Mairie de Saulnières',
    adresse: A_COMPLETER,   // ex. : « 1 place de la Mairie, 00000 Saulnières »
    telephone: A_COMPLETER,
    courriel: A_COMPLETER,
  },
  // Directeur ou directrice de la publication : en général le maire ou la maire
  directeurPublication: A_COMPLETER, // ex. : « Prénom Nom, maire de Saulnières »

  // Hébergeur (coordonnées à jour sur https://www.netlify.com/legal/)
  hebergeur: {
    nom: 'Netlify, Inc.',
    adresse: A_COMPLETER,
    site: 'https://www.netlify.com',
  },

  // Délégué(e) à la protection des données de la commune (obligatoire pour une collectivité,
  // souvent mutualisé avec le centre de gestion ou l'intercommunalité)
  dpo: A_COMPLETER, // ex. : « dpo@exemple.fr »

  // Accessibilité (obligation légale des collectivités) : « totalement conforme »,
  // « partiellement conforme » ou « non conforme ». Tant qu'aucun audit RGAA n'a été
  // réalisé, la mention légale à afficher est « non conforme ».
  accessibilite: 'non conforme',

  // Base juridique du transfert des données vers les États-Unis (hébergement Netlify)
  // à confirmer avec le DPO, ex. : « Data Privacy Framework UE–États-Unis »
  encadrementTransfert: A_COMPLETER,
};
