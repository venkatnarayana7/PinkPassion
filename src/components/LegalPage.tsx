import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useContent } from "../lib/content";
import { phoneNumber, whatsappLink } from "../lib/helpers";
import { Eyebrow } from "./UI";

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const { data } = useContent();
  const b = data.settings.business;
  const privacy = kind === "privacy";
  const sections = privacy
    ? [
        [
          "Your information, with care",
          "This notice explains how this website handles information when you browse or prepare an appointment or query. The business contact is " +
            b.name +
            " Beauty Parlour (Ladies Only), " +
            b.address +
            ".",
        ],
        [
          "Appointment and query details",
          "The form asks for your name and phone number, the service you select, optional preferred date and time, and your message. Details stay in the open page until you continue to WhatsApp. This website does not save appointment form entries to its business content database. Please avoid entering medical records, identity documents, card numbers or other sensitive information.",
        ],
        [
          "What happens on WhatsApp",
          "When you select Continue on WhatsApp, your entries are included in a link sent to WhatsApp to prepare a message. This transfers those entries to WhatsApp even before you send the message to the parlour. You review and send the message there. Details you send to the business are used to answer your question, discuss availability and arrange your requested service. For another way to enquire, call us.",
        ],
        [
          "Maps and other services",
          "Google Maps loads only when you choose Load interactive map. Loading the map or following a directions link connects your browser to Google, which may process your IP address, browser information and cookies under its own policies. WhatsApp and optional social or review links are separate services with their own privacy terms. Website hosting and content services also process technical requests, such as IP addresses, browser details and security logs, to deliver and protect the site.",
        ],
        [
          "Cookies, storage and administration",
          "This website does not add advertising trackers or visitor analytics. Fonts and the beauty film are served with the site. Authorised administrator sign-in stores a session cookie in the administrator’s browser only. Public service information, images and approved customer feedback are delivered from Cloudflare, which hosts this website. External services may use their own storage when you choose to open them.",
        ],
        [
          "Customer photographs and feedback",
          "Published customer photographs and testimonials should only be provided by the business with permission to publish them. Editorial images are inspiration, not evidence of a customer result. Contact us if you are identified in content and want to ask about its use or request removal.",
        ],
        [
          "Retention and your choices",
          "Unsaved form entries are not retained by this website after the page is closed or reloaded. Messages you send remain in the business’s messaging records and may also remain with the messaging provider under its own retention rules. Contact the parlour to ask what information it holds, request a correction or deletion, withdraw permission for future optional use, or raise a privacy concern. Some records may need to be retained where required by law. You can browse without completing a form and use the address without loading Google Maps.",
        ],
        [
          "Children and updates",
          "This enquiry form is intended for adults. A parent or guardian should contact the parlour about services for anyone under 18; do not submit a child’s personal information through this form. This notice may change when the website’s features or information handling change. The revision date below identifies this version.",
        ],
      ]
    : [
        [
          "Using this website",
          "This website provides information about " +
            b.name +
            " Beauty Parlour (Ladies Only) and lets you enquire about services. Please use it lawfully, provide accurate contact details and do not misuse forms or attempt unauthorised access.",
        ],
        [
          "Appointment requests",
          "Submitting details through WhatsApp is a request, not a confirmed booking. An appointment is confirmed only when the parlour agrees the service, date and time directly with you. Availability and opening hours should be confirmed before travelling.",
        ],
        [
          "Services, prices and payments",
          "Service information is a guide to what you can discuss with the parlour. Confirm suitability, the exact service and the full price before agreeing to treatment. This website does not collect online payments. Any deposit, cancellation or refund terms must be explained and agreed directly before payment; no fixed fee or blanket no-refund policy is imposed by this website.",
        ],
        [
          "Changes and cancellations",
          "Please contact the parlour as soon as possible if you need to cancel, reschedule or expect to arrive late. Any change depends on availability and the terms agreed at booking. If the parlour needs to change an appointment, discuss the available alternatives directly.",
        ],
        [
          "Care and individual results",
          "Beauty results vary with the service and individual circumstances. Website information and editorial imagery do not promise a particular result or provide medical advice. Before a service, discuss relevant allergies, sensitivities or suitability concerns privately with the professional providing it. Do not submit medical documents through the website enquiry form.",
        ],
        [
          "Photographs, feedback and links",
          "Editorial images illustrate the visual style of the brand. Customer work and testimonials, when supplied and approved, describe individual experiences. Website materials must not be reused without the rights holder’s permission, except as permitted by law. Third-party maps, reviews, messaging and social services are operated under their own terms.",
        ],
        [
          "Problems and your rights",
          "If you have a concern about a booking, service or this website, contact the parlour using the details below so it can be discussed. Nothing in these terms excludes or limits rights or remedies that cannot lawfully be excluded under applicable Indian law, including consumer rights. These terms do not require you to give up access to a competent consumer forum or court.",
        ],
        [
          "Changes to these terms",
          "These terms may be updated when the service or website changes. Changes do not retrospectively replace terms already agreed for a confirmed booking without your agreement. The revision date below identifies this version.",
        ],
      ];
  return (
    <article className="legal-page section">
      <header className="legal-heading">
        <Eyebrow>CLARITY & CARE</Eyebrow>
        <h1>{privacy ? "Privacy Policy" : "Terms & Conditions"}</h1>
        <p>
          {privacy
            ? "Your choices. Your information. Clearly explained."
            : "A little clarity, before your next visit."}
        </p>
        <small>Last revised: 13 October 2026</small>
      </header>
      <div className="legal-layout">
        <nav className="legal-index" aria-label="On this page">
          <span>ON THIS PAGE</span>
          {sections.map(([heading], i) => (
            <a key={heading} href={`#policy-${i}`}>
              {String(i + 1).padStart(2, "0")} · {heading}
            </a>
          ))}
          <Link to={privacy ? "/terms" : "/privacy"}>
            {privacy ? "Terms & Conditions" : "Privacy Policy"}{" "}
            <ArrowUpRight size={14} />
          </Link>
        </nav>
        <div className="legal-copy">
          {sections.map(([heading, body], i) => (
            <section key={heading} id={`policy-${i}`}>
              <h2>{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
          <section className="legal-contact">
            <h2>Let’s talk.</h2>
            <p>
              For booking questions, privacy requests or concerns, contact{" "}
              {b.name} Beauty Parlour.
            </p>
            <a href={`tel:${phoneNumber(b.phone)}`}>{b.phone}</a>
            <a href={whatsappLink(b.whatsapp)}>
              Contact on WhatsApp <ArrowUpRight size={15} />
            </a>
          </section>
        </div>
      </div>
    </article>
  );
}
