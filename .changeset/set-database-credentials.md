---
'@askar-ts/nodejs': patch
'@askar-ts/react-native': patch
'@askar-ts/core': patch
---

feat: add `Store.setDatabaseCredentials` to change the username and password Askar uses for new database connections, e.g. after a rotation that alternates between two users. Only PostgreSQL stores support it.

```ts
await store.setDatabaseCredentials({ username, password })
```
