"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

export type ScrollGalleryImage = {
  label: string;
  caption?: string;
  version?: string;
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
};

type CaseStudyScrollGalleryProps = {
  images: ScrollGalleryImage[];
  zoomable?: boolean;
};

const zoomLevels = [1, 1.5, 2, 3];

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M12.5 15L7.5 10L12.5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M7.5 15L12.5 10L7.5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function contentBox(element: HTMLElement) {
  const style = getComputedStyle(element);
  return {
    width:
      element.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight),
    height:
      element.clientHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom),
  };
}

function GalleryImage({
  image,
  zoom,
  zoomable,
}: {
  image: ScrollGalleryImage;
  zoom: number;
  zoomable: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef({ x: 0, y: 0, left: 0, top: 0 });
  const draggingRef = useRef(false);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measure = () => setBox(contentBox(viewport));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (zoom !== 1 || !viewportRef.current) return;
    viewportRef.current.scrollTop = 0;
    viewportRef.current.scrollLeft = 0;
  }, [zoom]);

  const naturalWidth = image.width ?? 1440;
  const naturalHeight = image.height ?? 900;
  const fittedScale =
    zoomable && box.width > 0 && box.height > 0
      ? Math.min(box.width / naturalWidth, box.height / naturalHeight)
      : 0;
  const fittedWidth = fittedScale
    ? Math.floor(naturalWidth * fittedScale * zoom)
    : undefined;
  const fittedHeight = fittedScale
    ? Math.floor(naturalHeight * fittedScale * zoom)
    : undefined;
  const contained =
    fittedWidth !== undefined &&
    fittedHeight !== undefined &&
    fittedWidth <= box.width &&
    fittedHeight <= box.height;
  const canPan = zoomable && !contained && fittedWidth !== undefined;

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!canPan || event.button !== 0) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    event.preventDefault();
    viewport.setPointerCapture(event.pointerId);
    dragOrigin.current = {
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    };
    draggingRef.current = true;
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current || !viewportRef.current) return;
    const viewport = viewportRef.current;
    viewport.scrollLeft =
      dragOrigin.current.left - (event.clientX - dragOrigin.current.x);
    viewport.scrollTop =
      dragOrigin.current.top - (event.clientY - dragOrigin.current.y);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    viewportRef.current?.releasePointerCapture(event.pointerId);
    setDragging(false);
  }

  return (
    <div
      ref={viewportRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`h-full overflow-auto p-4 sm:p-6 ${
        contained ? "flex items-center justify-center" : ""
      } ${canPan ? (dragging ? "cursor-grabbing touch-none" : "cursor-grab touch-none") : ""}`}
    >
      {image.src ? (
        <Image
          src={image.src}
          alt={image.alt ?? image.label}
          width={naturalWidth}
          height={naturalHeight}
          unoptimized={zoomable}
          draggable={false}
          className="max-h-none max-w-none shrink-0"
          style={
            fittedWidth && fittedHeight
              ? { width: fittedWidth, height: fittedHeight }
              : { width: `${zoom * 100}%`, height: "auto" }
          }
        />
      ) : null}
    </div>
  );
}

export default function CaseStudyScrollGallery({
  images,
  zoomable = false,
}: CaseStudyScrollGalleryProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canGoPrevious, setCanGoPrevious] = useState(false);
  const [canGoNext, setCanGoNext] = useState(images.length > 1);
  const [zoomByLabel, setZoomByLabel] = useState<Record<string, number>>({});

  const updateArrows = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    setCanGoPrevious(scroller.scrollLeft > 8);
    setCanGoNext(
      scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 8,
    );
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    updateArrows();
    scroller.addEventListener("scrollend", updateArrows);
    const observer = new ResizeObserver(updateArrows);
    observer.observe(scroller);

    return () => {
      scroller.removeEventListener("scrollend", updateArrows);
      observer.disconnect();
    };
  }, [updateArrows, images.length]);

  function scrollBySlide(direction: -1 | 1) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const slides = [...scroller.querySelectorAll("figure")];
    const currentIndex = slides.findIndex(
      (slide) => slide.offsetLeft >= scroller.scrollLeft - 8,
    );
    const next = slides[currentIndex + direction];
    if (!next) return;

    scroller.scrollTo({ left: next.offsetLeft, behavior: "smooth" });
  }

  function changeZoom(label: string, direction: -1 | 1) {
    setZoomByLabel((current) => {
      const level = current[label] ?? 1;
      const index = zoomLevels.indexOf(level);
      const next = zoomLevels[index + direction];
      if (!next) return current;
      return { ...current, [label]: next };
    });
  }

  const hasMultiple = images.length > 1;

  return (
    <div className="relative pt-4">
      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
        tabIndex={0}
        aria-label="Screen gallery"
      >
        {images.map((image) => {
          const tag = image.version
            ? [image.version, image.caption].filter(Boolean).join(" ")
            : "";
          const zoom = zoomByLabel[image.label] ?? 1;

          return (
            <figure
              key={image.label}
              className="relative h-80 w-full shrink-0 snap-start overflow-hidden rounded-lg border border-border sm:h-[32rem]"
            >
              <GalleryImage image={image} zoom={zoom} zoomable={zoomable} />
              {tag && (
                <span className="absolute top-3 left-3 rounded bg-[#e23b32] px-2.5 py-1 text-sm font-medium text-white">
                  {tag}
                </span>
              )}
              {zoomable && (
                <div className="absolute right-3 bottom-3 z-10 flex gap-1">
                  <button
                    type="button"
                    onClick={() => changeZoom(image.label, -1)}
                    disabled={zoom <= zoomLevels[0]}
                    aria-label="Zoom out"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background/90 text-lg leading-none text-foreground shadow-sm transition-colors hover:bg-background disabled:cursor-default disabled:opacity-30"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => changeZoom(image.label, 1)}
                    disabled={zoom >= zoomLevels[zoomLevels.length - 1]}
                    aria-label="Zoom in"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background/90 text-lg leading-none text-foreground shadow-sm transition-colors hover:bg-background disabled:cursor-default disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              )}
            </figure>
          );
        })}
      </div>

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={() => scrollBySlide(-1)}
            disabled={!canGoPrevious}
            aria-label="Previous screen"
            className="absolute top-[calc(50%+0.5rem)] left-3 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background disabled:cursor-default disabled:opacity-30"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => scrollBySlide(1)}
            disabled={!canGoNext}
            aria-label="Next screen"
            className="absolute top-[calc(50%+0.5rem)] right-3 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background disabled:cursor-default disabled:opacity-30"
          >
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  );
}
