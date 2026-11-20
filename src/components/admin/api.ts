export async function api<T = Record<string, unknown>>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw Error("The server returned an invalid response. Please try again.");
  }
  if (!response.ok) throw Error(data.error || "Request failed.");
  return data;
}
export const message = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong.";
