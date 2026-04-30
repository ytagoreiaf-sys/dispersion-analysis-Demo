# AmDisCalc Maritime Pro

AmDisCalc Maritime Pro is a React-based maritime ammonia dispersion screening and training studio for ammonia-fuelled vessel workshops.

Important: this is **for training and early HAZID discussion only**. It must not be used for operational safety-zone setting, class approval, regulatory submission, or live bunkering decisions.

## What Is Included

- React + Vite application structure in `src/`
- Typed ammonia screening model in `src/lib/model.ts`
- Bunker hose rupture, vent mast, deck pool, water-side spill, fuel preparation room, and custom source modes
- Demo-grade maritime visuals: ship plan view, bunker vessel / quay graphics, elevation scene, animated plume, wind-sector chart, concentration curve, results table, and audit trail
- Scenario comparison board
- Local JSON case import/export
- Print-ready report view
- Vercel static deployment configuration

## Local Run

```bash
npm install
npm run dev
```

Then open the local URL shown in the terminal.

If port `4173` is already busy, Vite will choose another available port and print it.

## Validate

```bash
npm test
```

## Build

```bash
npm run build
```

The production files are written to `dist/`.

## Preview Production Build

```bash
npm run preview
```

## Deploy To Vercel

From this folder:

```bash
npm run build
vercel deploy --prod
```

For Git-based deployment, import this folder as a Vercel project. The included `vercel.json` runs the Vite build and publishes `dist/`.

## Commercial Readiness Notes

This package is demo-ready as a web application, not certification-ready as an operational tool. Before any operational claim, commission independent verification against accepted dense-gas references, computational fluid dynamics studies, class guidance, and documented quality assurance.
