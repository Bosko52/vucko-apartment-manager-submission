import { describe, expect, it } from "vitest";
import {
  calculateStats,
  formatDate,
  formatEur,
  reservationSchema,
  type ReservationFormValues,
} from "@/lib/reservations";
import { fieldErrors } from "@/lib/validation";

const valid: ReservationFormValues = {
  guest_name: "Milica Jovanović",
  check_in: "2027-01-10",
  check_out: "2027-01-14",
  guests: "3",
  total_price: "320",
  status: "confirmed",
  notes: "",
};

function errorsFor(overrides: Partial<ReservationFormValues>) {
  const result = reservationSchema.safeParse({ ...valid, ...overrides });
  return result.success ? {} : fieldErrors(result.error);
}

describe("reservation form validation", () => {
  it("accepts a complete reservation and converts numbers", () => {
    const result = reservationSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ guests: 3, total_price: 320, status: "confirmed" });
  });

  it("requires the guest name, dates, guest count and price", () => {
    const errors = errorsFor({
      guest_name: "  ",
      check_in: "",
      check_out: "",
      guests: "",
      total_price: "",
    });
    expect(Object.keys(errors).sort()).toEqual([
      "check_in",
      "check_out",
      "guest_name",
      "guests",
      "total_price",
    ]);
  });

  it("rejects a check-out that is not after the check-in", () => {
    expect(errorsFor({ check_out: "2027-01-10" })).toHaveProperty("check_out");
    expect(errorsFor({ check_out: "2027-01-09" })).toHaveProperty("check_out");
  });

  it("rejects a guest count below one or not whole", () => {
    expect(errorsFor({ guests: "0" })).toHaveProperty("guests");
    expect(errorsFor({ guests: "2.5" })).toHaveProperty("guests");
    expect(errorsFor({ guests: "abc" })).toHaveProperty("guests");
  });

  it("rejects a negative or non-numeric price and accepts a decimal comma", () => {
    expect(errorsFor({ total_price: "-5" })).toHaveProperty("total_price");
    expect(errorsFor({ total_price: "puno" })).toHaveProperty("total_price");
    const result = reservationSchema.safeParse({ ...valid, total_price: "120,50" });
    expect(result.data?.total_price).toBe(120.5);
  });

  it("allows only the three statuses", () => {
    expect(errorsFor({ status: "paid" })).toHaveProperty("status");
  });
});

describe("dashboard statistics", () => {
  it("counts reservations and sums only confirmed ones", () => {
    const stats = calculateStats([
      { status: "confirmed", total_price: 300 },
      { status: "confirmed", total_price: 150.5 },
      { status: "pending", total_price: 200 },
      { status: "cancelled", total_price: 999 },
    ]);
    expect(stats).toEqual({ total: 4, confirmed: 2, pending: 1, confirmedValue: 450.5 });
  });

  it("is all zeros with no reservations", () => {
    expect(calculateStats([])).toEqual({ total: 0, confirmed: 0, pending: 0, confirmedValue: 0 });
  });
});

describe("formatting", () => {
  it("shows prices in EUR and dates day first", () => {
    expect(formatEur(1250.5)).toBe("1.250,50 €");
    expect(formatDate("2026-12-19")).toBe("19.12.2026.");
  });
});
