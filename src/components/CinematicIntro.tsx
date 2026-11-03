import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, Play, Heart } from "lucide-react";
import { Picture } from "./UI";
import { useContent } from "../lib/content";
import { LogoReveal } from "./LogoReveal";
gsap.registerPlugin(ScrollTrigger);
export default function CinematicIntro({ onStory }: { onStory: () => void }) {
  const root = useRef<HTMLElement>(null);
  const { data } = useContent();
  const h = data.settings.hero;
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.set(".cinema-image", {
          clipPath: matchMedia("(max-width:800px)").matches
            ? "inset(17% 9% 8% 9% round 48% 48% 2% 2%)"
            : "inset(13% 10% 8% 49% round 48% 48% 2% 2%)",
          scale: 1.07,
          opacity: 0,
        });
        gsap.set(
          [
            ".beauty-words",
            ".feeling",
            ".hero-copy",
            ".hero-signature",
            ".settling-note",
          ],
          { autoAlpha: 0, y: 35 },
        );
        gsap.set(".ivory-wash", { opacity: 0 });
        gsap.set(".beauty-words > *", { y: 30, opacity: 0 });
        gsap.set(".silk", { opacity: 0.15 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            onUpdate: (self) => {
              root.current?.style.setProperty(
                "--intro-progress",
                String(self.progress),
              );
            },
          },
        });
        tl.to(
          ".opening-mark",
          { autoAlpha: 0, scale: 0.82, y: -60, duration: 0.8 },
          0.55,
        )
          .to(".beauty-words", { autoAlpha: 1, y: 0, duration: 0.45 }, 0.75)
          .to(
            ".beauty-words > *",
            { y: 0, opacity: 1, stagger: 0.12, duration: 0.5 },
            0.8,
          )
          .to(
            ".silk-one",
            { xPercent: 28, rotation: -8, opacity: 0.9, duration: 2.2 },
            0.2,
          )
          .to(
            ".silk-two",
            { xPercent: -22, rotation: 168, opacity: 0.65, duration: 2.2 },
            0.2,
          )
          .to(".beauty-words", { autoAlpha: 0, y: -25, duration: 0.4 }, 1.65)
          .to(".cinema-image", { opacity: 1, duration: 0.65 }, 1.5)
          .to(".feeling", { autoAlpha: 1, y: 0, duration: 0.6 }, 1.85)
          .to(
            ".cinema-image",
            {
              clipPath: "inset(0% 0% 0% 0% round 0% 0% 0% 0%)",
              scale: 1,
              duration: 1.3,
            },
            2.1,
          )
          .to(".feeling", { autoAlpha: 0, y: -30, duration: 0.4 }, 2.8)
          .to(".hero-copy", { autoAlpha: 1, y: 0, duration: 0.8 }, 3.05)
          .to(".hero-signature", { autoAlpha: 1, y: 0, duration: 0.8 }, 3.25)
          .to(".cinema-shade", { opacity: 1, duration: 0.7 }, 3)
          .to(
            ".petal",
            {
              x: (_i: number) => (_i % 2 ? -220 : 220),
              y: -100,
              opacity: 0.15,
              duration: 1.3,
            },
            3.65,
          )
          .to(".silk", { opacity: 0, duration: 0.8 }, 3.65)
          .to(".cinema-halo", { opacity: 0, duration: 0.7 }, 1.7)
          .to(
            [".hero-copy", ".hero-signature"],
            { autoAlpha: 0, duration: 0.3 },
            3.85,
          )
          .to(".ivory-wash", { opacity: 1, duration: 0.4 }, 3.9)
          .to(".settling-note", { autoAlpha: 1, y: 0, duration: 0.35 }, 3.92)
          .to(".settling-note", { autoAlpha: 0, duration: 0.3 }, 4.35)
          .to(".ivory-wash", { opacity: 0, duration: 0.5 }, 4.4)
          .to(
            [".hero-copy", ".hero-signature"],
            { autoAlpha: 1, y: 0, duration: 0.5 },
            4.55,
          );
        gsap.from(".opening-mark .brand", {
          opacity: 0,
          duration: 1.5,
          ease: "power2.out",
        });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);
  function skip() {
    const r = root.current;
    if (r)
      window.scrollTo({
        top: r.offsetTop + r.offsetHeight - window.innerHeight,
        behavior: "instant",
      });
  }
  return (
    <section
      className="cinema"
      ref={root}
      aria-label="Pink Passion cinematic introduction"
    >
      <div className="cinema-stage">
        <div className="cinema-image">
          <Picture
            src={h.image}
            alt="Floral beauty portrait with closed eyes and pink lilies in warm champagne light"
            eager
          />
        </div>
        <div className="cinema-shade" />
        <div className="ambient" />
        <div className="cinema-halo" aria-hidden="true" />
        <svg
          className="silk silk-ribbon silk-one"
          viewBox="0 0 1200 700"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="rose-silk" x1="0" y1="0" x2="0.3" y2="1">
              <stop stopColor="#df8f9f" stopOpacity="0" />
              <stop offset=".45" stopColor="#e9acb8" stopOpacity=".12" />
              <stop offset=".56" stopColor="#ffd1da" stopOpacity=".5" />
              <stop offset=".75" stopColor="#a53f5b" stopOpacity=".24" />
              <stop offset="1" stopColor="#5c2038" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-100 80C220 650 440 100 760 330S1130 530 1300 150L1300 400C950 740 720 470 540 430S120 700-100 270Z"
            fill="url(#rose-silk)"
          />
          <path
            d="M-100 110C180 650 460 170 760 370S1100 590 1300 200"
            fill="none"
            stroke="#f9b7c5"
            strokeOpacity=".26"
          />
          <path
            d="M-100 130C180 670 460 190 760 390S1100 610 1300 220"
            fill="none"
            stroke="#f9b7c5"
            strokeOpacity=".1"
          />
        </svg>
        <svg
          className="silk silk-ribbon silk-two"
          viewBox="0 0 1200 700"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-100 80C220 650 440 100 760 330S1130 530 1300 150L1300 400C950 740 720 470 540 430S120 700-100 270Z"
            fill="url(#rose-silk)"
          />
        </svg>
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`petal petal-${i % 3}`}
            style={{
              left: `${(i * 29 + 7) % 100}%`,
              top: `${(i * 17 + 9) % 95}%`,
              animationDelay: `-${i * 1.7}s`,
            }}
          />
        ))}
        <div className="opening-mark">
          <p className="cinema-topline">A MOMENT FOR YOU. A WORLD OF BEAUTY.</p>
          <div className="opening-sparks" aria-hidden="true">
            {Array.from({ length: 26 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 37 + 5) % 100}%`,
                  top: `${(i * 23 + 3) % 100}%`,
                  animationDelay: `-${i * 0.31}s`,
                  width: i % 4 === 0 ? "4px" : "2px",
                  height: i % 4 === 0 ? "4px" : "2px",
                }}
              />
            ))}
          </div>
          <LogoReveal />
          <div className="opening-line" />
          <p className="opening-caption">A beautiful journey begins.</p>
        </div>
        <div className="beauty-words" aria-hidden="true">
          <span>BEAUTY</span>
          <em>ELEGANCE</em>
          <span>CONFIDENCE</span>
        </div>
        <div className="feeling" aria-hidden="true">
          <small>MORE THAN BEAUTY</small>
          <span>It’s a feeling.</span>
        </div>
        <div className="hero-copy">
          <p className="eyebrow light">BEAUTY · ELEGANCE · CONFIDENCE</p>
          <h1>
            {h.heading}
            <br />
            {h.accent.startsWith("Our ") ? (
              <>
                <span>Our </span>
                <em>{h.accent.slice(4)}</em>
              </>
            ) : (
              <em>{h.accent}</em>
            )}
          </h1>
          <p>{h.subtitle}</p>
          <div className="hero-actions">
            <button className="story-button" onClick={onStory}>
              <span>
                <Play size={15} />
              </span>
              Watch Our Story
            </button>
            <button className="button hero-book" onClick={() => window.dispatchEvent(new Event("pink-passion:enquire"))}>
              {h.cta}
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
        <span className="hero-signature" aria-hidden="true">
          Look good.
          <br />
          Feel
          <br />
          Amazing <Heart size={25} strokeWidth={1} />
        </span>
        <div className="ivory-wash" />
        <div className="settling-note" aria-hidden="true">
          Let your beauty
          <br />
          <em>story begin.</em>
        </div>
        <div className="cinema-corner">
          THIMMAPURAM, ANDHRA PRADESH <span>EXCLUSIVELY FOR LADIES</span>
        </div>
        <button className="skip-intro" onClick={skip}>
          Skip intro <ArrowUpRight size={14} />
        </button>
        <div className="scroll-cue" aria-hidden="true">
          <span>SCROLL TO DISCOVER</span>
          <ArrowDown size={17} />
        </div>
        <div className="intro-progress" aria-hidden="true">
          <span>01</span>
          <i>
            <b />
          </i>
          <span>06</span>
        </div>
      </div>
    </section>
  );
}
