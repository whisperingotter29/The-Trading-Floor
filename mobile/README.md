# iOS app (Capacitor)

The app wraps the website at the repo root; there is no separate app code. `npm run build` here copies the site into `mobile/www/` with `../build-web.mjs`, and `cap sync` copies that into the Xcode project.

| | |
|---|---|
| Bundle id | `app.thetradingfloor.ios` |
| Capacitor | 7 (`@capacitor/*` in `package.json`) |
| Native project | `ios/App` (committed; `Pods/`, `App/public/` and generated config are ignored) |
| Needs | macOS with Xcode, CocoaPods, an Apple Developer account for signing |

```bash
cd mobile
npm install
LANG=en_US.UTF-8 npm run sync    # build the web bundle, copy it in, pod install
npm run open                     # open in Xcode
```

- From the repo root: `npm run ios:sync` and `npm run ios:open` do the same.
- CocoaPods 1.11 needs a UTF-8 locale (`LANG=en_US.UTF-8`), or `pod install` fails with "Unicode Normalization not appropriate for ASCII-8BIT".
- The backend follows the branch: a build from `main` talks to production, anything else to staging (`TF_ENV=production` overrides). See `build-web.mjs`.
- Native settings changed in Xcode (capabilities, Info.plist, icons) live in `ios/App` and are committed with the change.
