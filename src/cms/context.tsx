import { createContext, useContext, useMemo, type ReactNode } from "react";
import { MEDIA } from "@/lib/media";
import definitions from "./definitions.json";
import sectionMap from "./section-map.json";
import type { CmsSnapshot, Json } from "./types";

const Context = createContext<CmsSnapshot>({});
const assetTokens = definitions.find((d) => d.id === "MEDIA")!.data as unknown as Record<
  string,
  string
>;
const builtInAssets: Record<string, string> = {};
for (const [key, token] of Object.entries(assetTokens))
  builtInAssets[token] = MEDIA[key as keyof typeof MEDIA];
export function CmsProvider({ data, children }: { data: CmsSnapshot; children: ReactNode }) {
  const resolved = useMemo(() => {
    const expanded = structuredClone(data);
    for (const section of sectionMap) {
      const value = data[section.id] as Record<string, Json> | undefined;
      if (!value) continue;
      for (const source of section.sources) {
        if (("local" in source && source.local) || value[source.key] === undefined) continue;
        expanded[source.document] = source.fields
          ? {
              ...((expanded[source.document] as Record<string, Json>) || {}),
              ...(value[source.key] as Record<string, Json>),
            }
          : value[source.key];
      }
    }
    const assets = { ...builtInAssets };
    const overrides = data.MEDIA as unknown as Record<string, string> | undefined;
    if (overrides)
      for (const [key, value] of Object.entries(overrides))
        if (assetTokens[key] && !value.startsWith("asset:")) assets[assetTokens[key]] = value;
    const resolve = (value: Json): Json => {
      if (typeof value === "string") return assets[value] ?? value;
      if (Array.isArray(value)) return value.map(resolve);
      if (value && typeof value === "object")
        return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, resolve(v)]));
      return value;
    };
    return Object.fromEntries(
      Object.entries(expanded).map(([key, value]) => [key, resolve(value)]),
    );
  }, [data]);
  return <Context.Provider value={resolved}>{children}</Context.Provider>;
}
export function useCms() {
  const data = useContext(Context);
  return useMemo(
    () => ({
      data,
      value: <T,>(id: string, fallback: T): T => (data[id] ?? fallback) as T,
      field: (section: string, key: string, fallback: string): string => {
        const value = (data[section] as Record<string, Json> | undefined)?.[key];
        return typeof value === "string" ? value : fallback;
      },
    }),
    [data],
  );
}
export function CmsText({
  section,
  field,
  fallback,
}: {
  section: string;
  field: string;
  fallback: string;
}) {
  return <>{useCms().field(section, field, fallback)}</>;
}
