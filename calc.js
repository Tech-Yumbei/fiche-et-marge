// Calcul du coût d'une recette. Utilisé par le navigateur et par build.js.
function coutRecette(recette, prix, parts, choix) {
  const f = parts / recette.base;
  const lignes = recette.ingredients.map(([id, q]) => {
    if (recette.variante && id === recette.variante.ingredient && choix) id = choix;
    const p = prix[id], moyen = (p.min + p.max) / 2;
    // kg : quantité nette en g, ramenée au brut acheté par le rendement
    const cout = (p.unite === 'kg' ? q / 1000 / p.rendement : q) * moyen * f;
    return { id, nom: p.nom, q: q * f, unite: p.unite, cout };
  });
  const total = lignes.reduce((s, l) => s + l.cout, 0);
  return { lignes, total, parPart: total / parts, vente: total / parts * recette.coef };
}

const euro = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const quantite = l => l.unite === 'kg'
  ? (l.q >= 1000 ? (l.q / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' kg' : Math.round(l.q) + ' g')
  : l.q.toLocaleString('fr-FR', { maximumFractionDigits: 1 });

if (typeof module !== 'undefined') module.exports = { coutRecette, euro, quantite };

// Partie navigateur : boutons de choix -> résultat
if (typeof document !== 'undefined') {
  const d = JSON.parse(document.getElementById('donnees').textContent);
  const etat = { parts: d.recette.base, choix: d.recette.variante?.ingredient, nombre: 1 };
  const $ = s => document.querySelector(s);

  function afficher() {
    const r = coutRecette(d.recette, d.prix, etat.parts, etat.choix);
    $('#r-part').textContent = euro(r.parPart);
    $('#r-vente').textContent = euro(r.vente);
    $('#r-total').textContent = euro(r.total * etat.nombre);
    $('#r-total-label').textContent = d.recette.nombre
      ? `Matière pour ${etat.nombre} tarte${etat.nombre > 1 ? 's' : ''}` : `Matière pour ${etat.parts} portions`;
    $('#r-detail').innerHTML = r.lignes.map(l =>
      `<tr><td>${l.nom}</td><td class="num">${quantite(l)}</td><td class="num">${euro(l.cout * etat.nombre)}</td></tr>`).join('');
  }

  document.querySelectorAll('.choix').forEach(groupe => groupe.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    groupe.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    etat[groupe.dataset.cle] = groupe.dataset.cle === 'choix' ? b.value : +b.value;
    afficher();
  }));
  afficher();
}
