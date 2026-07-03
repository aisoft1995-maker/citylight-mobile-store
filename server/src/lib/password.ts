import { hash as argonHash, verify as argonVerify } from '@node-rs/argon2'

// Thin wrapper over @node-rs/argon2 so the hashing backend lives in one place.
// ponytail: if @node-rs/argon2 ever fails to install (no prebuilt binary),
// swap these two calls for bcryptjs — nothing else in the app touches it.
export function hashPassword(plain: string): Promise<string> {
  return argonHash(plain)
}

export async function verifyPassword(hashed: string, plain: string): Promise<boolean> {
  try {
    return await argonVerify(hashed, plain)
  } catch {
    return false
  }
}
