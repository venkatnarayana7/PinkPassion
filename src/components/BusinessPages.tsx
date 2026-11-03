import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Phone,
  MapPin,
  Clock,
  Play,
  Flower2,
} from "lucide-react";
import { useContent } from "../lib/content";
import { ShopSlideshow } from "./ShopSlideshow";
import { phoneNumber } from "../lib/helpers";
import { Eyebrow, Picture } from "./UI";
import { Reviews } from "./Sections";
import { AppointmentForm } from "./AppointmentForm";
import { StoryFilm } from "./StoryFilm";

export function AboutPage() {
  const { data } = useContent();
  const { about: a, business: b } = data.settings;
  const [film, setFilm] = useState(false);
  return (
    <div className="about-page">
      <section className="about-editorial section" id="about">
        <div className="about-editorial-copy">
          <Eyebrow>THE PINK PASSION STORY</Eyebrow>
          <h1>{a.heading}</h1>
          <p>{a.description}</p>
          <div className="owner-signature"><strong>{b.owner}</strong><small>Owner · Pink Passion Beauty Parlour</small></div>
          <button className="text-link" onClick={() => setFilm(true)}>
            <Play size={15} /> Watch our beauty film
          </button>
        </div>
        <div className="about-editorial-photo"><Picture src={data.settings.media.about || data.settings.hero.image} alt="Beauty and personal care inspiration" eager /></div>
      </section>
      <section className="care-philosophy section">
        <div>
          <Eyebrow>OUR APPROACH</Eyebrow>
          <h2>
            Beauty begins
            <br />
            <em>with feeling at ease.</em>
          </h2>
        </div>
        <div>
          <p>
            Tell us the look you have in mind, the occasion you’re preparing
            for, or simply how you’d like to feel. We’ll discuss the care and
            styling options with you before you decide.
          </p>
          <div className="philosophy-values">
            {a.values
              .split("\n")
              .filter(Boolean)
              .map((v) => (
                <span key={v}>
                  <Flower2 size={16} strokeWidth={1} />
                  {v}
                </span>
              ))}
          </div>
          <Link className="text-link" to="/consultation">
            Let’s talk about your look <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <section className="about-visit section">
        <div className="visit-copy">
          <Eyebrow>YOUR VISIT</Eyebrow>
          <h2>
            Step inside.
            <br />
            <em>Make yourself comfortable.</em>
          </h2>
          <p>
            Visit our ladies-only beauty parlour in Thimmapuram. Call ahead to
            confirm opening hours and make time for the care you’re looking for.
          </p>
          <dl>
            <div>
              <dt>
                <MapPin size={18} /> Find us
              </dt>
              <dd>{b.address}</dd>
            </div>
            <div>
              <dt>
                <Clock size={18} /> Plan your visit
              </dt>
              <dd>{b.hours || "Please call to confirm opening hours."}</dd>
            </div>
          </dl>
          <div className="visit-actions">
            <Link to="/contact#appointment" className="button">
              Plan your visit <ArrowUpRight size={16} />
            </Link>
            <a className="text-link" href={`tel:${phoneNumber(b.phone)}`}>
              <Phone size={16} />
              {b.phone}
            </a>
          </div>
        </div>
        <ShopSlideshow about={a} />
      </section>
      <Reviews limit={5} />
      {film && <StoryFilm onClose={() => setFilm(false)} />}
    </div>
  );
}

