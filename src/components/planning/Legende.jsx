/** Légende du planning (statique). */
export default function Legende() {
  return (
    <ul className="legende" aria-label="Légende du planning">
      <li><span className="legende__puce" aria-hidden="true"></span>Libre</li>
      <li><span className="legende__puce legende__puce--reserve" aria-hidden="true"></span>Réservé</li>
      <li><span className="legende__puce legende__puce--moi" aria-hidden="true"></span>Ta réservation</li>
      <li><span className="legende__puce legende__puce--bloque" aria-hidden="true"></span>Indisponible</li>
      <li><span className="legende__puce legende__puce--passe" aria-hidden="true"></span>Passé</li>
    </ul>
  );
}
