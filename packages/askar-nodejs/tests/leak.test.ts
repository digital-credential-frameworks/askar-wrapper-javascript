import { setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'
import { Key, KeyAlgorithm, SignatureAlgorithm, type Store } from '@openwallet-foundation/askar-shared'
import * as koffi from 'koffi'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { setupWallet } from '../../askar-shared/tests/utils'
import { askarNodeJS } from '../src/index.js'

setFlagsFromString('--expose-gc')
const collectGarbage = runInNewContext('gc') as () => void

const ITERATIONS = 1000
const WARM_UP_ROUNDS = 4
const ROUNDS = 5

/**
 * The bytes that malloc handed out and that are not freed yet. Unlike RSS, this doesn't change when the allocator keeps
 * freed memory or V8 grows its heap
 */
const mallocInUse = (() => {
  if (process.platform === 'linux') {
    const MallInfo2 = koffi.struct({
      arena: 'size_t',
      ordblks: 'size_t',
      smblks: 'size_t',
      hblks: 'size_t',
      hblkhd: 'size_t',
      usmblks: 'size_t',
      fsmblks: 'size_t',
      uordblks: 'size_t',
      fordblks: 'size_t',
      keepcost: 'size_t',
    })
    const mallinfo2 = koffi.load('libc.so.6').func('mallinfo2', MallInfo2, [])
    return () => {
      const { uordblks, hblkhd } = mallinfo2()
      return Number(uordblks) + Number(hblkhd)
    }
  }
  if (process.platform === 'darwin') {
    const MallocStatistics = koffi.struct({
      blocks_in_use: 'uint',
      size_in_use: 'size_t',
      max_size_in_use: 'size_t',
      size_allocated: 'size_t',
    })
    const mallocZoneStatistics = koffi
      .load('/usr/lib/libSystem.B.dylib')
      .func('malloc_zone_statistics', 'void', ['void *', koffi.out(koffi.pointer(MallocStatistics))])
    return () => {
      const statistics = { size_in_use: 0 }
      mallocZoneStatistics(null, statistics)
      return Number(statistics.size_in_use)
    }
  }
})()

const memoryAfterGarbageCollection = async () => {
  // Finalizers and koffi's deferred frees run on the event loop, after the collection
  for (let i = 0; i < 4; i++) {
    collectGarbage()
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
  const { external, arrayBuffers } = process.memoryUsage()
  return { malloc: mallocInUse?.() ?? 0, external, arrayBuffers }
}

/**
 * Bytes that each call of `iteration` leaves behind, after a warm-up that fills the caches and grows the V8 heap. A leak
 * grows in every round. The median round ignores a single round where V8 grows its heap anyway
 */
const growthPerIteration = async (iteration: (index: number) => Promise<void>) => {
  let index = 0
  const round = async () => {
    for (let i = 0; i < ITERATIONS; i++) await iteration(index++)
    return await memoryAfterGarbageCollection()
  }

  for (let i = 0; i < WARM_UP_ROUNDS - 1; i++) await round()
  const measurements = [await round()]
  for (let i = 0; i < ROUNDS; i++) measurements.push(await round())
  const median = (kind: 'malloc' | 'external' | 'arrayBuffers') =>
    measurements
      .slice(1)
      .map((after, i) => (after[kind] - measurements[i][kind]) / ITERATIONS)
      .sort((a, b) => a - b)[Math.floor(ROUNDS / 2)]
  const growth = { malloc: median('malloc'), external: median('external'), arrayBuffers: median('arrayBuffers') }

  console.log(
    `${expect.getState().currentTestName}: ${Object.entries(growth)
      .map(([kind, bytes]) => `${kind} ${bytes.toFixed(0)}`)
      .join(', ')} bytes per iteration`
  )
  return growth
}

const message = new Uint8Array(64).fill(7)
const value = JSON.stringify({ data: 'x'.repeat(2000) })

describe('native memory', { timeout: 300_000 }, () => {
  let store: Store

  beforeEach(async () => {
    store = await setupWallet()

    const session = await store.openSession()
    for (let i = 0; i < 10; i++) {
      await session.insert({ category: 'leak', name: `scanned-${i}`, value, tags: { kind: 'scanned' } })
    }
    await session.close()
  })

  afterEach(async () => {
    await store.close(true)
  })

  // Before the entry lists of a scan and the strings that Askar returns were freed, this grew by about 30 kB per iteration
  test.skipIf(!mallocInUse)('does not grow with the operations of a server', async () => {
    const growth = await growthPerIteration(async (index) => {
      const name = `record-${index}`
      const session = await store.openSession()

      await session.insert({ category: 'leak', name, value, tags: { kind: 'inserted' } })
      await session.fetch({ category: 'leak', name })
      await session.fetchAll({ category: 'leak', tagFilter: { kind: 'inserted' } })
      await session.replace({ category: 'leak', name, value, tags: { kind: 'replaced' } })
      await store.scan({ category: 'leak', tagFilter: { kind: 'scanned' } }).fetchAll()
      await session.fetch({ category: 'leak', name: 'unknown' })
      // A duplicate: the error message is a string from Askar too
      await session.insert({ category: 'leak', name, value }).catch(() => undefined)

      const key = Key.generate(KeyAlgorithm.EcSecp256r1)
      const signature = key.signMessage({ message, sigType: SignatureAlgorithm.ES256 })
      const publicKey = Key.fromPublicBytes({ algorithm: KeyAlgorithm.EcSecp256r1, publicKey: key.publicBytes })
      publicKey.verifySignature({ message, signature, sigType: SignatureAlgorithm.ES256 })
      key.jwkPublic
      key.jwkThumbprint

      await session.insertKey({ name, key, tags: { kind: 'key' } })
      const fetched = await session.fetchKey({ name })
      await session.removeKey({ name })
      await session.remove({ category: 'leak', name })
      await session.close()

      key.handle.free()
      publicKey.handle.free()
      fetched?.key.handle.free()
    })

    expect(growth.malloc).toBeLessThan(256)
    expect(growth.external).toBeLessThan(64)
    expect(growth.arrayBuffers).toBeLessThan(64)
  })

  test('frees keys that are garbage collected without being freed', async () => {
    const keyFree = vi.spyOn(askarNodeJS.nativeAskar, 'askar_key_free')
    try {
      // Not through NativeAskar.instance: the tests check that every key created through it is freed
      for (let i = 0; i < 100; i++) askarNodeJS.keyGenerate({ algorithm: KeyAlgorithm.EcSecp256r1, ephemeral: false })
      await memoryAfterGarbageCollection()

      expect(keyFree).toHaveBeenCalledTimes(100)
    } finally {
      keyFree.mockRestore()
    }
  })
})
