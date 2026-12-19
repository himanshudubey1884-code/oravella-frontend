import { createFileRoute } from "@tanstack/react-router";
import { ColumnScrollGallery } from "@/components/gallery/ColumnScrollGallery";
import { GridZoomGallery } from "@/components/gallery/GridZoomGallery";

export const Route = createFileRoute("/gallery")({
  component: GalleryPage,
});

function GalleryPage() {
  return <ColumnScrollGallery afterColumns={<GridZoomGallery />} />;
}
