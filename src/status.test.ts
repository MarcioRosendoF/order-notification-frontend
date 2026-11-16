import { describe, expect, it } from "vitest"
import { ALLOWED_TRANSITIONS, canTransition, statusLabel } from "./status"
import type { OrderStatus } from "./types"

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "CANCELLED"]

const ALLOWED = new Set([
  "PENDING>CONFIRMED",
  "PENDING>CANCELLED",
  "CONFIRMED>CANCELLED",
])

describe("canTransition", () => {
  for (const from of STATUSES) {
    for (const to of STATUSES) {
      const allowed = ALLOWED.has(`${from}>${to}`)

      it(`${allowed ? "allows" : "blocks"} ${from} -> ${to}`, () => {
        expect(canTransition(from, to)).toBe(allowed)
      })
    }
  }
})

describe("ALLOWED_TRANSITIONS", () => {
  it("covers every status", () => {
    expect(Object.keys(ALLOWED_TRANSITIONS).sort()).toEqual(
      [...STATUSES].sort(),
    )
  })

  it("keeps CANCELLED as a terminal status", () => {
    expect(ALLOWED_TRANSITIONS.CANCELLED).toEqual([])
  })
})

describe("statusLabel", () => {
  it("labels each status", () => {
    expect(STATUSES.map(statusLabel)).toEqual([
      "Pending",
      "Confirmed",
      "Cancelled",
    ])
  })
})
