# NoteTouch

Play famous songs on cello, piano, bass and drums with your finger, compose your own and challenge your friends. A single web page, live at https://spjmu.github.io/NoteTouch/ (GitHub Pages, branch `main`).

## Files
- `index.html`: the whole app (code, styles and the instrument recordings).
- `version.json`: the published version number. It must match `appVer` in `index.html`; the app reads it to know when to update.
- `og.png`: the image shown when a link is shared.
- `privacy.html`: privacy and Community rules.
- `firestore.rules`: rules for Community songs and reports in Firebase (project notetouch-257a2). Changing this file does nothing by itself: paste it in the Firebase console, Firestore > Rules, and publish.
- `CHANGELOG.md`: every version.

## Tests
`node tests/<name>.js index.html` for analytics, freestyle, launch, play_lanes and range. `tests/smoke_test.js` needs jsdom (see its first line).

## Publishing a version
1. Raise `appVer` in `index.html` and `v` in `version.json` to the same number.
2. Run the tests.
3. Merge to `main`.
