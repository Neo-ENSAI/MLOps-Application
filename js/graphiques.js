// Contenu du bandeau : tableau des ventes, comparaison prix observé / estimation,
// et histogramme de la section. Les bibliothèques d'Observable (`Inputs`, `Plot`)
// sont passées en argument depuis la page.

const euros = (x) => `${Math.round(x).toLocaleString("fr-FR")} €`;

// Tableau des ventes d'une parcelle ; la ligne sélectionnée est la valeur de l'élément
// (la première par défaut). Sans vente, un élément vide de valeur null.
export function tableVentes(Inputs, ventes) {
  if (!ventes.length) {
    const vide = document.createElement("p");
    vide.textContent = "Aucune vente sur cette parcelle.";
    vide.value = null;
    return vide;
  }
  return Inputs.table(ventes, {
    multiple: false, required: true, value: ventes[0], rows: 6, maxHeight: 220,
    columns: ["date_mutation", "type_local", "surface", "pieces", "valeur", "prix_m2"],
    header: {
      date_mutation: "Date", type_local: "Type", surface: "Surface", pieces: "Pièces",
      valeur: "Valeur", prix_m2: "€/m²",
    },
    format: {
      date_mutation: (x) => String(x).slice(0, 10),
      surface: (x) => `${x} m²`,
      valeur: euros,
      prix_m2: euros,
    },
  });
}

// Prix de vente observé et prix estimé par le modèle, côte à côte, avec leur écart
export function blocEstimation(Plot, vente, prediction) {
  const bloc = document.createElement("div");
  bloc.className = "estimation";
  if (!vente) {
    bloc.innerHTML = `<p class="neutre">Sélectionnez une vente dans le tableau ci-dessus.</p>`;
    return bloc;
  }
  if (!prediction || prediction.annule) {
    bloc.innerHTML = `<p class="neutre">Estimation en cours…</p>`;
    return bloc;
  }
  if (prediction.erreur) {
    bloc.innerHTML = `<p class="erreur"><strong>Erreur :</strong> ${prediction.erreur}</p>`;
    return bloc;
  }
  const ecart = prediction.prix_estime - vente.valeur;
  const signe = ecart >= 0 ? "+" : "−";
  const pct = Math.round((100 * ecart) / vente.valeur);
  const donnees = [
    { libelle: "Prix de vente observé", prix: vente.valeur },
    { libelle: "Estimation du modèle", prix: prediction.prix_estime },
  ];
  bloc.innerHTML = `
    <div class="estimation-lignes">
      <div><span>Prix de vente observé</span><strong>${euros(vente.valeur)}</strong></div>
      <div><span>Estimation du modèle</span><strong class="accent">${euros(prediction.prix_estime)}</strong></div>
      <div><span>Écart</span><strong>${signe}${euros(Math.abs(ecart))} (${signe}${Math.abs(pct)} %)</strong></div>
    </div>`;
  bloc.append(
    Plot.plot({
      width: 400, height: 110, marginLeft: 150,
      x: { label: "Prix (€)", tickFormat: "s" },
      y: { label: null },
      marks: [
        Plot.barX(donnees, { x: "prix", y: "libelle", fill: "libelle", rx: 4 }),
        Plot.ruleX([0]),
      ],
      color: { domain: ["Prix de vente observé", "Estimation du modèle"], range: ["#9ecae1", "#3b5bdb"] },
    })
  );
  return bloc;
}

// Histogramme des prix au m² de la section, avec le prix de vente choisi
// et, si disponible, le prix estimé par le modèle
export function histogrammeSection(Plot, valeurs, vente, prediction) {
  const div = document.createElement("div");
  div.className = "histo-section";
  if (!valeurs.length) return div;
  const reperes = [];
  if (vente) reperes.push({ prix: vente.prix_m2, nom: "Prix de vente", couleur: "#9ecae1" });
  if (prediction && prediction.prix_m2) {
    reperes.push({ prix: prediction.prix_m2, nom: "Estimation du modèle", couleur: "#3b5bdb" });
  }
  const legende = document.createElement("p");
  legende.className = "legende-histos";
  legende.innerHTML = reperes
    .map((r) => `<span style="color: ${r.couleur}">▍</span>${r.nom} (${euros(r.prix)}/m²)`)
    .join(" &nbsp; ");
  div.append(
    legende,
    Plot.plot({
      title: "Distribution des prix au m² dans la section",
      width: 440, height: 150, marginLeft: 40,
      x: { label: "Prix au m² (€)", tickFormat: "s" },
      y: { label: null, ticks: 3 },
      marks: [
        Plot.rectY(valeurs, Plot.binX({ y: "count" }, { x: (d) => d, fill: "#dcdcdc", thresholds: 30 })),
        Plot.ruleX(reperes, { x: "prix", stroke: "couleur", strokeWidth: 2.5 }),
        Plot.ruleY([0]),
      ],
    })
  );
  return div;
}
