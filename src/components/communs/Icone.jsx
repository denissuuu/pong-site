/**
 * Icônes SVG partagées (planning + admin), recopiées à l'identique de l'ancienne version.
 * Toutes sont décoratives : aria-hidden="true".
 */

const ICONES = {
  // Raquette : palette pleine + manche épais (lisible, ne ressemble pas à une loupe) + balle
  raquette: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13.6 15.4 2.1-2.1 5.6 5.6a1.5 1.5 0 0 1-2.1 2.1z" fill="currentColor" /><circle cx="9.5" cy="9.5" r="7" fill="currentColor" /><circle cx="20" cy="4.2" r="2.2" fill="currentColor" opacity=".55" /></svg>
  ),
  cadenas: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>
  ),
  croix: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
  ),
  chevron: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
  ),
  coche: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
  ),
  alerte: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></svg>
  ),
  poubelle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>
  ),
};

export default function Icone({ nom }) {
  const Svg = ICONES[nom];
  return <Svg />;
}
