import NextImage, { type ImageProps } from "next/image";

/** next/image that skips optimisation for admin uploads (/api/media/…), external links and SVG logos.
 *  Photos are served at quality 90 (Next's default of 75 makes faces and newspaper text look soft). */
export default function Image(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const external = src.startsWith("/api/") || /^https?:\/\//.test(src) || /\.svg($|\?)/i.test(src);
  return <NextImage quality={90} {...props} unoptimized={props.unoptimized || external} />;
}
