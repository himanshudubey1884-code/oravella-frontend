import { BOOKING_SERVICES } from "@/lib/booking-constants";
import { useCms } from "./context";
export function useBookingServices() {
  const defaults = BOOKING_SERVICES.map(({ icon, ...service }) => service);
  const items = useCms().value("BOOKING_SERVICES", defaults);
  return items.map((service) => ({
    ...service,
    icon: BOOKING_SERVICES.find((item) => item.id === service.id)?.icon ?? BOOKING_SERVICES[0].icon,
  }));
}
