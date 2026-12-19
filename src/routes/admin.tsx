import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/components/admin/AdminApp";
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Orvella Content Studio" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminApp,
});
