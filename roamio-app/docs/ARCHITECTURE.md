# ROAMIO architecture

## Principles
- **Free and keyless where possible.** Only the Gemini API needs a key, and it stays on the server.
- **Server routes sit between the browser and every outside service.** The browser never calls Gemini, Nominatim, Overpass or OSRM directly. Route handlers validate input (Zod), apply limits, cache, and call a provider.
- **Providers are adapters.** Each outside service sits behind an interface, so it can be swapped without touching the UI.
- **No accounts, no database.** The itinerary lives in the browser (state plus local storage) and leaves as a PDF or a JSON export.
- **Honest data.** Every fact carries a label: Verified, Estimated or Unverified, with a source and time when known.

## Data flow (full product)
```
Browser (React UI, itinerary state, undo/redo)
   |  fetch
   v
Next.js route handlers  (Zod validation, rate limit, cache, error mapping)
   |  provider interfaces
   v
Adapters ->  Nominatim (geocoding)   Overpass (places, stays)
             OSRM (routes)           Gemini (itinerary text, server only)
```
The AI suggests place names and structure. Every place is then matched to real map data
(geocoded). Anything the AI says about price or hours is labelled Estimated or Unverified.

## Planned folder structure
```
roamio/
  .env.example
  docs/                      architecture and setup notes
  public/
  src/
    app/
      layout.tsx  globals.css  page.tsx  icon.svg  not-found.tsx
      plan/page.tsx          Phase 1 placeholder, wizard in Phase 2
      api/                   server-only route handlers
        geocode/  places/    Phase 3
        itinerary/           Phase 4
        route/               Phase 6
        stays/               Phase 7
    components/
      ui/  layout/  landing/     Phase 1
      wizard/                    Phase 2
      map/                       Phases 3 and 6
      itinerary/                 Phase 5
      budget/  stays/            Phase 7
    lib/
      constants/  data/  utils/  Phase 1
      schemas/                   Zod schemas, Phase 2 onward
      providers/                 geocoding, places, routing, ai adapters
      itinerary/                 pure editing engine (add, move, lock, undo)
      budget/                    pure budget calculations
      pdf/                       PDF builder
      http/                      rate limit, cache, error helpers
    types/
  tests/                         unit and end-to-end tests, Phase 9
```

## Technical risks and how we handle them
| Risk | Plan |
|---|---|
| Gemini free-tier limits and model names change | Check Google AI Studio's current limits before Phase 4. Show a clear "AI quota reached" state. Never fill in fake itineraries. |
| AI invents places, prices or hours | AI proposes names only. Places are verified against map data. Prices and hours are labelled Estimated or Unverified. |
| Nominatim usage policy (about 1 request per second, identify the app, no heavy search-as-you-type, cache results) | Search on submit, debounce, cache, send a contact address from `.env.local`. |
| Overpass servers are shared and can time out | Small queries, caching, clear "places unavailable" state. |
| OSRM public server is a demo with no uptime promise | Show "route unavailable" when it fails. Never show straight-line distance as road distance. |
| OpenStreetMap tile servers have a usage policy | Fine for a portfolio project with attribution. Revisit before any real traffic, and ask you before adding any paid tile provider. |
| Serverless hosting: in-memory limits and caches do not persist between instances | Treat limits as best effort. Say so in Phase 9. |
| PDF: standard PDF fonts have no rupee sign | Embed a font that includes it (Phase 8) and test on Android. |
| No database: clearing browser data loses a trip | Offer JSON export and import. |

## What can be free
Next.js, Tailwind, Leaflet, OpenStreetMap data, Nominatim, Overpass, OSRM (public demo), Zod
and a PDF library are free. Gemini offers a free tier through Google AI Studio. I will confirm
current limits and whether any card is needed before Phase 4. Hosting on a free tier is
possible and will be checked in Phase 10. Nothing paid is added without asking you first.

## Phase 1 scope
Project setup, design system (colours, fonts, spacing), landing page, header and footer,
a destination quick-search that uses a small built-in list, and a clearly labelled `/plan`
placeholder. No external API is called in Phase 1.
