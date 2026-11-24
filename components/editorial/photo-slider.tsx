export type GalleryPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  focalPosition?: string;
};

type PhotoSliderProps = {
  photos: readonly GalleryPhoto[];
  label: string;
  variant?: "slider" | "window";
  priority?: boolean;
};

export function PhotoSlider({
  photos,
  label,

  priority = false,
}: PhotoSliderProps) {
  if (!photos.length) return null;

    return (
      <div
        className="photo-window"
        data-photo-count={Math.min(4, photos.length)}
        role="region"
        aria-label={label + " photos"}
      >
        {photos.map((photo) => (
          <figure key={photo.src}>
            <a
              href={photo.src}
              target="_blank"
              rel="noreferrer"
              aria-label={"Open photo: " + photo.alt}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
              />
            </a>
            {photo.caption && <figcaption>{photo.caption}</figcaption>}
          </figure>
        ))}
      </div>
    );

}
