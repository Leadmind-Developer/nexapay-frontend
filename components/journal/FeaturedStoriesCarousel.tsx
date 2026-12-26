"use client";

import {
  Children,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type TouchEvent,
} from "react";

interface FeaturedStoriesCarouselProps {
  children: ReactNode;
}

export default function FeaturedStoriesCarousel({
  children,
}: FeaturedStoriesCarouselProps) {
  const slides = Children.toArray(children);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const slideCount = slides.length;
  const hasMultipleSlides = slideCount > 1;

  const goToNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % slideCount);
  }, [slideCount]);

  const goToPrevious = useCallback(() => {
    setActiveIndex(
      (current) => (current - 1 + slideCount) % slideCount
    );
  }, [slideCount]);

  const goToSlide = (index: number) => {
    setActiveIndex(index);
  };

  useEffect(() => {
    if (!hasMultipleSlides || paused) return;

    const interval = window.setInterval(goToNext, 6000);

    return () => window.clearInterval(interval);
  }, [goToNext, hasMultipleSlides, paused]);

  useEffect(() => {
    if (activeIndex >= slideCount) {
      setActiveIndex(0);
    }
  }, [activeIndex, slideCount]);

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    setTouchStart(event.touches[0]?.clientX ?? null);
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStart === null) return;

    const touchEnd = event.changedTouches[0]?.clientX;

    if (touchEnd === undefined) return;

    const difference = touchStart - touchEnd;

    if (Math.abs(difference) > 50) {
      if (difference > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }

    setTouchStart(null);
  }

  if (slideCount === 0) return null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      onTouchStart={hasMultipleSlides ? handleTouchStart : undefined}
      onTouchEnd={hasMultipleSlides ? handleTouchEnd : undefined}
      aria-roledescription="carousel"
      aria-label="Featured stories"
    >
      <div aria-live="off">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={index === activeIndex ? "block" : "hidden"}
            aria-hidden={index !== activeIndex}
          >
            {slide}
          </div>
        ))}
      </div>

      {hasMultipleSlides && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={`Go to featured story ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all ${
                  index === activeIndex
                    ? "w-8 bg-[#39358c]"
                    : "w-2.5 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous featured story"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 text-[#39358c] transition hover:border-[#39358c] hover:bg-[#f4f3ff]"
            >
              <span aria-hidden="true">←</span>
            </button>

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next featured story"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 text-[#39358c] transition hover:border-[#39358c] hover:bg-[#f4f3ff]"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}