import { useMemo } from "react";
import * as defaults from "@/lib/constants";
import * as media from "@/lib/media";
import { useCms } from "./context";

export function useSiteData() {
  const cms = useCms();
  return useMemo(() => {
    const data = { ...defaults, ...media };
    for (const key of Object.keys(data)) {
      if (typeof data[key as keyof typeof data] !== "function" && cms.data[key] !== undefined)
        Object.assign(data, { [key]: cms.data[key] });
    }
    data.waLink = (message: string) =>
      `https://wa.me/${data.SITE.whatsappRaw}?text=${encodeURIComponent(message)}`;
    data.WHATSAPP_URL = data.waLink("Hello Orvella Salon, I would like to book an appointment.");
    data.SOCIAL_LINKS = {
      instagram: data.SITE.instagram,
      whatsapp: `https://wa.me/${data.SITE.whatsappRaw}`,
      phone: `tel:${data.SITE.phoneRaw}`,
      email: `mailto:${data.SITE.email}`,
    };
    return data;
  }, [cms]);
}
