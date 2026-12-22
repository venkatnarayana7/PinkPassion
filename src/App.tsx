import { lazy, Suspense, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { LegalPage } from "./components/LegalPage";
import {
  AboutPage,
  HomeShop,
  BridalPage,
  ConsultationPage,
} from "./components/BusinessPages";
import { Navbar } from "./components/Navbar";
import { HeroEnquiryPopup } from "./components/HeroEnquiryPopup";
import CinematicIntro from "./components/CinematicIntro";
import {
  Bridal,
  HomeLocation,
  Contact,
  CTA,
  Footer,
  Reviews,
  Services,
  Story,
  Trust,
} from "./components/Sections";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Gallery } from "./components/Gallery";
import { useContent } from "./lib/content";
const Admin = lazy(() => import("./admin/Admin"));
function PublicSite() {
  const { pathname, hash } = useLocation(),
    { error, data } = useContent();
  const [story, setStory] = useState(false);
  useEffect(() => {
    const b = data.settings.business;
    const el =
      document.querySelector('script[type="application/ld+json"]') ||
      document.head.appendChild(
        Object.assign(document.createElement("script"), {
          type: "application/ld+json",
        }),
      );
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BeautySalon",
      name: b.name + " Beauty Parlour (Ladies Only)",
      telephone: b.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: b.address,
        addressRegion: "Andhra Pradesh",
        addressCountry: "IN",
      },
      url: import.meta.env.VITE_SITE_URL || location.origin,
    });
  }, [data.settings.business]);
  useEffect(() => {
    if (hash) {
      requestAnimationFrame(() =>
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: "instant", block: "start" }),
      );
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    const page =
      pathname === "/"
        ? ""
        : pathname.slice(1).replace(/^./, (s) => s.toUpperCase()) + " | ";
    document.title = `${page}Pink Passion Beauty Parlour | Ladies Only`;
    const canonical =
      document.querySelector('link[rel="canonical"]') ||
      document.head.appendChild(
        Object.assign(document.createElement("link"), { rel: "canonical" }),
      );
    canonical.setAttribute(
      "href",
      `${import.meta.env.VITE_SITE_URL || location.origin}${pathname}`,
    );
  }, [pathname, hash]);
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main
        id="main-content"
        className={pathname === "/" ? "" : "interior-page"}
      >
        {error && (
          <p role="status" className="content-notice">
            {error}
          </p>
        )}
        <Routes>
          <Route
            path="/"
            element={
              <>
                <CinematicIntro onStory={() => setStory(true)} />
                <HeroEnquiryPopup />
                <div className="welcome-line">
                  <span>BEAUTY, WITH A PERSONAL TOUCH.</span>
                  <span>WELCOME TO PINK PASSION</span>
                </div>
                <Services />
                <Trust />
                <Bridal />
                <Gallery />
                <HomeShop />
                <Reviews />
                <CTA />
                <HomeLocation />
              </>
            }
          />
          <Route
            path="/services"
            element={
              <>
                <div className="page-label">
                  <span>01 / OUR EXPERTISE</span>
                  <h1>Care, in every detail.</h1>
                </div>
                <Services full />
                <Trust />
                <CTA />
              </>
            }
          />
          <Route path="/bridal" element={<BridalPage />} />
          <Route
            path="/gallery"
            element={
              <>
                <h1 className="sr-only">Our Gallery</h1>
                <Gallery full />
                <CTA />
              </>
            }
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/consultation" element={<ConsultationPage />} />
          <Route
            path="/contact"
            element={
              <>
                <h1 className="sr-only">Contact Pink Passion</h1>
                <Contact />
                <CTA />
              </>
            }
          />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />
          <Route
            path="*"
            element={
              <div className="error-page">
                <h1>A little off the path.</h1>
                <p>We couldn’t find that page.</p>
                <Link className="button" to="/">
                  Return home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
      <FloatingWhatsApp />
      {story && <Story onClose={() => setStory(false)} />}
    </>
  );
}
export default function App() {
  return (
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense
            fallback={
              <div className="error-page" role="status">
                Opening dashboard…
              </div>
            }
          >
            <Admin />
          </Suspense>
        }
      />
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}
