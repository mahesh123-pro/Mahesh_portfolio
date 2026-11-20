export type ColorPreference = "light" | "dark" | "system";
export function resolveColorScheme(
  preference: string | null,
  systemLight: boolean,
): "light" | "dark" {
  return preference === "light" || preference === "dark"
    ? preference
    : systemLight
      ? "light"
      : "dark";
}
