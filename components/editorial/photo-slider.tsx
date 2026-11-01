"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type GalleryPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  focalPosition?: string;
};

export function PhotoSlider({
  photos,
  label,
  variant = "slider",
  priority = false,
}: {
  photos: readonly GalleryPhoto[];
  label: string;
  variant?: "slider" | "window";
  priority?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let previousWidth = element.clientWidth;
    const observer = new ResizeObserver(() => {
      const index = previousWidth
        ? Math.round(element.scrollLeft / previousWidth)
        : 0;
      previousWidth = element.clientWidth;
      element.scrollTo({
        left: index * element.clientWidth,
        behavior: "instant",
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function select(index: number, instant = false) {
    const element = track.current;
    if (!element) return;
    const next = Math.max(0, Math.min(photos.length - 1, index));
    element.scrollTo({
      left: next * element.clientWidth,
      behavior:
        instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
    });
  }
  function move(direction: number, instant = false) {
    const element = track.current;
    if (!element || !element.clientWidth) return;
    select(
      Math.round(element.scrollLeft / element.clientWidth) + direction,
      instant,
    );
  }
  if (!photos.length) return null;
  if (variant === "window")
    return (
      <div
        className="photo-window"
        data-photo-count={Math.min(4, photos.length)}
        role="region"
        aria-label={label + " photos"}
      >
        {photos.slice(0, 4).map((photo) => (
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

  return (
    <div
      className="photo-slider gallery-refined"
      role="region"
      aria-label={label + " photos"}
      aria-roledescription="carousel"
      data-photo-count={photos.length}
    >
      <div className="gallery-stage">
        <div
          ref={track}
          className="photo-track"
          tabIndex={0}
          aria-label={label + ": use left and right arrow keys to browse"}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1, true);
            }
          }}
          onScroll={() => {
            const element = track.current;
            if (element?.clientWidth)
              setCurrent(
                Math.max(
                  0,
                  Math.min(
                    photos.length - 1,
                    Math.round(element.scrollLeft / element.clientWidth),
                  ),
                ),
              );
          }}
        >
          {photos.map((photo, index) => (
            <figure
              className="photo-slide"
              key={photo.src}
              role="group"
              aria-label={index + 1 + " of " + photos.length}
            >
              <div className="mosaic-image-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading={priority && index === 0 ? "eager" : "lazy"}
                  fetchPriority={priority && index === 0 ? "high" : "auto"}
                  decoding="async"
                  style={{ objectPosition: photo.focalPosition ?? "50% 50%" }}
                />
              </div>
            </figure>
          ))}
        </div>
        {photos.length > 1 && (
          <div className="gallery-navigation">
            <button
              type="button"
              onClick={(event) => move(-1, event.detail === 0)}
              disabled={current === 0}
              aria-label={"Previous " + label + " photo"}
            >
              <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(event) => move(1, event.detail === 0)}
              disabled={current === photos.length - 1}
              aria-label={"Next " + label + " photo"}
            >
              <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <p className="gallery-caption">
        {photos[current]?.caption ?? photos[current]?.alt}
      </p>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        Photo {current + 1} of {photos.length}
      </span>
      {photos.length > 1 && (
        <div
          className="photo-thumbnails"
          aria-label={"Choose a " + label + " photo"}
        >
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              onClick={(event) => select(index, event.detail === 0)}
              aria-label={
                "Show " +
                label +
                " photo " +
                (index + 1) +
                ": " +
                (photo.caption ?? photo.alt)
              }
              aria-current={index === current ? "true" : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt=""
                width={photo.width}
                height={photo.height}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
