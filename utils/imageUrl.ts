import createImageUrlBuilder from "@sanity/image-url";

// Kept apart from sanity.ts so the browser bundle doesn't include the Sanity client.
const builder = createImageUrlBuilder({
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
});

/**
 * Sized, modern-format image URL. Pass roughly 2x the displayed size.
 * With a height, the image is cropped around the hotspot set in Sanity.
 */
export const imageUrl = (source: any, width: number, height?: number) => {
  if (!source?.asset) return undefined;
  const image = builder.image(source).width(width).auto("format");
  return height
    ? image.height(height).fit("crop").url()
    : image.fit("max").url();
};
