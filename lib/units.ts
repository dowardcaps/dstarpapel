import type { Unit } from "./types";

const INCHES_PER_UNIT: Record<Unit, number> = {
  in: 1,
  ft: 12,
  cm: 1 / 2.54,
  mm: 1 / 25.4,
  m: 1 / 0.0254,
};

export const UNITS: { value: Unit; label: string }[] = [
  { value: "in", label: "inches" },
  { value: "ft", label: "feet" },
  { value: "cm", label: "cm" },
  { value: "mm", label: "mm" },
  { value: "m", label: "meters" },
];

export const toInches = (value: number, unit: Unit) => value * INCHES_PER_UNIT[unit];
export const fromInches = (inches: number, unit: Unit) => inches / INCHES_PER_UNIT[unit];
export const inchesToPoints = (inches: number) => inches * 72;

export const formatNumber = (value: number, digits = 3) => String(Number(value.toFixed(digits)));
