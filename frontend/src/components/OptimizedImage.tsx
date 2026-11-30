import type {
  ImgHTMLAttributes,
} from "react";

type OptimizedImageProps =
  Omit<
    ImgHTMLAttributes<HTMLImageElement>,
    | "loading"
    | "srcSet"
  > & {
    priority?: boolean;
    responsive?: boolean;
    widths?: number[];
  };

function addWidth(
  src: string,
  width: number
) {
  try {
    const url =
      new URL(
        src,
        window.location.origin
      );

    if (
      !url.pathname.includes(
        "/uploads/"
      )
    ) {
      return null;
    }

    url.searchParams.set(
      "w",
      String(width)
    );

    return url.toString();
  } catch {
    return null;
  }
}

function OptimizedImage({
  src,
  alt,
  priority = false,
  responsive = true,
  widths = [
    480,
    768,
    1024,
    1440,
    1920,
  ],
  sizes =
    "100vw",
  decoding =
    "async",
  ...props
}: OptimizedImageProps) {
  if (!src) {
    return null;
  }

  const srcSet =
    responsive
      ? widths
          .map(
            (width) => {
              const url =
                addWidth(
                  src,
                  width
                );

              return url
                ? `${url} ${width}w`
                : null;
            }
          )
          .filter(Boolean)
          .join(", ")
      : "";

  return (
    <img
      {...props}
      src={src}
      alt={alt || ""}
      loading={
        priority
          ? "eager"
          : "lazy"
      }
      fetchPriority={
        priority
          ? "high"
          : "auto"
      }
      decoding={
        decoding
      }
      sizes={
        srcSet
          ? sizes
          : undefined
      }
      srcSet={
        srcSet ||
        undefined
      }
    />
  );
}

export default OptimizedImage;
