---
'@openwallet-foundation/askar-nodejs': minor
'@openwallet-foundation/askar-react-native': minor
'@openwallet-foundation/askar-shared': minor
---

feat: add `Store.setDatabasePassword` to change the password Askar uses for new database connections, e.g. to refresh an expiring IAM token. Only PostgreSQL stores support it. Connections that are already open keep working.

```ts
await store.setDatabasePassword(newToken)
```
