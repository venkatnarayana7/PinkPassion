import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useContent } from "../lib/content";
import { categories } from "../lib/defaults";
export function FooterSignature() {
  const { data } = useContent(), { pathname } = useLocation();
  const maskId = useId().replace(/:/g, ""), ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const progress = motion.matches ? 1 : Math.min(1, Math.max(0, (innerHeight - rect.top) / Math.min(rect.height * .9, innerHeight * .4)));
      el.style.setProperty("--signature-reveal", `${(1 - progress) * 100}%`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule); motion.addEventListener("change", schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); motion.removeEventListener("change", schedule); };
  }, [pathname]);
  return <div className="footer-signature" ref={ref}>
    <div className="signature-caption"><span>BEAUTY, IN EVERY DETAIL</span><span>{active !== null ? categories[active] : "Discover your care"}</span></div>
    <svg className="signature-art" viewBox="0 0 1200 215" role="img" aria-label={data.settings.business.name}>
      <defs><mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="215"><text x="600" y="185" textAnchor="middle" textLength="1180" lengthAdjust="spacingAndGlyphs" fill="white" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="500" fontSize="210">{data.settings.business.name.toUpperCase()}</text></mask></defs>
      <g mask={`url(#${maskId})`} className="signature-bands">{categories.map((category, index) => <rect key={category} x="0" y={index * 36} width="1200" height="33" className={active === index ? "is-active" : ""} />)}</g>
    </svg>
    <nav className="signature-hitareas" aria-label="Explore beauty services">{categories.map((category, index) => <Link key={category} to={`/services?category=${encodeURIComponent(category)}`} aria-label={`Explore ${category}`} onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(null)} onFocus={() => { setActive(index); ref.current?.style.setProperty("--signature-reveal", "0%"); }} onBlur={() => setActive(null)}><span>{category}</span></Link>)}</nav>
  </div>;
}
