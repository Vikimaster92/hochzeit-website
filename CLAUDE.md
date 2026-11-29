# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Hochzeit — password-protected wedding website (German) with RSVP. Static site in `public/` + Cloudflare Pages Functions in `functions/`; RSVPs stored in a Google Sheet via Google Apps Script (`apps-script/Code.gs`).

- Content lives only in `public/inhalt.js` (`window.INHALT`).
- API/cookie/env contract: `docs/schnittstelle.md` — keep frontend and backend in sync with it.
- Domain language: `GLOSSARY.md`. Decisions: `docs/adr/`. Open questions to the couple: `docs/grilling.md`.

## Commands

- `npm run dev` — wrangler pages dev on :8788 + Apps-Script mock on :8790 (needs `.dev.vars`, copy from `.dev.vars.example`)
- `npm test` — node:test backend tests

## Rules

- No external fonts, maps, scripts or trackers (GDPR). No framework/build step.
- Never commit secrets (`.dev.vars`, `client_secret_*.json`).
