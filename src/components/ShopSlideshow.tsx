import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Picture } from "./UI";
import { images } from "../lib/defaults";
import type { Settings } from "../lib/types";

export function ShopSlideshow({ about }: { about: Settings["about"] }) {
  const photos = [{src: about.image, alt: about.imageAlt}, {src: about.image2, alt: about.imageAlt2}, {src: about.image3, alt: about.imageAlt3}].filter(p => p.src);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches); update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (photos.length < 2 || paused || hovered || reduced) return;
    const timer = setInterval(() => { if (!document.hidden) setIndex(i => (i + 1) % photos.length); }, 5500);
    return () => clearInterval(timer);
  }, [photos.length, paused, hovered, reduced]);
  const current = index % Math.max(1, photos.length);
  const move = (next: number) => { setPaused(true); setIndex((next + photos.length) % photos.length); };
  return <div className="about-editorial-photo shop-slideshow" role="region" aria-label="Inside Pink Passion" aria-roledescription="carousel" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setPaused(true)}>
    {photos.length ? photos.map((photo, i) => <div key={photo.src + i} className={`shop-slide ${i === current ? "is-current" : ""}`} aria-hidden={i !== current}><Picture src={photo.src} alt={photo.alt || `Pink Passion shop photograph ${i + 1}`} eager={i === 0} /></div>) : <Picture src={images.facial} alt="Editorial inspiration: a relaxing facial care moment" />}
    <span className="photo-caption">{photos.length ? "A WARM WELCOME TO PINK PASSION" : "A MOMENT OF CARE · EDITORIAL INSPIRATION"}</span>
    {photos.length > 1 && <div className="slideshow-controls"><button type="button" aria-label="Previous shop photo" onClick={() => move(current - 1)}><ChevronLeft size={18}/></button><span>{current + 1} / {photos.length}</span><button type="button" aria-label="Next shop photo" onClick={() => move(current + 1)}><ChevronRight size={18}/></button><button type="button" aria-label={paused || reduced ? "Play shop slideshow" : "Pause shop slideshow"} onClick={() => {setPaused(!(paused || reduced)); setReduced(false);}}>{paused || reduced ? <Play size={16}/> : <Pause size={16}/>}</button></div>}
  </div>;
}
