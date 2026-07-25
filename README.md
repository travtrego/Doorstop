# Doorstop

A pre-leave checklist for the specific anxiety of "did I actually do that?"

Set up your checklist once (stove off, garage closed, iron unplugged, doors
locked...), then swipe through it every time you're heading out — like a
pre-flight check, but for your house.

## Features

- **Custom checklists** — add, edit, remove, and reorder items
- **Multiple profiles** — e.g. "Leaving for work" vs "Leaving for vacation",
  each with its own ordered subset of items
- **Swipe-to-confirm** — each item is a full-screen card; swipe right (or tap
  Confirmed) to confirm, swipe left (or tap Not sure) to flag it so you go
  double-check
- **Streak & history** — a quiet log of past checks, so if the anxiety spikes
  later you can see "yep, checked today"
- **Accounts + cross-device sync** — sign up with email/password; your
  checklists, profiles, and history sync to a Supabase backend so the same
  data shows up wherever you sign in

## Not yet built

The original concept included a location-based nudge (a notification if you
leave home without checking that day). A pure PWA can't reliably run a
background geofence — that needs a native app with background location
permission — so it's left out of this prototype rather than faked with
something that would only work while the app is open in the foreground.

## Tech

Vite + React + TypeScript + Tailwind CSS, with `framer-motion` for the swipe
gesture, `vite-plugin-pwa` for offline support / installability, and
Supabase (Postgres + Auth, row-level security scoped per user) for accounts
and cross-device sync.

## Development

Copy `.env.example` to `.env` and fill in your Supabase project's URL and
publishable (anon) key:

```bash
cp .env.example .env
npm install
npm run dev      # start the dev server
npm run build    # type-check and build for production
npm run lint     # oxlint
```
