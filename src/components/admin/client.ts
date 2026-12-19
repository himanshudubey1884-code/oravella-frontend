import definitions from "@/cms/definitions.json";
import { MEDIA } from "@/lib/media";
let csrf = "";
export const setCsrf = (value: string) => {
  csrf = value;
};
export async function api<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/cms/${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof Uint8Array ? {} : { "Content-Type": "application/json" }),
      "X-CSRF-Token": csrf,
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new Event("cms:unauthorized"));
    throw new Error(data.error || "Request failed.");
  }
  return data;
}
export function assetUrl(value: string) {
  if (!value.startsWith("asset:")) return value;
  const assets = definitions.find((d) => d.id === "MEDIA")!.data as unknown as Record<
    string,
    string
  >;
  const key = Object.keys(assets).find((key) => assets[key] === value);
  return key ? MEDIA[key as keyof typeof MEDIA] : "";
}
export const label = (key: string) =>
  key === "href"
    ? "Link URL"
    : key
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replaceAll("_", " ")
        .replace(/^./, (c) => c.toUpperCase());
export const dateLabel = (date: string) =>
  new Date(date.includes("T") ? date : date + "Z").toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
