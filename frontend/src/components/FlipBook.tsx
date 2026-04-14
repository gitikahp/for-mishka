import { useState, useCallback, useEffect } from "react";
import type { FlipbookPage } from "../types";
import { PAGE_WIDTH, PAGE_HEIGHT } from "../types";

interface FlipBookProps {
  pages: FlipbookPage[];
  scale?: number;
}

interface Leaf {
  front: FlipbookPage;
  back: FlipbookPage | null;
}

export function FlipBook({ pages, scale = 0.52 }: FlipBookProps) {
  // Pair pages into leaves: leaf 0 front=cover, back=page1; leaf 1 front=page2, back=page3; etc.
  const leaves: Leaf[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    leaves.push({ front: pages[i], back: pages[i + 1] ?? null });
  }

  const [flippedCount, setFlippedCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [flippingIndex, setFlippingIndex] = useState<number | null>(null);

  const totalLeaves = leaves.length;

  const flipNext = useCallback(() => {
    if (isAnimating || flippedCount >= totalLeaves) return;
    setFlippingIndex(flippedCount);
    setIsAnimating(true);
    setFlippedCount((c) => c + 1);
    setTimeout(() => {
      setIsAnimating(false);
      setFlippingIndex(null);
    }, 800);
  }, [isAnimating, flippedCount, totalLeaves]);

  const flipPrev = useCallback(() => {
    if (isAnimating || flippedCount <= 0) return;
    setFlippingIndex(flippedCount - 1);
    setIsAnimating(true);
    setFlippedCount((c) => c - 1);
    setTimeout(() => {
      setIsAnimating(false);
      setFlippingIndex(null);
    }, 800);
  }, [isAnimating, flippedCount]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") flipNext();
      if (e.key === "ArrowLeft") flipPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [flipNext, flipPrev]);

  const getZIndex = (index: number) => {
    if (index === flippingIndex) return totalLeaves + 1;
    if (index < flippedCount) return index + 1;
    return totalLeaves - index + flippedCount;
  };

  const spreadW = PAGE_WIDTH * 2;

  // When cover is closed (flippedCount=0), shift scene left so cover is centered.
  // When all flipped (back cover), shift right so back cover is centered.
  // Otherwise, show full spread centered.
  const isBookClosed = flippedCount === 0;
  const isBookFullyOpen = flippedCount >= totalLeaves;
  const sceneOffset = isBookClosed
    ? -PAGE_WIDTH / 2
    : isBookFullyOpen
      ? PAGE_WIDTH / 2
      : 0;

  return (
    <div
      className="flipbook-wrapper"
      style={{ transform: `scale(${scale})`, transformOrigin: "center center" }}
    >
      <button
        className="flip-nav flip-prev"
        onClick={flipPrev}
        disabled={flippedCount === 0 || isAnimating}
        aria-label="Previous page"
      >
        &#8249;
      </button>
      <button
        className="flip-nav flip-next"
        onClick={flipNext}
        disabled={flippedCount >= totalLeaves || isAnimating}
        aria-label="Next page"
      >
        &#8250;
      </button>

      <div
        className="flipbook-scene"
        style={{
          width: spreadW,
          height: PAGE_HEIGHT,
          perspective: "2400px",
          transform: `translateX(${sceneOffset}px)`,
          transition: "transform 0.8s cubic-bezier(0.645, 0.045, 0.355, 1)",
        }}
      >
        {leaves.map((leaf, i) => {
          const isFlipped = i < flippedCount;
          return (
            <div
              key={leaf.front.id}
              className={`flip-page ${isFlipped ? "flipped" : ""}`}
              style={{
                zIndex: getZIndex(i),
                left: PAGE_WIDTH,
                width: PAGE_WIDTH,
                height: PAGE_HEIGHT,
              }}
              onClick={() => {
                if (isAnimating) return;
                if (!isFlipped && i === flippedCount) flipNext();
                if (isFlipped && i === flippedCount - 1) flipPrev();
              }}
            >
              {/* Front face - visible on the right side when not flipped */}
              <div
                className="flip-page-front"
                style={{ backgroundColor: leaf.front.backgroundColor }}
              >
                <PageContent page={leaf.front} />
              </div>
              {/* Back face - visible on the left side when flipped */}
              <div
                className="flip-page-back"
                style={{
                  backgroundColor: leaf.back?.backgroundColor || "#f5f0e8",
                }}
              >
                {leaf.back && <PageContent page={leaf.back} />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PageContent({ page }: { page: FlipbookPage }) {
  return (
    <div className="page-content">
      {page.images.map((img) => (
        <img
          key={img.id}
          src={img.src}
          alt=""
          style={{
            position: "absolute",
            left: img.x,
            top: img.y,
            width: img.width,
            height: img.height,
          }}
          draggable={false}
        />
      ))}
    </div>
  );
}
