# SofaCRM

Gestionale per negozio di divani su misura.
Stack: GitHub + Cloudflare (Pages, Workers, D1, R2).

## Architettura

GitHub -> Cloudflare Pages (frontend) -> Cloudflare Workers (API) -> D1 / R2 / KV

## Struttura del progetto

sofa-crm/
  apps/
    admin/        Area gestionale con login
    shop/         Negozio pubblico
  packages/
    api/          Worker Cloudflare (backend)
    db/
      migrations/ Schema D1
  wrangler.toml   Configurazione Cloudflare
  package.json    Dipendenze e script

## Design

Palette: bianco, nero, oro (solo dettagli).
Font: Playfair Display (titoli) + Inter (testo).
Immagini: auto-ridimensionabili, proporzioni mantenute.
Nessuna emoji, nessuna icona cartonesca.

## Funzionalita richieste

1. Login solo proprietario (admin / AcquA) con logo
2. Anagrafica clienti con ID progressivo
3. Preventivi con invio WhatsApp e token di accettazione
4. Accettazione preventivo -> conversione in contratto
5. Negozio online con:
   - piu foto per articolo (upload multiplo)
   - descrizione, misure, accessori, colori
   - prezzo modificabile
   - visualizza / salva / elimina
6. Link pubblico del negozio + QR code condivisibile
7. Agenda stile cartaceo:
   - colonna del giorno
   - righe dalle 08:00 alle 00:00
   - consultabile e inseribile
8. PDF di preventivi e contratti con:
   - logo azienda
   - via
   - telefono
   - citta
   - intestazione su OGNI pagina
9. Barra di navigazione: Avanti / Indietro / Home
10. Backup totale del database e ripristino

## Accesso admin

User: admin
Pass: AcquA

## Roadmap

- [x] Setup GitHub + Cloudflare (repo, Pages, D1, R2)
- [x] wrangler.toml
- [ ] package.json root
- [ ] Schema database (D1)
- [ ] API Worker (login, clienti, prodotti, preventivi, agenda, shop, backup)
- [ ] Frontend admin (login, anagrafica, prodotti, preventivi, agenda, backup)
- [ ] Frontend shop (vitrine, dettaglio, accettazione preventivo)
- [ ] Generazione PDF con intestazione aziendale
- [ ] QR code + link negozio
- [ ] Test e deploy finale
