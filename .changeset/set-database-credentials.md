---
'@askar-ts/nodejs': patch
'@askar-ts/react-native': patch
'@askar-ts/core': patch
---

feat: add `Store.setDatabaseCredentials` and `Store.setDatabasePassword` to change the credentials Askar uses for new database connections. Use `setDatabaseCredentials` after a rotation that alternates between two users, and `setDatabasePassword` to refresh an expiring IAM token. Only PostgreSQL stores support them. Connections that are already open keep working.

```ts
await store.setDatabaseCredentials({ username, password })
await store.setDatabasePassword(newToken)
```
