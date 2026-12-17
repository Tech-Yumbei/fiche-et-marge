// Calculateur « Combien vous coûte votre assiette ? »
// Coût = grammes / 1000 × prix payé au kilo ; économie = écart avec notre prix moyen du mois (fruits et légumes connus seulement)
const C = JSON.parse(document.getElementById('donnees').textContent);
const P = C.prix;
const $ = id => document.getElementById(id);
const eur = v => v.toFixed(2).replace('.', ',') + ' €';
const num = s => parseFloat(String(s).replace(',', '.')) || 0;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const L = $('lignes');
$('prods').innerHTML = Object.keys(P).map(n => '<option value="' + n.replace(/"/g, '&quot;') + '">').join('');

function ligne(nom = '', g = '', prix = '') {
  const d = document.createElement('div');
  d.className = 'ligne';
  d.innerHTML = '<input class="nom" list="prods" aria-label="Ingrédient" placeholder="Ex. tomate, steak, cheddar…">'
    + '<div class="u"><input class="g" inputmode="decimal" aria-label="Grammes par assiette"><span>g</span></div>'
    + '<div class="u"><input class="p" inputmode="decimal" aria-label="Votre prix au kilo" placeholder="votre prix"><span>€/kg</span></div>'
    + '<button class="x" type="button" aria-label="Retirer">×</button><div class="pro"></div>';
  // Prix d'exemple en gris (placeholder) : sert au calcul tant que le resto n'a pas tapé le sien
  const pe = d.querySelector('.p');
  d.querySelector('.nom').value = nom; d.querySelector('.g').value = g;
  pe.dataset.ex = prix; if (prix) pe.placeholder = num(prix).toFixed(2).replace('.', ',');
  d.querySelector('.x').onclick = () => { d.remove(); calc(); };
  L.appendChild(d);
}

let resume = {}, plat = 'Kebab';
function calc() {
  let c = 0, eco = 0;
  const detail = [], ticket = [];
  L.querySelectorAll('.ligne').forEach(d => {
    const pe = d.querySelector('.p'), saisi = pe.value.trim() !== '';
    const n = d.querySelector('.nom').value.trim(), g = num(d.querySelector('.g').value), p = saisi ? num(pe.value) : num(pe.dataset.ex);
    const pr = d.querySelector('.pro');
    c += g / 1000 * p;
    if (n && g) {
      detail.push(n + ' : ' + g + ' g à ' + eur(p) + '/kg = ' + eur(g / 1000 * p));
      ticket.push('<div class="t-ligne"><span>' + esc(n.replace(/ \(.*\)$/, '')) + ' ' + g + ' g</span><span>' + eur(g / 1000 * p) + '</span></div>');
    }
    pr.innerHTML = '';
    if (P[n] && p && saisi) {
      const cher = p > P[n];
      pr.className = 'pro' + (cher ? ' cher' : '');
      pr.innerHTML = cher ? 'Vous pourriez le payer <b>' + eur(P[n]) + '/kg</b> au lieu de ' + eur(p) + ' (−' + Math.round((1 - P[n] / p) * 100) + ' %)'
        : '✓ Bon prix';
      if (cher) eco += g / 1000 * (p - P[n]);
    } else if (n && g && p && saisi && !P[n]) {
      // Viande, fromage, pain… : compté dans le coût, mais pas de prix pro à comparer (on ne livre que fruits et légumes)
      pr.className = 'pro hors';
      pr.textContent = 'Compté dans le coût · retirez-le de « Le reste » s\'il y était déjà';
    }
  });
  const autres = num($('autres').value), vente = num($('vente').value), ht = vente / 1.1;
  if (autres) ticket.push('<div class="t-ligne"><span>Le reste (viande, pain…)</span><span>' + eur(autres) + '</span></div>');
  c += autres;
  const jours = Math.max(1, Math.round(num($('jour-n').value)));
  const mois = Math.round(eco * jours * 30), ratio = ht ? Math.round(c / ht * 100) : 0;
  $('t-plat').textContent = plat;
  $('t-lignes').innerHTML = ticket.join('') || '<div class="t-ligne dim"><span>Ajoutez vos ingrédients</span></div>';
  $('cout').textContent = eur(c);
  $('ht').textContent = eur(ht);
  $('marge').textContent = eur(ht - c);
  $('ratio').textContent = ht ? ratio + ' %' : '–';
  $('pt').style.left = Math.min(ratio, 60) / 60 * 100 + '%';
  $('ratio-avis').textContent = !ht ? 'Bon repère : entre 20 et 35 %' : ratio < 20 ? 'Très bas : vérifiez vos quantités' : ratio <= 35 ? 'Dans la zone saine (20 à 35 %)' : 'Trop élevé : la matière mange votre marge';
  $('eco').hidden = eco < 0.01;
  $('eco-mois').textContent = mois + ' € de trop par mois';
  $('eco-detail').textContent = 'Soit ' + eur(eco) + ' de trop par assiette, pour ' + jours + ' assiette' + (jours > 1 ? 's' : '') + ' par jour (comparé au prix pro moyen du mois).';
  $('c-eco').innerHTML = eco >= 0.01 ? '<b>' + mois + ' € de trop</b> par mois' : 'Vous payez trop cher ?';
  resume = { plat, detail: detail.join('\n'), autres: eur(autres), vente: eur(vente) + ' TTC', cout: eur(c),
    marge: eur(ht - c) + ' HT', ratio: ht ? ratio + ' %' : '', portions: String(jours),
    mois: Math.round(c * jours * 30) + ' €', economie: eco >= 0.01 ? mois + ' € par mois' : '' };
  majForm();
}

function charger(k) {
  const e = C.exemples[k];
  plat = k === 'vide' ? 'Mon assiette' : e.nom;
  L.innerHTML = '';
  e.lignes.forEach(l => ligne(...l));
  $('autres').value = e.autres; $('vente').value = e.vente;
  document.querySelectorAll('[data-ex]').forEach(b => b.classList.toggle('on', b.dataset.ex === k));
  calc();
}
document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => charger(b.dataset.ex));
// Curseur 1–100 et case chiffre liés (la case accepte plus de 100)
$('jour').addEventListener('input', () => { $('jour-n').value = $('jour').value; });
$('jour-n').addEventListener('input', () => { $('jour').value = Math.min(100, num($('jour-n').value)); });
$('plus').onclick = () => { ligne(); calc(); L.lastChild.querySelector('.nom').focus(); };
document.addEventListener('input', calc);
// Formulaire Tally intégré sous le ticket : le calcul passe en champs cachés dans l'adresse.
// Rechargé (après une pause) quand le calcul change, sauf si le resto est en train de le remplir ou l'a envoyé.
let envoye = false, attente;
function majForm() {
  clearTimeout(attente);
  attente = setTimeout(() => {
    const f = $('tally');
    if (envoye || document.activeElement === f) return;
    // shortcut: hauteur fixe en CSS (.offre-form iframe), à revoir si on ajoute des questions au formulaire
    f.src = 'https://tally.so/embed/' + C.tally + '?hideTitle=1&transparentBackground=1&alignLeft=1&' + new URLSearchParams(resume);
  }, 700);
}
addEventListener('message', e => {
  if (e.origin !== 'https://tally.so' || typeof e.data !== 'string') return;
  if (e.data.includes('"Tally.FormSubmitted"')) envoye = true;
});
// Boutons du menu et de la barre mobile : descendent jusqu'au formulaire
document.querySelectorAll('[data-offre]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); $('offre-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
}));
charger('kebab');
