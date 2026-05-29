PS C:\Users\User\desktop\registration-app> npm run build

> registration-app@0.0.0 build
> vite build

vite v8.0.14 building client environment for production...
✓ 1760 modules transformed.
✗ Build failed in 2.11s
error during build:
Build failed with 8 errors:

[MISSING_EXPORT] "DashboardView" is not exported by "src/Dashboard.jsx".
   ╭─[ src/App.jsx:7:10 ]
   │
 7 │ import { DashboardView, StationDetailModal, CheckinView, ScannerView } from "./Dashboard";
   │          ──────┬──────
   │                ╰──────── Missing export
───╯

[MISSING_EXPORT] "StationDetailModal" is not exported by "src/Dashboard.jsx".
   ╭─[ src/App.jsx:7:25 ]
   │
 7 │ import { DashboardView, StationDetailModal, CheckinView, ScannerView } from "./Dashboard";
   │                         ─────────┬────────
   │                                  ╰────────── Missing export
───╯

[MISSING_EXPORT] "CheckinView" is not exported by "src/Dashboard.jsx".
   ╭─[ src/App.jsx:7:45 ]
   │
 7 │ import { DashboardView, StationDetailModal, CheckinView, ScannerView } from "./Dashboard";
   │                                             ─────┬─────
   │                                                  ╰─────── Missing export
───╯

[MISSING_EXPORT] "ScannerView" is not exported by "src/Dashboard.jsx".
   ╭─[ src/App.jsx:7:58 ]
   │
 7 │ import { DashboardView, StationDetailModal, CheckinView, ScannerView } from "./Dashboard";
   │                                                          ─────┬─────
   │                                                               ╰─────── Missing export
───╯

[MISSING_EXPORT] "DashboardView" is not exported by "src/Dashboard.jsx".
   ╭─[ src/Dashboard.jsx:7:10 ]
   │
 7 │ import { DashboardView, StationDetailModal, CheckinView, ScannerView } from "./Dashboard";
   │          ──────┬──────
   │                ╰──────── Missing export
───╯

...
    at aggregateBindingErrorsIntoJsError (file:///C:/Users/User/Desktop/registration-app/node_modules/rolldown/dist/shared/error-B8po7KiL.mjs:48:18)
    at unwrapBindingResult (file:///C:/Users/User/Desktop/registration-app/node_modules/rolldown/dist/shared/error-B8po7KiL.mjs:18:128)
    at #build (file:///C:/Users/User/Desktop/registration-app/node_modules/rolldown/dist/shared/rolldown-build-9MccaWPU.mjs:3236:34)
    at async buildEnvironment (file:///C:/Users/User/Desktop/registration-app/node_modules/vite/dist/node/chunks/node.js:33137:64)
    at async Object.build (file:///C:/Users/User/Desktop/registration-app/node_modules/vite/dist/node/chunks/node.js:33559:19)
    at async Object.buildApp (file:///C:/Users/User/Desktop/registration-app/node_modules/vite/dist/node/chunks/node.js:33556:153)
    at async CAC.<anonymous> (file:///C:/Users/User/Desktop/registration-app/node_modules/vite/dist/node/cli.js:777:3) {
  errors: [Getter/Setter]
}
PS C:\Users\User\desktop\registration-app> firebase deploy --only hosting