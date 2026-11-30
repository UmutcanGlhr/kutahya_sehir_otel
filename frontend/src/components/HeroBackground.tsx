import {
  useEffect,
  useState,
} from "react";

import OptimizedImage from "./OptimizedImage";

function HeroBackground({
  images,
  activeIndex,
  alt,
}: {
  images: string[];
  activeIndex: number;
  alt: string;
}) {
  const [
    loadedIndexes,
    setLoadedIndexes,
  ] = useState<
    Set<number>
  >(
    () =>
      new Set(
        images.length
          ? [0]
          : []
      )
  );

  useEffect(() => {
    if (
      !images.length
    ) {
      return;
    }

    const nextIndex =
      activeIndex ===
      images.length - 1
        ? 0
        : activeIndex + 1;

    setLoadedIndexes(
      (current) => {
        const next =
          new Set(
            current
          );

        next.add(
          activeIndex
        );

        next.add(
          nextIndex
        );

        return next;
      }
    );
  }, [
    activeIndex,
    images.length,
  ]);

  return (
    <div className="absolute inset-0">
      {images.map(
        (
          image,
          index
        ) => {
          if (
            !loadedIndexes.has(
              index
            )
          ) {
            return null;
          }

          return (
            <OptimizedImage
              key={`${image}-${index}`}
              src={image}
              alt={`${alt} ${
                index + 1
              }`}
              priority={
                index === 0
              }
              sizes="100vw"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1800ms] ease-in-out ${
                activeIndex ===
                index
                  ? "scale-100 opacity-100"
                  : "scale-[1.035] opacity-0"
              }`}
            />
          );
        }
      )}

      <div className="absolute inset-0 bg-black/40" />

      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 to-black/70" />
    </div>
  );
}

export default HeroBackground;
