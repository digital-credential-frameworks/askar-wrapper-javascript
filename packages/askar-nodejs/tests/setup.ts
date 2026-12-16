// Register askar
import { askarNodeJS } from '@openwallet-foundation/askar-nodejs'
import { afterEach, expect } from 'vitest'

// The buffers that Askar returned and that are not freed yet, with the function that returned them. Malloc in the leak
// test is too noisy to see a small buffer that isn't freed, so every test checks that each buffer is freed
const openBuffers = new Map<object, string>()
const native = askarNodeJS.nativeAskar as unknown as Record<string, (...args: unknown[]) => unknown>
for (const [name, method] of Object.entries(native)) {
  native[name] = (...args) => {
    if (name === 'askar_buffer_free') openBuffers.delete(args[0] as object)

    // Askar returns a buffer in an empty object that koffi fills, an encrypted buffer has it in secretBuffer
    const outParameters = args.filter(
      (arg): arg is { data?: unknown; secretBuffer?: { data?: unknown } } =>
        typeof arg === 'object' && arg !== null && !Array.isArray(arg) && Object.keys(arg).length === 0
    )
    const result = method(...args)
    for (const outParameter of outParameters) {
      const buffer = outParameter.secretBuffer ?? outParameter
      if (buffer.data) openBuffers.set(buffer, name)
    }
    return result
  }
}

afterEach(() => {
  const open = [...openBuffers.values()].sort()
  openBuffers.clear()
  expect(open).toEqual([])
})
