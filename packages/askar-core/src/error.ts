/**
 * The error codes of Askar
 */
export enum AskarErrorCode {
  Success = 0,
  Backend = 1,
  Busy = 2,
  Duplicate = 3,
  Encryption = 4,
  Input = 5,
  NotFound = 6,
  Unexpected = 7,
  Unsupported = 8,
  /**
   * The store backend rejected the credentials, e.g. an expired or rotated database password
   */
  Unauthorized = 9,
  Custom = 100,
}

export type AskarErrorObject = {
  code: number
  message: string | null
}

export class AskarError extends Error {
  public readonly code: number

  public constructor({ code, message }: AskarErrorObject) {
    super(message ?? 'No message provided from Askar')
    this.code = code
  }

  public static customError({ message }: { message: string }) {
    return new AskarError({ message, code: 100 })
  }
}

export function handleInvalidNullResponse<T extends null | unknown>(response: T): Exclude<T, null> {
  if (response === null) {
    throw AskarError.customError({ message: 'Invalid response. Expected value but received null' })
  }

  return response as Exclude<T, null>
}
