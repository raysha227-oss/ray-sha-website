"use client";
import { useRef, useState } from "react";
import type { GalleryPhoto } from "./photo-slider";
export function JournalPhoto({
  photo,
  priority = false,
  className = "",
  previewSrc,
}: {
  photo: GalleryPhoto;
  priority?: boolean;
  className?: string;
  previewSrc?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [loaded, setLoaded] = useState(false);
  return (
    <figure className={"print " + className}>
      <a
        href={photo.src}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          event.preventDefault();
          setLoaded(true);
          dialog.current?.showModal();
        }}
        aria-label={"Enlarge photograph: " + photo.alt}
      >
        <img
          src={previewSrc ?? photo.src}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          loading={priority ? "eager" : "lazy"}
        />
      </a>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={photo.alt}
        data-lenis-prevent
      >
        <button
          autoFocus
          className="menu-key"
          onClick={() => dialog.current?.close()}
        >
          Close ×
        </button>
        {loaded && <img src={photo.src} alt={photo.alt} />}
        <p>{photo.caption}</p>
      </dialog>
    </figure>
  );
}
