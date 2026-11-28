# Cluedo – fișa mea

O singură pagină statică care ține locul fișei de detectiv din Cluedo (ediția în
română). Fără cont, fără server, fără date trimise nicăieri: notele stau în
`localStorage` în browserul jucătorului.

Live: <https://cluedo.ciprian.party>

## Ce face

- 21 de cărți în trei grupe: suspecți, arme, camere.
- Un rând per carte, o coloană per jucător (2 până la 6, nume editabile).
- Un click pe o căsuță: „are cartea” (✓), al doilea „nu o are” (✕), al treilea
  șterge nota.
- Deduceri automate: dacă un jucător are o carte, ceilalți o au marcată palid
  ca „nu o are”; dacă toți jucătorii nu au o carte, rândul se taie și însemnă
  că acea carte e în plic.
- Totul se salvează singur; „Resetează” golește foaia după confirmare.

## Stack

Un fișier `index.html` cu CSS și JavaScript inline. Fără dependențe, fără build,
fără cereri de rețea după încărcarea paginii. Numele cărților stau într-un singur
array, `CARDS`, în `<script>`, dacă ediția ta folosește alte denumiri.

## Verificare

`check.js` rulează logica paginii într-un DOM minimal (linkedom) și verifică
ciclul celor trei stări, deducerile, adăugarea și scoaterea jucătorilor,
salvarea și resetarea:

```
npm i linkedom
node check.js index.html
```

Așteptat: `ALL CHECKS PASSED`.

## Deploy

Gazdă: NPMplus de pe TrueNAS (`192.168.1.248`), care servește fișierul static
direct, fără container separat.

- Fișier: `/mnt/.ix-apps/app_mounts/npmplus/data/html/cluedo/index.html`
  (în container: `/data/html/cluedo/index.html`).
- Bloc nginx: `/mnt/.ix-apps/app_mounts/npmplus/data/nginx/proxy_host/cluedo.conf`,
  fișier scris de mână, nu apare în baza NPMplus. Folosește certificatul
  wildcard `npm-47`.
- DNS: `CNAME cluedo.ciprian.party -> draand.go.ro`, proxied, în zona
  `ciprian.party` (Cloudflare).

Pentru o versiune nouă, copiază `index.html` peste cel de pe NAS. NPMplus nu
reîncarcă singur configul la schimbarea fișierelor servite, deci conținutul nou
apare imediat, fără reload; reload e nevoie doar când se schimbă `cluedo.conf`.

Atenție: `docker kill --signal=HUP` pe containerul `ix-npmplus-npmplus-1`
oprește containerul (PID 1 nu e nginx). Pentru reload, repornește containerul cu
`docker restart ix-npmplus-npmplus-1`.
