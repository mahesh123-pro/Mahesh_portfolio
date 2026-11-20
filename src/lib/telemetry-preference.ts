export function telemetryAllowed({
  optOut,
  dnt,
  gpc,
}: {
  optOut?: boolean;
  dnt?: string | null;
  gpc?: boolean;
}) {
  return !optOut && dnt !== "1" && !gpc;
}
