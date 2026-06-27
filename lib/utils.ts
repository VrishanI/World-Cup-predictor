export const formatPct = (value: number) => `${(value * 100).toFixed(1)}%`;

export const formatDecimal = (value: number) => value.toFixed(2);

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / (values.length || 1);
