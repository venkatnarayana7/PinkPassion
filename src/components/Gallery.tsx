import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ImagePlus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useContent } from "../lib/content";
import { galleryCategories } from "../lib/defaults";
import { Eyebrow, Modal, Picture } from "./UI";
export function Gallery({ full = false }: { full?: boolean }) {
  const { data } = useContent();
  const [filter, setFilter] = useState("All"),
    [index, setIndex] = useState<number | null>(null);
  const touch = useRef(0);
  const filtered = data.gallery.filter(
    (i) => filter === "All" || i.category === filter,
  );
  const items = full ? filtered : filtered.slice(0, 4);
  function step(d: number) {
    setIndex((i) =>
      i === null ? null : (i + d + items.length) % items.length,
    );
  }
  useEffect(() => {
    if (index === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, items.length]);
  return (
    <section className={`section gallery-section ${full ? "gallery-full" : "gallery-home"}`} id="gallery">
      <div className="section-heading">
        <div>
          <Eyebrow>OUR GALLERY</Eyebrow>
          <h2>A Glimpse of Our Work</h2>
        </div>
        {!full && (
          <Link className="text-link" to="/gallery">
            Explore the gallery <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
      <div className="filters" aria-label="Filter gallery">
        {["All", ...galleryCategories].map((c) => (
          <button
            className={filter === c ? "selected" : ""}
            aria-pressed={filter === c}
            key={c}
            onClick={() => {
              setFilter(c);
              setIndex(null);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      {items.length ? (
        <div className="gallery-grid">
          {items.map((item, i) => (
            <button
              className="gallery-tile"
              key={item.id}
              onClick={() => setIndex(i)}
              aria-label={`View ${item.title}`}
            >
              <Picture src={item.image} alt={item.title} />
              <span>
                {item.title}
                <ArrowUpRight size={18} />
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="gallery-empty">
          <ImagePlus size={30} strokeWidth={1} />
          <h3>
            {filter === "All"
              ? "Beautiful moments, coming soon."
              : `${filter} moments, coming soon.`}
          </h3>
          <p>
            Our own salon photographs will appear here. In the meantime, ask us
            about the look you have in mind.
          </p>
          <Link className="text-link" to="/contact">
            Let’s talk about your look <ArrowUpRight size={16} />
          </Link>
        </div>
      )}
      {index !== null && items[index] && (
        <Modal
          label={items[index].title}
          onClose={() => setIndex(null)}
          className="lightbox"
        >
          <div
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const diff = touch.current - e.changedTouches[0].clientX;
              if (Math.abs(diff) > 45) step(diff > 0 ? 1 : -1);
            }}
          >
            <Picture src={items[index].image} alt={items[index].title} eager />
            <div className="lightbox-caption">
              <button
                className="icon-button"
                onClick={() => step(-1)}
                aria-label="Previous image"
              >
                <ChevronLeft />
              </button>
              <p>
                {items[index].title}
                <small>
                  {index + 1} / {items.length}
                </small>
              </p>
              <button
                className="icon-button"
                onClick={() => step(1)}
                aria-label="Next image"
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
