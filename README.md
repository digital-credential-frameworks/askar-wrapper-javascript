# Askar Wrapper JavaScript

Wrapper for Node.js and React Native around [Askar](https://github.com/digital-credential-frameworks/askar)

## Setup

You can import all types and classes from the `@askar-ts/nodejs` or `@askar-ts/react-native` library:

```typescript
import { Key, KeyAlgorithm } from "@askar-ts/nodejs";

const seed = Uint8Array.from(Buffer.from("testseed000000000000000000000001"));
const key = Key.fromSeed({ algorithm: KeyAlgorithm.Bls12381G1, seed });
```

> **Note**: If you want to use this library in a cross-platform environment you need to import methods from the `@askar-ts/core` package instead. This is a platform independent package that allows to register the native bindings. The `@askar-ts/nodejs` and `@askar-ts/react-native` packages use this package under the hood. See the [Askar Core README](https://github.com/digital-credential-frameworks/askar-wrapper-javascript/tree/main/packages/askar-core/README.md) for documentation on how to use this package.

## Version Compatibility

The JavaScript wrapper is versioned independently from the native bindings. The following table shows the compatibility between the different versions. This library has been tested with specific Node.JS and React Native versions. Newer or older versions might also work, but they have not been tested.

| JavaScript Wrapper | Askar  | React Native | Node.JS    |
| ------------------ | ------ | ------------ | ---------- |
| v0.3.0 - v0.3.1    | v0.4.1 | -            | -          |
| v0.4.0 - v0.4.2    | v0.4.5 | 0.75 - 0.79  | 18, 20, 22 |
| v0.4.3             | v0.4.6 | 0.75 - 0.79  | 18, 20, 22 |
| v0.5.0             | v0.5.0 | 0.75 - 0.81  | 18, 20, 22 |
| v0.6.0             | v0.5.0 | 0.75 - 0.81  | 20, 22, 24 |
| v0.7.0 - v0.7.1    | v0.5.0 | 0.79 - 0.88  | 22, 24, 26 |
| v0.8.0             | v0.6.1 | 0.79 - 0.88  | 22, 24, 26 |
