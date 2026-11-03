import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  Gem,
  Flower2,
  ShieldCheck,
  Users,
  Scissors,
  Sparkles,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Star,
  Instagram,
  Facebook,
  Youtube,
  ArrowUp,
} from "lucide-react";
import { useContent } from "../lib/content";
import { categories, categoryDescriptions, images } from "../lib/defaults";
import { phoneNumber, safeUrl, whatsappLink } from "../lib/helpers";
import { Brand, Eyebrow, Picture } from "./UI";
import { links } from "./Navbar";
import { AppointmentForm } from "./AppointmentForm";
import { LocationMap } from "./LocationMap";
import { StoryFilm } from "./StoryFilm";
const icons = [Flower2, Scissors, Sparkles, Heart, Gem, Flower2];
export function Services({ full = false }: { full?: boolean }) {
  const { data } = useContent();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "All";
  return (
    <section className="section services-section" id="services">
      <div className="section-heading">
        <div>
          <Eyebrow>OUR SERVICES</Eyebrow>
          <h2>Beauty Care for Every You</h2>
          <p>
            Professional care. Personal attention. Every detail, just for you.
          </p>
        </div>
        {!full && (
          <Link className="button outline" to="/services">
            View All Services <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      {full ? (
        <>
          <div className="filters">
            {[
              "All",
              ...Array.from(new Set(data.services.map((s) => s.category))),
            ].map((c) => (
              <button
                key={c}
                className={category === c ? "selected" : ""}
                aria-pressed={category === c}
                onClick={() => setParams(c === "All" ? {} : { category: c })}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="service-list">
            {data.services
              .filter((s) => category === "All" || s.category === category)
              .map((s) => (
                <article key={s.id}>
                  {s.image && <Picture src={s.image} alt={s.title} />}
                  <div>
                    <small>{s.category}</small>
                    <h3><Link to={`/consultation?service=${encodeURIComponent(s.title)}#appointment`}>{s.title}</Link></h3>
                    {s.description && <p>{s.description}</p>}
                    {s.price && <p className="service-price">{s.price}</p>}
                  </div>
                  <Link
                    to={`/consultation?service=${encodeURIComponent(s.title)}#appointment`}
                    aria-label={`Enquire about ${s.title}`}
                  >
                    <ArrowUpRight />
                  </Link>
                </article>
              ))}
          </div>
          {!data.services.length && (
            <p className="empty">
              Please call us to discuss available services.
            </p>
          )}
        </>
      ) : (
        <div className="service-cards">
          {categories.map((c, i) => {
            if (!data.services.some((s) => s.category === c)) return null;
            const Icon = icons[i];
            const service = data.services.find(
              (s) => s.category === c && s.image,
            );
            return (
              <Link key={c} to={`/services?category=${encodeURIComponent(c)}`} className="service-card">
                <div className={`service-visual visual-${i}`}>
                  <Picture
                    src={
                      [data.settings.media.skin, data.settings.media.hair, data.settings.media.grooming, data.settings.media.eyebrows, data.settings.media.bridal, data.settings.media.treatments][i] || service?.image ||
                      [
                        images.facial,
                        images.hero,
                        images.facial,
                        images.hero,
                        images.bridal,
                        images.facial,
                      ][i]
                    }
                    alt={`${c} editorial inspiration`}
                  />
                  <span className="service-icon">
                    <Icon size={21} strokeWidth={1.2} />
                  </span>
                </div>
                <h3>{c}</h3>
                <p>{categoryDescriptions[i]}</p>
                <span className="round-arrow">
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
export function Trust() {
  const { data } = useContent();
  return (
    <div className="trust-strip">
      {[
        [Flower2, "Experienced Professionals"],
        [Gem, "Premium Products"],
        [ShieldCheck, "Hygienic & Safe Environment"],
        [Heart, "Personalized Care"],
        [Users, "Happy Customers"],
      ].map(([Icon, label]) => {
        const I = Icon as typeof Heart;
        return (
          <div key={String(label)}>
            <I size={27} strokeWidth={1} />
            <span>{String(label)}</span>
          </div>
        );
      })}
      <div className="rating">
        <strong>
          {data.reviews.rating.toFixed(1)}
          <small>/5</small>
        </strong>
        <span
          className="stars"
          aria-label={`${data.reviews.rating} out of 5 stars`}
        >
          ★★★★★
        </span>
        <span>{data.reviews.review_count} Google Reviews</span>
      </div>
    </div>
  );
}
export function Bridal() {
  const { data } = useContent();
  const b = data.settings.bridal;
  return (
    <section className="bridal-section" id="bridal">
      <div className="bridal-image">
        <Picture
          src={b.image}
          alt="Editorial South Asian bridal beauty inspiration"
        />
        <span className="image-note">BRIDAL BEAUTY, BEAUTIFULLY PERSONAL.</span>
      </div>
      <div className="bridal-copy">
        <Eyebrow>BRIDAL SERVICES</Eyebrow>
        <h2>
          {b.heading.split("\n").map((l, i) => (
            <span key={i}>
              {i ? <em>{l}</em> : l}
              <br />
            </span>
          ))}
        </h2>
        <p>{b.description}</p>
        <div className="bridal-options">
          {b.services
            .split("\n")
            .filter(Boolean)
            .map((s, i) => (
              <div key={i}>
                <Gem size={18} strokeWidth={1} />
                <span>{s}</span>
                <small>0{i + 1}</small>
              </div>
            ))}
        </div>
        <Link className="button champagne" to="/bridal">
          Discover Bridal Care <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
export function Reviews({ limit = 3 }: { limit?: number }) {
  const { data } = useContent();
  if (!data.reviews.testimonials?.length) return null;
  return (
    <section className="reviews-section section">
      <Eyebrow>CLIENT EXPERIENCES</Eyebrow>
      <h2>Loved by Our Customers</h2>
      <p className="experience-intro">Personal moments. In their own words.</p>
      {!!data.reviews.testimonials?.length && (
        <div className="testimonial-grid">
          {data.reviews.testimonials.slice(0, limit).map((review, i) => (
            <figure className="testimonial" key={i}>
              <span className="quote-mark" aria-hidden="true">
                “
              </span>
              <blockquote>{review.quote}</blockquote>
              <figcaption>
                {review.name}
                {safeUrl(review.source_url) && (
                  <a
                    href={safeUrl(review.source_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Read original <ArrowUpRight size={13} />
                  </a>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      <div className="review-score">
        <Star size={23} fill="currentColor" />
        <strong>
          {data.reviews.rating.toFixed(1)}
          <span>/5</span>
        </strong>
        <div>
          <b>Google Reviews</b>
          <p>Based on {data.reviews.review_count} reviews</p>
        </div>
      </div>
      {safeUrl(data.reviews.url) ? (
        <a
          className="button outline"
          href={safeUrl(data.reviews.url)}
          target="_blank"
          rel="noopener noreferrer"
        >
          View More Reviews <ArrowUpRight size={16} />
        </a>
      ) : (
        <p className="review-note">
          Google rating and review count supplied by the business.
        </p>
      )}
    </section>
  );
}
export function Contact() {
  const { data } = useContent(),
    b = data.settings.business;
  return (
    <section className="section contact-section" id="contact">
      <div>
        <Eyebrow>GET IN TOUCH</Eyebrow>
        <h2>We’re Here for You</h2>
        <p>
          Book your appointment or get in touch.
          <br />
          We’d love to hear from you.
        </p>
        <div className="contact-details">
          <a href={`tel:${phoneNumber(b.phone)}`}>
            <Phone />
            <span>
              <b>Call Us</b>
              {b.phone}
            </span>
          </a>
          <a href={whatsappLink(b.whatsapp)}>
            <MessageCircle />
            <span>
              <b>Chat on WhatsApp</b>Let’s plan your appointment
            </span>
          </a>
          <div>
            <MapPin />
            <span>
              <b>Visit Us</b>
              {b.address}
            </span>
          </div>
          <div>
            <Clock />
            <span>
              <b>Opening Hours</b>
              {b.hours || "Please call to confirm opening hours."}
            </span>
          </div>
        </div>
      </div>
      <LocationMap />
      <AppointmentForm />
    </section>
  );
}
export function CTA() {
  const { data } = useContent(),
    b = data.settings.business;
  return (
    <section className="cta-section">
      <Picture src={data.settings.media.cta || data.settings.hero.image} alt="Beauty editorial portrait" />
      <div>
        <Eyebrow>YOUR TIME TO SHINE</Eyebrow>
        <h2>
          Ready for Your <br />
          <em>Transformation?</em>
        </h2>
        <p>Book your appointment today and let our experts take care of you.</p>
        <div className="cta-actions">
          <a className="button" href={whatsappLink(b.whatsapp)}>
            <MessageCircle size={17} />
            Book on WhatsApp
          </a>
          <a className="button outline" href={`tel:${phoneNumber(b.phone)}`}>
            <Phone size={16} />
            Call Us
          </a>
        </div>
      </div>
      <span className="cta-signature">
        Self care
        <br />
        <span>looks good</span>
        <br />
        on you <Heart size={35} strokeWidth={1} />
      </span>
      <span className="cta-petal cta-petal-one" aria-hidden="true" />
      <span className="cta-petal cta-petal-two" aria-hidden="true" />
    </section>
  );
}
export function Footer() {
  const { data } = useContent(),
    b = data.settings.business;
  const social = !!(safeUrl(b.instagram) || safeUrl(b.facebook) || safeUrl(b.youtube));
  return (
    <footer className="premium-footer">
      <div className={`footer-grid ${social ? "footer-has-social" : ""}`}>
        <div className="footer-brand">
          <Link to="/" aria-label="Home">
            <Brand />
          </Link>
          <p>{b.tagline}</p>
        </div>
        <div>
          <h3>Quick Links</h3>
          {links.map((l) => (
            <Link key={l} to={l === "Home" ? "/" : `/${l.toLowerCase()}`}>
              {l}
            </Link>
          ))}
        </div>
        <div className="footer-location">
          <h3>Our Location</h3>
          <p>
            <MapPin size={16} />
            {b.address}
          </p>
          {safeUrl(b.maps) && (
            <a
              className="footer-directions"
              href={safeUrl(b.maps)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get Directions <ArrowUpRight size={13} />
            </a>
          )}
        </div>
        <div className="footer-contact">
          <h3>Contact Us</h3>
          <a href={`tel:${phoneNumber(b.phone)}`}>
            <Phone size={14} />
            {b.phone}
          </a>
          <a href={whatsappLink(b.whatsapp)}>
            <MessageCircle size={15} />
            Chat on WhatsApp
          </a>
        </div>
        {social && (
          <div>
            <h3>Follow Us</h3>
            <div className="footer-socials">
              {safeUrl(b.youtube) && <a href={safeUrl(b.youtube)} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Youtube size={20}/></a>}
              {safeUrl(b.instagram) && (
                <a
                  href={safeUrl(b.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <Instagram size={20} />
                </a>
              )}
              {safeUrl(b.facebook) && (
                <a
                  href={safeUrl(b.facebook)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <Facebook size={20} />
                </a>
              )}
            </div>
          </div>
        )}
        <div className="footer-hours">
          <h3>Opening Hours</h3>
          <p>{b.hours || "Please call to confirm opening hours."}</p>
          <span className="footer-ladies">EXCLUSIVELY FOR LADIES</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Pink Passion Beauty Parlour. All rights reserved.</span>
        <nav className="footer-legal" aria-label="Legal information">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
          
        </nav>
        <div className="footer-attribution">
          <a className="agency-credit" href="https://coderrorsolutions.in" target="_blank" rel="noopener noreferrer"><span>Designed by</span><img src="/images/coderror-logo.jpg" alt="" width="32" height="32" loading="lazy" /><strong>Coderror Solutions</strong><ArrowUpRight size={13} /></a>
        </div>
      </div>
      <button
        className="back-to-top"
        aria-label="Back to top"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          })
        }
      >
        <ArrowUp size={17} />
      </button>
    </footer>
  );
}
export function Story({ onClose }: { onClose: () => void }) {
  return <StoryFilm onClose={onClose} />;
}

export function HomeLocation() {
  const { data } = useContent();
  const b = data.settings.business;
  return <section className="home-location section" aria-labelledby="home-location-title"><div>
    <Eyebrow>FIND YOUR MOMENT</Eyebrow><h2 id="home-location-title">Visit Pink Passion.<br /><em>A little time for you.</em></h2>
    <p>Beauty, hair and bridal care in a comfortable ladies-only space in Thimmapuram.</p>
    <address>{b.address}</address><p>{b.hours || "Call ahead to plan your visit."}</p>
    <Link className="button" to="/contact#appointment">Plan your appointment <ArrowUpRight size={16}/></Link>
    <a className="text-link" href={`tel:${phoneNumber(b.phone)}`}><Phone size={16}/>{b.phone}</a>
  </div><LocationMap /></section>;
}
