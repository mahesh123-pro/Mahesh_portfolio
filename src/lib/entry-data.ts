import type { EntryData } from "./registry";
export type { Entry, EntryData } from "./registry";
export const text = (data: EntryData | undefined, key: string) =>
  typeof data?.[key] === "string" ? (data[key] as string) : "";
export const list = (data: EntryData | undefined, key: string) =>
  Array.isArray(data?.[key]) ? (data[key] as string[]) : [];
