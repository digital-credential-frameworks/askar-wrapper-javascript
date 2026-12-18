---
'@askar-ts/react-native': minor
---

the React Native package no longer supports PostgreSQL stores. The Askar iOS and Android libraries are now built without PostgreSQL, so opening or provisioning a `postgres://` store fails with an `Unsupported` error. Use SQLite on mobile.
