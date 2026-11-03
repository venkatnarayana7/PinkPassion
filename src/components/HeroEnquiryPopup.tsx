import { useEffect, useState } from "react";
import { Modal, Eyebrow } from "./UI";
import { AppointmentForm } from "./AppointmentForm";
export function HeroEnquiryPopup() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let shown = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const heroIsReady = () => {
      const intro = document.querySelector<HTMLElement>(".cinema");
      if (!intro || document.hidden || document.querySelector("dialog[open]")) return false;
      const copy = intro.querySelector<HTMLElement>(".hero-copy");
      if (!copy) return false;
      const rect = copy.getBoundingClientRect();
      const style = getComputedStyle(copy);
      return Number(style.opacity) >= .95 && style.visibility !== "hidden" && rect.top < innerHeight * .8 && rect.bottom > 0;

    };
    const check = () => {
      if (shown || !heroIsReady()) {
        if (timer) clearTimeout(timer);
        timer = undefined;
        return;
      }
      if (timer) return;
      timer = setTimeout(() => {
        timer = undefined;
        if (!heroIsReady() || shown) return;
        shown = true;
        setOpen(true);
      }, 650);
    };
    const manualOpen = () => { shown = true; if (timer) clearTimeout(timer); setOpen(true); };
    window.addEventListener("pink-passion:enquire", manualOpen);
    const interval = setInterval(check, 250);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      if (timer) clearTimeout(timer);
      clearInterval(interval);
      window.removeEventListener("pink-passion:enquire", manualOpen);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return open ? <Modal label="Plan your visit to Pink Passion" className="hero-enquiry-modal" onClose={() => setOpen(false)}>
    <header className="hero-enquiry-heading"><Eyebrow>A LITTLE TIME FOR YOU</Eyebrow><h2>Let’s plan your visit.</h2><p>Choose your care, or ask us a question. We’ll continue on WhatsApp.</p></header>
    <AppointmentForm initialKind="consultation" compact />
    <button className="popup-later" onClick={() => setOpen(false)}>Just browsing? Continue exploring</button>
  </Modal> : null;
}
