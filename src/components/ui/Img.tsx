import Image from "next/image";
import type { ImageRef } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/**
 * next/image with a calm limestone background, so planned images that Gemini has not generated yet
 * (see .ai/image-requests.md) show as a calm colour block instead of a broken icon.
 */
export function Img({
  image,
  className,
  sizes = "100vw",
  priority,
  fill = true,
  imgClassName,
  raw = false,
}: {
  image: ImageRef;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
  imgClassName?: string;
  /** skip the site-wide photo treatment (.foto), e.g. for drawings or renders */
  raw?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-kalk text-transparent", className)}>
      {fill ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          className={cn("object-cover", !raw && "foto", imgClassName)}
        />
      ) : (
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} priority={priority} className={cn(!raw && "foto", imgClassName)} />
      )}
    </div>
  );
}
