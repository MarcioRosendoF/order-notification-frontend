const STORAGE_KEY = "customerId"

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const isUuid = (value: string | null | undefined): value is string =>
  typeof value === "string" && UUID_PATTERN.test(value)

export function getCustomerId(): string {
  const stored = localStorage.getItem(STORAGE_KEY)
  return isUuid(stored) ? stored : rotateCustomerId()
}

export function rotateCustomerId(): string {
  const id = crypto.randomUUID()
  localStorage.setItem(STORAGE_KEY, id)
  return id
}
