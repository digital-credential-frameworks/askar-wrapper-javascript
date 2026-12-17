import { KdfMethod, Store, StoreKeyMethod } from '@askar-ts/core'
import { utf8 } from './encoding'
import { createTemporaryDirectory, removeDirectory } from './files'

export const getRawKey = () => Store.generateRawKey(utf8('00000000000000000000000000000My1'))

let storeDirectory: Promise<string> | undefined

/**
 * The URI of a new SQLite file in a temporary directory, or the store in the URI environment variable (Node.js only).
 * For a Postgres URI, each call gets a new database on that server, which Askar creates on provision.
 */
export const createStoreUri = async () => {
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}`
  const uri = globalThis.process?.env?.URI
  if (uri?.startsWith('postgres')) {
    const url = new URL(uri)
    url.pathname = `/${name}`
    return url.toString()
  }
  if (uri) return uri

  storeDirectory ??= createTemporaryDirectory()
  return `sqlite://${await storeDirectory}/${name}.db`
}

/**
 * Removes the directory with the SQLite files of createStoreUri
 */
export const removeStoreDirectory = async () => {
  if (storeDirectory) await removeDirectory(await storeDirectory)
  storeDirectory = undefined
}

export const setupWallet = async () => {
  const key = getRawKey()

  return await Store.provision({
    recreate: true,
    uri: await createStoreUri(),
    keyMethod: new StoreKeyMethod(KdfMethod.Raw),
    passKey: key,
  })
}
