# Backlog MVP - Newsletter Builder

## Sprint 1 (foundation)

- [x] `P0` Minimalny model projektu (`grid`, `blocks`, `assets`, `shares`)
- [x] `P0` Backend API: create/get/update projektu
- [x] `P0` Canvas 12-kolumnowy z prostym drag + resize
- [x] `P0` Podstawowe bloki: `hero`, `text`, `image`, `button`
- [x] `P0` Upload obrazow i przypisanie do bloku `image`
- [x] `P0` Eksport ZIP (`index.html`, `project.json`, `manifest.json`, `assets/`)
- [x] `P0` Prosty link udostepniania (`view`/`edit`)

## Sprint 2 (stabilizacja)

- [ ] `P0` Blokady i walidacje URL (`https` only, schema checks)
- [ ] `P0` Walidator przed eksportem (ALT, puste CTA, rozmiary obrazow)
- [ ] `P1` Revocation linku i jeden aktywny link per tryb
- [ ] `P1` Auto-save (debounce) i ostrzeganie o niezapisanych zmianach
- [ ] `P1` Podstawowa historia rewizji (rollback 1-3 wersji)
- [ ] `P1` Testy API dla share/export/upload

## Sprint 3 (ready for team use)

- [ ] `P1` Lista projektow i ekran startowy
- [ ] `P1` Uprawnienia projektowe `owner/editor/viewer`
- [ ] `P1` Lepszy renderer e-mail (sekcje/kolumny i fallbacki)
- [ ] `P2` Integracyjny endpoint eksportu pod zewnetrzne narzedzia
- [ ] `P2` Monitoring zdarzen (audit log: zapis, share, export)

## Kryteria akceptacji MVP

- Uzytkownik buduje newsletter na sztywnym gridzie bez custom HTML.
- Uzytkownik dodaje tekst, linki i obrazy z uploadu.
- Uzytkownik udostepnia projekt prostym linkiem.
- Uzytkownik pobiera paczke ZIP z HTML i assetami.

