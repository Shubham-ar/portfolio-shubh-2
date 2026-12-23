import React from "react";

/** A framed image with crop marks and a caption. */
const Figure = ({
  src,
  alt,
  caption,
  className,
  eager = false,
}: {
  src?: string;
  alt: string;
  caption: string;
  /** Sizes and fits the image */
  className: string;
  eager?: boolean;
}) =>
  src ? (
    <figure className="min-w-0">
      <div className="crop-marks relative p-2">
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className={`w-full border border-ink/30 bg-white ${className}`}
        />
      </div>
      <figcaption className="label mt-1 px-2">{caption}</figcaption>
    </figure>
  ) : null;

export default Figure;
