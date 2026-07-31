# Evolving Minds

An English-first playable vertical slice built with Phaser, TypeScript and Vite.

## Included

- onboarding and **Skip Tutorial**
- one playable meadow level
- persistent creature state and position
- experience log and live brain graph
- automatic local save
- optional Supabase client and database schema

## Local development

Install dependencies and run `npm run dev`. The game does not need Supabase to
work locally.

To enable the prepared cloud adapter, copy `.env.example` to `.env` and add
your Supabase project URL and anonymous key. Apply `supabase/schema.sql` in the
Supabase SQL editor. Authentication wiring is intentionally the next slice.
