// Page d'accueil : carte IGN en fond flouté, une carte centrale sobre avec un
// bouton dont le clic déclenche une animation puis mène à la carte interactive.

const MAPLIBRE = "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1";
const FOND = "https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/gris.json";

async function chargerMaplibre() {
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = `${MAPLIBRE}/dist/maplibre-gl.css`;
  document.head.append(css);
  return (await import(`${MAPLIBRE}/+esm`)).default;
}

// Construit le hero dans `conteneur` ; `destination` est la page atteinte après l'animation.
export async function initialiserHero(conteneur, { destination }) {
  const maplibregl = await chargerMaplibre();

  // Fond de carte flouté (la carte est légèrement agrandie pour cacher les bords du flou)
  const fond = document.createElement("div");
  fond.className = "hero-fond";
  conteneur.append(fond);
  const carteFond = new maplibregl.Map({
    container: fond, style: FOND, center: [2.35, 48.85], zoom: 11.5,
    interactive: false, attributionControl: false,
  });
  // Lent travelling sur le fond, désactivé si l'utilisateur préfère réduire les animations
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduit) {
    carteFond.on("load", () => {
      carteFond.flyTo({ center: [2.5, 48.8], zoom: 12.4, duration: 24000, essential: true });
    });
  }

  // Carte centrale : titre, texte, bouton animé
  const carteUI = document.createElement("div");
  carteUI.className = "hero-carte";
  carteUI.innerHTML = `
    <p class="hero-surtitle">DVF 2022 · Paris, 92, 93, 94</p>
    <h1>Combien vaut ce logement&nbsp;?</h1>
    <p class="hero-texte">
      Notre modèle estime le prix au m² des logements de Paris et de la petite couronne
      à partir de leur adresse, grâce aux transactions DVF de 2022 enrichies des données
      socio-économiques Filosofi. Explorez les ventes sur la carte et comparez le prix
      observé à notre estimation.
    </p>
    <button class="hero-bouton" type="button">
      <span>Explorer la carte</span>
      <span class="anneau" aria-hidden="true"></span>
    </button>
    <p class="hero-indice">Puis cliquez sur une section, et sur une parcelle cadastrale</p>`;
  conteneur.append(carteUI);

  const bouton = carteUI.querySelector(".hero-bouton");
  bouton.addEventListener("click", () => {
    if (conteneur.classList.contains("hero-lancement")) return;
    conteneur.classList.add("hero-lancement"); // déclenche les animations CSS
    setTimeout(() => { window.location.href = destination; }, 800);
  });

  return conteneur;
}
