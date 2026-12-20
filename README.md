# Iltatoimet

Lasten iltatoimet leikiksi. Jokaisella lapsella on oma eläin, joka täyttyy väreillä sitä mukaa kuin iltatoimet tulevat tehdyiksi. Kun kaikki on tehty, eläin nukahtaa ja lapsi saa tähden.

Sovellus toimii Android-sovelluksena (Capacitor) ja selaimeen asennettavana PWA-sovelluksena, myös ilman verkkoyhteyttä.

## Ominaisuudet

| Alue | Mitä se tekee |
|---|---|
| Eläinhahmot | 10 eläintä ja 8 väriä. Neste aaltoilee ylöspäin, silmät painuvat uneliaiksi, ja lopuksi eläin nukahtaa (Zzz). |
| Iltatoimet | Isot kosketuskortit, ”Nyt”-merkki seuraavassa tehtävässä ja tehdyt siirtyvät listan loppuun. |
| Palkinto | Juhlanäkymä, konfetti, soittorasiamelodia ja tähti viikkonäkymään. Putket lasketaan (”3 iltaa putkeen!”). |
| Palaute | Jokainen rasti soittaa seuraavan sävelen, ja puhelin värähtää. Molemmat saa pois asetuksista. |
| Uusi ilta | Rastit nollautuvat automaattisesti klo 4.00. |
| Aikuisille | Asetuksiin pääsee pitämällä nappia pohjassa, joten lapsi ei avaa niitä vahingossa. |
| Tehtävät | Järjestä raahaamalla, valitse kuva, piilota tehtävä yksittäiseltä lapselta ja kumoa poisto. |
| Saavutettavuus | Ruudunlukijatekstit, näppäimistötuki ja kunnioittaa käyttöjärjestelmän ”vähennä liikettä” -asetusta. |
| Tietosuoja | Kaikki tiedot tallennetaan vain laitteeseen. |

Vanhan version lapset ja tehtävät siirtyvät automaattisesti uuteen versioon.

## Kehitys

```bash
npm install
npm run dev          # Kehityspalvelin: http://localhost:5173
npm run check        # Tyyppitarkistus + ESLint + testit
npm run build        # Tuotantoversio → dist/
npm run preview      # Tuotantoversion esikatselu (PWA + offline)
npm run cap:sync     # Build + synkronointi Android-projektiin
npm run cap:android  # Avaa Android Studio
```

Kehityspalvelimessa osoite `http://localhost:5173/?gallery` näyttää kaikki eläimet eri täyttöasteilla.

Debug-APK `cap:sync`-ajon jälkeen:

```bash
cd android && ./gradlew assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk
```

## Teknologia

| Osa | Valinta |
|---|---|
| Käyttöliittymä | React 19 + React Compiler, TypeScript (strict) |
| Build | Vite 8, vite-plugin-pwa (Workbox) |
| Tila | Zustand + persist → Capacitor Preferences |
| Reititys | wouter (hash-reitit) |
| Animaatiot | Motion, CSS (`@starting-style`, OKLCH-värit) |
| Natiivi | Capacitor 8: App, Haptics, Preferences |
| Testit | Vitest + Testing Library |

Arkkitehtuuri ja takaisin-napin toteutus on kuvattu tarkemmin tiedostossa [CLAUDE.md](CLAUDE.md).
