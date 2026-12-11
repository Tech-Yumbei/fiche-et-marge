// Calculateur « Combien vous coûte votre assiette ? »
// Coût = grammes / 1000 × prix payé au kilo ; économie = écart avec notre prix moyen du mois (fruits et légumes connus seulement)
const C = JSON.parse(document.getElementById('donnees').textContent);
const P = C.prix, WA = 'https://wa.me/' + C.whatsapp + '?text=';
const $ = id => document.getElementById(id);
const eur = v => v.toFixed(2).replace('.', ',') + ' €';
const num = s => parseFloat(String(s).replace(',', '.')) || 0;
const L = $('lignes');
$('prods').innerHTML = Object.keys(P).map(n => '<option value="' + n.replace(/"/g, '&quot;') + '">').join('');

function ligne(nom = '', g = '', prix = '') {
  const d = document.createElement('div');
  d.className = 'ligne';
  d.innerHTML = '<input class="nom" list="prods" aria-label="Ingrédient" placeholder="Ex. tomate, steak, cheddar…">'
    + '<div class="u"><input class="g" inputmode="decimal" aria-label="Grammes par assiette"><span>g</span></div>'
    + '<div class="u"><input class="p" inputmode="decimal" aria-label="Votre prix au kilo" placeholder="vos prix"><span>€/kg</span></div>'
    + '<button class="x" type="button" aria-label="Retirer">×</button><div class="pro"></div>';
  d.querySelector('.nom').value = nom; d.querySelector('.g').value = g; d.querySelector('.p').value = prix;
  d.querySelector('.x').onclick = () => { d.remove(); calc(); };
  L.appendChild(d);
}

let resume = {};
function calc() {
  let c = 0, eco = 0;
  const achats = [], detail = [];
  L.querySelectorAll('.ligne').forEach(d => {
    const n = d.querySelector('.nom').value.trim(), g = num(d.querySelector('.g').value), p = num(d.querySelector('.p').value);
    const pr = d.querySelector('.pro');
    c += g / 1000 * p;
    if (n && g) detail.push(n + ' : ' + g + ' g à ' + eur(p) + '/kg = ' + eur(g / 1000 * p));
    pr.textContent = '';
    if (P[n] && p) {
      const cher = p > P[n];
      pr.className = 'pro' + (cher ? ' cher' : '');
      pr.textContent = cher ? 'Prix pro moyen ce mois : ' + eur(P[n]) + '/kg, soit ' + Math.round((1 - P[n] / p) * 100) + ' % de moins'
        : '✓ Bon prix, au niveau du prix pro';
      if (cher) { eco += g / 1000 * (p - P[n]); achats.push(n + ' (je paie ' + eur(p) + '/kg)'); }
    }
  });
  const autres = num($('autres').value), vente = num($('vente').value), ht = vente / 1.1;
  c += autres;
  const PORTIONS = num(document.querySelector('[data-jour].on').dataset.jour);
  const mois = Math.round(eco * PORTIONS * 30);
  $('cout').textContent = eur(c);
  $('marge').textContent = eur(ht - c);
  $('ratio').textContent = ht ? Math.round(c / ht * 100) + ' %' : '–';
  $('eco').hidden = eco < 0.01;
  $('eco').innerHTML = 'Au prix pro moyen du mois, vous paieriez <b>' + eur(eco) + ' de moins par assiette</b>, soit <b>' + (PORTIONS === 70 ? 'au moins ' : '') + mois + ' € par mois</b> pour ' + PORTIONS + (PORTIONS === 70 ? ' assiettes et plus' : ' assiettes') + ' par jour.';
  $('c-eco').innerHTML = eco >= 0.01 ? '<b>−' + mois + ' € / mois</b> possible' : 'Comparez vos prix';
  const msg = "Bonjour, j'ai fait mon calcul sur Fiche & Marge. Je voudrais votre prix du jour pour : "
    + (achats.join(', ') || 'mes fruits et légumes') + '. Livraison à (code postal) : ';
  $('wa').href = $('c-wa').href = WA + encodeURIComponent(msg);
  resume = { plat: plat, detail: detail.join('\n'), autres: eur(autres), vente: eur(vente) + ' TTC', cout: eur(c),
    marge: eur(ht - c) + ' HT', ratio: ht ? Math.round(c / ht * 100) + ' %' : '', portions: String(PORTIONS),
    mois: Math.round(c * PORTIONS * 30) + ' €', economie: eco >= 0.01 ? mois + ' € par mois' : '' };
}

let plat = 'Kebab';
function charger(k) {
  const e = C.exemples[k];
  plat = k === 'vide' ? 'Mon assiette' : e.nom.replace(/^\S+\s/, '');
  L.innerHTML = '';
  e.lignes.forEach(l => ligne(...l));
  $('autres').value = e.autres; $('vente').value = e.vente;
  document.querySelectorAll('[data-ex]').forEach(b => b.classList.toggle('on', b.dataset.ex === k));
  calc();
}
document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => charger(b.dataset.ex));
charger('kebab');
document.querySelectorAll('[data-jour]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-jour]').forEach(x => x.classList.toggle('on', x === b));
  calc();
});
$('plus').onclick = () => { ligne(); calc(); L.lastChild.querySelector('.nom').focus(); };
document.addEventListener('input', calc);
// Détail par e-mail : formulaire Tally en fenêtre, le calcul passe en champs cachés (onglet en secours sans le script Tally)
$('mail').onclick = () => {
  if (window.Tally) Tally.openPopup(C.tally, { layout: 'modal', width: 520, overlay: true, hiddenFields: resume });
  else window.open('https://tally.so/r/' + C.tally + '?' + new URLSearchParams(resume), '_blank', 'noopener');
};
calc();
