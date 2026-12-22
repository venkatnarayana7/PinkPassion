import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useContent } from "../lib/content";
import { imageUrl } from "../lib/uploads";
import { safeUrl } from "../lib/helpers";
export function Brand({ large = false }: { large?: boolean }) {
  const { data } = useContent();
  return (
    <span className={`brand ${large ? "brand-large" : ""}`}>
      {data.settings.business.logo ? <Picture src={data.settings.business.logo} alt="" /> : <img src="/lotus.svg" alt="" width="48" height="48" />}
      <span>
        <span className="brand-name">{data.settings.business.name}</span>
        <span className="brand-sub">BEAUTY PARLOUR</span>
        <span className="brand-ladies">LADIES ONLY</span>
      </span>
    </span>
  );
}
export function Picture({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [resolved, setResolved] = useState(
    src.startsWith("storage:") ? "" : src,
  );
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    setFailed(false);
    if (!src.startsWith("storage:")) {
      setResolved(src);
      return;
    }
    imageUrl(src)
      .then((url) => {
        if (alive) setResolved(url);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [src]);
  const url = safeUrl(resolved, true);
  return url && !failed ? (
    <img
      className={className}
      src={url}
      alt={alt}
      srcSet={
        /^\/images\/(hero|hero-floral|bridal|facial)\.webp$/.test(url)
          ? `${url.replace(".webp", "-480.webp")} 480w, ${url.replace(".webp", "-800.webp")} 800w, ${url} ${url.includes("hero-floral") ? 1536 : url.includes("hero") ? 1024 : 1086}w`
          : undefined
      }
      sizes={
        eager
          ? url.includes("hero-floral")
            ? "(max-width:800px) 150vh, 100vw"
            : "100vw"
          : "(max-width: 600px) 50vw, 40vw"
      }
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
      width="1200"
      height="1500"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className={`image-empty ${className}`} role="img" aria-label={alt}>
      {failed ? "Image unavailable" : ""}
    </span>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow">
      <span /> {children}
    </p>
  );
}
export function Modal({
  label,
  onClose,
  children,
  className = "",
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!,
      focused = document.activeElement as HTMLElement;
    d.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      d.close();
      // Scrolling to the focused control would send visitors back into the intro.
      focused?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        className="icon-button modal-close"
        aria-label="Close dialog"
        onClick={onClose}
      >
        <X />
      </button>
      {children}
    </dialog>
  );
}
