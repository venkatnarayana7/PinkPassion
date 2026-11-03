import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useId, useState } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, MessageCircle, Check } from "lucide-react";
import { useContent } from "../lib/content";
import { cleanText } from "../lib/helpers";
import { Eyebrow } from "./UI";

export function AppointmentForm({
  initialKind = "appointment",
  compact = false,
}: {
  initialKind?: "appointment" | "query" | "consultation";
  compact?: boolean;
}) {
  const { data } = useContent();
  const id = useId();
  const [params] = useSearchParams();
  const preset = params.get("service") || "";
  const [selected, setSelected] = useState<string[]>(preset ? [preset] : []);
  useEffect(() => { setSelected(preset ? [preset] : []); }, [preset]);
  const [kind, setKind] = useState<"appointment" | "query" | "consultation">(
    initialKind,
  );
  const [ready, setReady] = useState("");
  const [error, setError] = useState("");
  const today = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setReady("");
    const values = new FormData(event.currentTarget);
    const get = (key: string) => cleanText(String(values.get(key) || ""));
    const name = get("name"),
      phone = get("phone"),
      services = selected.filter(title => data.services.some(s => s.active && s.title === title)),
      date = get("date"),
      time = get("time"),
      message = get("message");
    if (
      name.length < 2 ||
      !/^\+?[\d ()-]{8,20}$/.test(phone) ||
      phone.replace(/\D/g, "").length < 8
    ) {
      setError("Please enter your name and a valid phone number.");
      return;
    }
    if (kind === "query" && message.length < 5) {
      setError("Please tell us a little more about your query.");
      return;
    }
    if (
      kind === "appointment" &&
      !services.length
    ) {
      setError("Please choose at least one service.");
      return;
    }
    if (date && date < today) {
      setError("Please choose today or a future date.");
      return;
    }
    const lines = [
      `Hello ${data.settings.business.name} Beauty Parlour,`,
      kind === "appointment"
        ? "I would like to request an appointment."
        : kind === "consultation"
          ? "I would like a beauty consultation."
          : "I have a query.",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      ...(kind !== "query" && services.length ? [`Services: ${services.join(", ")}`] : []),
      ...(kind !== "query" && date ? [`Preferred date: ${date}`] : []),
      ...(kind !== "query" && time ? [`Preferred time (IST): ${time}`] : []),
      ...(message ? ["", `Message: ${message}`] : []),
      ...(kind === "appointment"
        ? ["", "Please confirm availability. Thank you!"]
        : ["", "Thank you!"]),
    ];
    const url = `https://wa.me/${data.settings.business.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
    setReady(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }
  return (
    <div className="appointment-panel" id="appointment">
      <div className="appointment-intro">
        <Eyebrow>A LITTLE TIME, JUST FOR YOU</Eyebrow>
        <h3>
          Let’s make it
          <br />
          <em>your moment.</em>
        </h3>
        <p>
          Tell us what you have in mind. From everyday care to a special
          occasion, we’re here to help.
        </p>
        <span className="appointment-handwriting">
          Beautiful things
          <br />
          begin with hello.
        </span>
        <div className="appointment-reassurance">
          <MessageCircle size={20} />
          <span>
            Personal attention.
            <br />A conversation on WhatsApp.
          </span>
        </div>
      </div>
      <form
        className="appointment-form"
        onSubmit={submit}
        onChange={() => {
          setReady("");
          setError("");
        }}
      >
        {!compact && <div className="enquiry-switch" role="group" aria-label="Enquiry type">
          <button
            type="button"
            aria-pressed={kind === "appointment"}
            className={kind === "appointment" ? "selected" : ""}
            onClick={() => {
              setKind("appointment");
              setReady("");
              setError("");
            }}
          >
            Book an appointment
          </button>
          <button
            type="button"
            aria-pressed={kind === "query"}
            className={kind === "query" ? "selected" : ""}
            onClick={() => {
              setKind("query");
              setReady("");
              setError("");
            }}
          >
            Ask a question
          </button>
          <button
            type="button"
            aria-pressed={kind === "consultation"}
            className={kind === "consultation" ? "selected" : ""}
            onClick={() => {
              setKind("consultation");
              setReady("");
              setError("");
            }}
          >
            Consultation
          </button>
        </div>}
        <div className="appointment-fields">
          <label htmlFor={`${id}-name`}>
            Your name <span>*</span>
            <input
              id={`${id}-name`}
              name="name"
              autoComplete="name"
              placeholder="Your full name"
              required
              minLength={2}
              maxLength={80}
            />
          </label>
          <label htmlFor={`${id}-phone`}>
            Phone number <span>*</span>
            <input
              id={`${id}-phone`}
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Your mobile number"
              required
              minLength={8}
              maxLength={20}
            />
          </label>
          {!compact && kind !== "query" && (
            <>
              <fieldset className="service-picker field-wide">
                <legend>Choose your services {kind === "appointment" ? "*" : "(optional)"}</legend>
                <p>Select one or more. We’ll discuss timing and availability together.</p>
                <div className="service-options">
                  {data.services.filter(s => s.active).map(s => <label key={s.id} className={selected.includes(s.title) ? "chosen" : ""}>
                    <input type="checkbox" name="services" value={s.title} checked={selected.includes(s.title)} onChange={e => setSelected(previous => e.target.checked ? [...previous, s.title] : previous.filter(title => title !== s.title))} />
                    <span>{s.title}</span>
                  </label>)}
                </div>
                <small aria-live="polite">{selected.filter(title => data.services.some(s => s.title === title)).length} services selected</small>
              </fieldset>
              <label htmlFor={`${id}-date`}>
                Preferred date <small>optional</small>
                <input id={`${id}-date`} name="date" type="date" min={today} />
              </label>
              <label htmlFor={`${id}-time`}>
                Preferred time <small>optional · IST</small>
                <input id={`${id}-time`} name="time" type="time" />
              </label>
            </>
          )}
          <label className="field-wide" htmlFor={`${id}-message`}>
            {kind === "query" ? "Your question" : "Anything we should know?"}
            {kind === "query" ? <span> *</span> : <small> optional</small>}
            <textarea
              key={kind}
              id={`${id}-message`}
              name="message"
              placeholder={
                kind === "query"
                  ? "Tell us how we can help…"
                  : "An occasion, a look you love, or a little more about your appointment…"
              }
              rows={3}
              required={kind === "query"}
              minLength={kind === "query" ? 5 : undefined}
              maxLength={1000}
            />
          </label>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button whatsapp-submit">
          <MessageCircle size={18} />
          Continue on WhatsApp <ArrowUpRight size={17} />
        </button>
        <p className="form-note">
          Continuing shares the details you enter with WhatsApp to prepare your
          message; you choose when to send it to us.
          {kind === "appointment" &&
            " We’ll confirm your appointment there."}{" "}
          <Link to="/privacy">Privacy Policy</Link> ·{" "}
          <Link to="/terms">Booking terms</Link>. Please do not include medical
          records or payment details.
        </p>
        {ready && (
          <div className="whatsapp-ready" role="status">
            <Check size={18} />
            <p>
              Your message is ready.{" "}
              <a href={ready} target="_blank" rel="noopener noreferrer">
                Open WhatsApp
              </a>{" "}
              to send it.
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
