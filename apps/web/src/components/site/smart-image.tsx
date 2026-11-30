import NextImage, { type ImageProps } from "next/image";

/** next/image that skips optimisation for admin uploads (/api/media/…) and external links. */
export default function Image(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const external = src.startsWith("/api/") || /^https?:\/\//.test(src);
  return <NextImage {...props} unoptimized={props.unoptimized || external} />;
}
