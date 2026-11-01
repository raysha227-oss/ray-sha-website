import type { GalleryPhoto } from "./photo-slider";

export function JournalPhoto({
  photo,
  priority = false,
  className = "",
}: {
  photo: GalleryPhoto;
  priority?: boolean;
  className?: string;
}) {
  return (
    <figure className={`journal-photo ${className}`}>
      <a
        href={photo.src}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open photograph: ${photo.alt}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
        />
      </a>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  );
}
