# Askar React Native

Wrapper for React Native around Askar.

See the [project README](https://github.com/digital-credential-frameworks/askar-wrapper-javascript) for version compatability between Askar and this JavaScript Wrapper.

## Requirements

This library requires and has been tested with React Native version `0.75.x` and `0.76.x`. Newer versions might also work, but they have not been tested.

## Installation

```sh
yarn add @askar-ts/react-native
```

## Setup

You can import all types and classes from the `@askar-ts/react-native` library:

```typescript
import { Key, KeyAlgorithm } from "@askar-ts/react-native";

const seed = Uint8Array.from(Buffer.from("testseed000000000000000000000001"));
const key = Key.fromSeed({ algorithm: KeyAlgorithm.Bls12381G1, seed });
```

> **Note**: If you want to use this library in a cross-platform environment you need to import methods from the `@askar-ts/core` package instead. This is a platform independent package that allows to register the native bindings. The `@askar-ts/react-native` package uses this package under the hood. See the [Askar Core README](https://github.com/digital-credential-frameworks/askar-wrapper-javascript/tree/main/packages/askar-core/README.md) for documentation on how to use this package.
