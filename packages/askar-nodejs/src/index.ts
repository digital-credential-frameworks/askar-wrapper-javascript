import { NativeAskar } from '@askar-ts/core'
import { NodeJSAskar } from './NodeJSAskar'

export const askarNodeJS = new NodeJSAskar()
NativeAskar.register(askarNodeJS)

export * from '@askar-ts/core'
