import { useContent } from "../lib/content";
import { whatsappLink } from "../lib/helpers";
export function FloatingWhatsApp() {
  const { data } = useContent();
  const number = data.settings.business.whatsapp;
  if (!number?.replace(/\D/g, "")) return null;
  return <a className="floating-whatsapp" href={whatsappLink(number)} target="_blank" rel="noopener noreferrer" aria-label="Chat with Pink Passion on WhatsApp"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.4 11.7a8.4 8.4 0 0 1-12.5 7.4L3.5 20.5l1.4-4.3a8.4 8.4 0 1 1 15.5-4.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M8.2 7.4c-.5 0-1.2.8-1.2 1.7 0 2.4 3.7 6.1 6.6 6.1.9 0 1.8-.6 1.9-1.1l.1-.8-2.2-1.1-.9 1a6.3 6.3 0 0 1-2.8-2.5l.8-1-1-2.3h-1.3Z" fill="currentColor"/></svg><span>Chat on WhatsApp</span></a>;
}
