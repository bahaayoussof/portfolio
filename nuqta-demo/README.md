# Nuqta demo

The phone in the Work section runs Nuqta's own screens. This folder builds them for the web into `public/nuqta/try/`, which the site serves as it is. The site's own build does not touch this folder.

## Rebuild after an app change

1. In `package.json`, set `nuqta.commit` to the commit to show.
2. Run:

```bash
cd nuqta-demo
npm ci
npm run app    # copies Nuqta's src/ into app/ (not committed)
npm run build  # writes ../public/nuqta/try/
npm run check  # opens every screen, adds, edits and deletes records
```

3. If Home looks different, replace the two pictures in `src/assets/nuqta/`, which show until the visitor taps.

## How it works

- `app/` is Nuqta's code, unchanged. `react-native-web` draws it.
- `shim/` stands in for what only a phone has. Records live in memory (`localStore.ts`) and start from made-up people (`seed.ts`), so a reload starts over.
- The made-up names follow the app's language, but for the ones a visitor changed. `#ar` in the address opens the demo in Arabic, `#light` in the light theme, `#ar-light` in both.
- Google Drive, mail, sharing, photos and sheets need the phone. They show a short note instead.
- The build leaves out the contact address, and fails if one is still in the output.
