import Image from "next/image";
import type { Img } from "@/lib/types";

/** Decorative when the alt text is empty in WordPress. */
export function Photo({
  img,
  sizes,
  className,
  priority,
}: {
  img: Img;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={img.url}
      width={img.width}
      height={img.height}
      alt={img.alt}
      sizes={sizes}
      className={className}
      preload={priority}
    />
  );
}