const bridalDescriptions = [
  "Discuss your outfit, jewellery and preferred finish so we can understand the bridal look you have in mind.",
  "Share your preferred design and occasion. Ask about design options, timing and availability before you book.",
  "Explore skin, hair and grooming care ahead of your day, with time to discuss what suits your needs.",
  "Plan makeup and hairstyling for your celebration, from a family occasion to an evening event.",
];
export function BridalPage() {
  const { data } = useContent();
  const b = data.settings.bridal;
  return (
    <div className="bridal-page">
      <section className="bridal-editorial-hero">
        <Picture
          eager
          src={b.image}
          alt="Editorial South Asian bridal makeup and jewellery inspiration"
        />
        <div className="bridal-hero-copy">
          <Eyebrow>THE BRIDAL EDIT</Eyebrow>
          <h1>{b.heading}</h1>
          <p>{b.description}</p>
          <Link
            className="button champagne"
            to="/consultation?service=Bridal%20Services#appointment"
          >
            Plan your bridal look <ArrowUpRight size={16} />
          </Link>
          <span className="bridal-handwriting">
            Beautifully, unmistakably you.
          </span>
        </div>
        <span className="bridal-photo-note">
          BRIDAL INSPIRATION · PINK PASSION
        </span>
      </section>
      <section className="bridal-care section">
        <div className="section-heading">
          <div>
            <Eyebrow>MADE PERSONAL</Eyebrow>
            <h2>
              Every detail.
              <br />
              <em>Your kind of beautiful.</em>
            </h2>
          </div>
          <p>
            Choose what you’d like to discuss.
            <br />
            We’ll help you plan the next step.
          </p>
        </div>
        <div className="bridal-care-grid">
          {b.services
            .split("\n")
            .filter(Boolean)
            .map((service, i) => (
              <article key={service}>
                <span className="care-number">0{i + 1}</span>
                <Flower2 size={29} strokeWidth={1} />
                <h3>{service}</h3>
                <p>
                  {bridalDescriptions[i] ||
                    "Tell us your preferences and ask about the care available for your occasion."}
                </p>
                <Link
                  className="text-link"
                  to="/consultation?service=Bridal%20Services#appointment"
                >
                  Discuss your preferences <ArrowUpRight size={15} />
                </Link>
              </article>
            ))}
        </div>
      </section>
      <section className="bridal-planning section">
        <div>
          <Eyebrow>BEFORE YOUR BIG DAY</Eyebrow>
          <h2>
            A thoughtful beginning.
            <br />
            <em>A look that feels like you.</em>
          </h2>
          <p>
            No package needs to be chosen online. Start with a conversation
            about your date, occasion and preferences.
          </p>
        </div>
        <ol>
          {[
            [
              "Share your occasion",
              "Tell us your event date, the services you’re considering and any inspiration you love.",
            ],
            [
              "Discuss the details",
              "Ask about availability, preparation, timings and prices. Discuss sensitivities privately before agreeing to a service.",
            ],
            [
              "Confirm your plan",
              "Your booking is confirmed directly with the parlour once the details have been agreed.",
            ],
          ].map(([title, desc], i) => (
            <li key={title}>
              <span>0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="bridal-consult-invite">
        <Eyebrow>LET’S BEGIN WITH YOU</Eyebrow>
        <h2>
          Your day. Your look.
          <br />
          <em>Our personal attention.</em>
        </h2>
        <Link
          className="button"
          to="/consultation?service=Bridal%20Services#appointment"
        >
          Enquire for Bridal Services <ArrowUpRight size={16} />
        </Link>
        <p>
          Send your preferences on WhatsApp. We’ll discuss availability with
          you.
        </p>
      </section>
    </div>
  );
}
export function ConsultationPage() {
  return (
    <section className="section consultation-page">
      <header>
        <Eyebrow>LET’S FIND YOUR LOOK</Eyebrow>
        <h1>
          A conversation,
          <br />
          <em>before the transformation.</em>
        </h1>
        <p>
          Not sure which service to choose? Tell us about your occasion or the
          care you’re considering. Your details open in WhatsApp so you can
          review and send your enquiry.
        </p>
      </header>
      <AppointmentForm initialKind="consultation" />
    </section>
  );
}

export function HomeShop() {
 const { data } = useContent();
 return <section className="home-shop section"><ShopSlideshow about={data.settings.about}/><div><Eyebrow>INSIDE PINK PASSION</Eyebrow><h2>A space to unwind.<br/><em>A moment to be you.</em></h2><p>A ladies-only space for your everyday care and special occasions. Plan a visit with {data.settings.business.owner} and tell us what you have in mind.</p><Link className="button outline" to="/about">Get to know us <ArrowUpRight size={16}/></Link></div></section>;
}
