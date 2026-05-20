# Newsletter Builder MVP

Minimalna implementacja edytora newslettera z:

- sztywnym gridem 12 kolumn,
- gotowymi blokami (`hero`, `text`, `image`, `button`),
- gotowymi blokami `image+text` w ukladach: lewa/prawa, prawa/lewa, gora/dol, dol/gora,
- dodatkowymi presetami marketingowymi: `Promo + CTA` i `2 produkty`,
- presetem `Baner + 3 kafelki`,
- suwakiem udzialu obrazu w sekcji `image+text`,
- trybem podgladu newslettera (`Desktop` / `Mobile`) opartym o ten sam renderer co eksport,
- presetami zlozonymi zapisanymi jako blok z podblokami (`subBlocks`) dla tresci, obrazu i CTA,
- drag and drop + zmiana rozmiaru blokow,
- uploadem grafik,
- udostepnianiem prostym linkiem,
- eksportem do ZIP (`index.html`, `manifest.json`, `project.json`, `assets/`).

## Wymagania

- Node.js 20+ (niezweryfikowane automatycznie w tym repo)

## Quick start

```powershell
Set-Location "C:\Users\rwojcicki\code\richemont_PL"
npm install
npm start
```

Aplikacja bedzie dostepna pod adresem `http://localhost:3000`.

## Testy

```powershell
Set-Location "C:\Users\rwojcicki\code\richemont_PL"
npm test
```

## Struktura

- `src/server.js` - API, serwowanie frontu, upload i eksport ZIP
- `src/projectModel.js` - model projektu i walidacja grida
- `src/exporter.js` - generator HTML e-mail
- `src/store.js` - prosty JSON store (`data/projects.json`)
- `public/index.html` - UI
- `public/app.js` - logika edytora
- `public/styles.css` - style
- `test/exporter.test.js` - test generatora HTML

## Ograniczenia MVP

- brak autoryzacji i kont uzytkownikow,
- share link nie ma TTL ani hasla,
- konflikt edycji wspolbieznej nie jest jeszcze rozwiazany,
- eksport HTML jest podstawowy i wymaga dalszych testow kompatybilnosci z klientami e-mail.

