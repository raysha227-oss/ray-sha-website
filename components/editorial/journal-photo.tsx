"use client";
import { useEffect, useRef, useState } from "react";
import type { GalleryPhoto } from "./photo-slider";
import { lockSmoothScroll, unlockSmoothScroll } from "@/lib/scroll-bus";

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
  const scrollLockedRef = useRef(false);
  const [loaded, setLoaded] = useState(false);

  function lockScroll() {
    if (!scrollLockedRef.current) {
      scrollLockedRef.current = true;
      lockSmoothScroll();
    }
  }

  function unlockScroll() {
    if (scrollLockedRef.current) {
      scrollLockedRef.current = false;
      unlockSmoothScroll();
    }
  }

  useEffect(() => {
    const el = dialog.current;
    return () => {
      if (el?.open) {
        el.close();
      }
      if (scrollLockedRef.current) {
        scrollLockedRef.current = false;
        unlockSmoothScroll();
      }
    };
  }, []);

  function openLightbox() {
    setLoaded(true);
    lockScroll();
    const el = dialog.current;
    if (el && !el.open) {
      el.showModal();
    }
  }

  function closeLightbox() {
    const el = dialog.current;
    if (el?.open) {
      el.close();
    } else {
      unlockScroll();
    }
  }

  return (
    <figure className={className ? `print ${className}` : "print"}>
      <a
        href={photo.src}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          event.preventDefault();
          openLightbox();
        }}
        aria-label={"Enlarge photograph: " + photo.alt}
      >
        <img
          src={previewSrc ?? photo.src}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      </a>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={photo.alt}
        data-lenis-prevent
        onClose={() => {
          unlockScroll();
          setLoaded(false);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) {
            closeLightbox();
          }
        }}
      >
        <button
          type="button"
          autoFocus
          className="menu-key"
          onClick={closeLightbox}
        >
          Close ×
        </button>
        {loaded && <img src={photo.src} alt={photo.alt} decoding="async" />}
        <p>{photo.caption}</p>
      </dialog>
    </figure>
  );
}
