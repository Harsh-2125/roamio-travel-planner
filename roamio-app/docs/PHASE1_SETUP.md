# Phase 1 setup guide

## 1. Install the tools (once)
- Node.js 20.9 or newer (the LTS version is fine). Check: `node -v`
- Git. Check: `git --version`
- VS Code (optional but recommended)

## 2. Create the project
Open a terminal in the folder where you keep projects, then run:

```bash
npx create-next-app@latest roamio --ts --eslint --tailwind --app --src-dir --import-alias "@/*" --use-npm
```
If it still asks questions, answer: TypeScript Yes, ESLint Yes, Tailwind Yes, `src/` directory Yes,
App Router Yes, import alias `@/*`. If it asks about React Compiler, choose No.

```bash
cd roamio
```

## 3. Add the Phase 1 files
Unzip `roamio-phase1.zip`. Copy everything inside the `roamio-phase1` folder (`src`, `docs`
and `.env.example`) into your `roamio` folder. When asked, choose **Replace** for existing files.
`.env.example` starts with a dot, so it may be hidden (Mac: press Cmd+Shift+. in Finder).

## 4. Make Git keep `.env.example`
Open `.gitignore` in your project. Find the line `.env*` and add this line right below it:

```
!.env.example
```

## 5. Create your private env file
```bash
cp .env.example .env.local
```
(Windows PowerShell: `Copy-Item .env.example .env.local`). `.env.local` is never committed.

## 6. Run it
```bash
npm run dev
```
Open http://localhost:3000

## 7. Check quality
```bash
npx tsc --noEmit
npm run lint
npm run build
```
All three should finish without errors. If one fails, copy the full message and send it to me.

## 8. Save your work on a branch (not main)
```bash
git checkout -b phase-1-landing
git add .
git commit -m "Phase 1: project setup and landing page"
```
Do not push or merge to main until you decide to.

## Verification checklist
Layout and responsiveness (browser DevTools, device toolbar):
- [ ] 360 px wide (small Android): no sideways scrolling, text readable, buttons easy to tap
- [ ] 390 px and 768 px: layout adapts, destination cards scroll sideways with snapping below 1024 px
- [ ] 1280 px: destination cards show as a 4-column grid, features show as a mixed grid

Navigation:
- [ ] Header links jump to Features, How it works and Destinations, and the title is not hidden behind the header
- [ ] Mobile menu opens and closes with the button and with Escape, and closes after tapping a link
- [ ] "Plan your trip" buttons open `/plan`

Search:
- [ ] Clicking the empty box shows 6 suggestions
- [ ] Typing "pondi" suggests Puducherry, "alapp" suggests Alleppey
- [ ] Typing a place not in the list (for example "Tawang") shows a "Use “Tawang”" option
- [ ] Arrow keys move through suggestions, Enter selects, Escape closes
- [ ] Pressing "Plan trip" with an empty box shows an error message
- [ ] Choosing Goa opens `/plan?destination=Goa` and the page shows Goa

Accessibility and robustness:
- [ ] Tab key reaches every link and button in a sensible order, with a visible focus ring; "Skip to content" appears first
- [ ] With "reduce motion" turned on in your system settings, the dotted route stops moving
- [ ] Visit `/does-not-exist`: the friendly 404 page appears
- [ ] Visit `/plan?destination=%3Cscript%3E`: no script runs and the angle brackets are removed

Real Android phone (optional): run `npm run dev -- -H 0.0.0.0`, find your computer's local IP
address, and open `http://<that-ip>:3000` on the phone while on the same Wi-Fi. If the page
looks unstyled or buttons do nothing, add `allowedDevOrigins: ["<that-ip>"]` to `next.config.ts`.

## Known limitations of Phase 1
- The destination list is a small built-in list for suggestions. Real search comes in Phase 3.
- The art is original SVG illustration, not photographs. Real photos can be added later with proper credit.
- All features are labelled "In development" because none is built yet. `/plan` is a placeholder.
- There are no automated tests yet. A test setup is planned for Phase 9, and I will ask before adding the dependencies.
