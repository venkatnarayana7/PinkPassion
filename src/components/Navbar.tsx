import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, ArrowUpRight } from "lucide-react";
import { Brand, Modal } from "./UI";
export const links = [
  "Home",
  "Services",
  "Bridal",
  "Gallery",
  "About",
  "Contact",
];
export function Navbar() {
  const { pathname } = useLocation();
  const [atFooter, setAtFooter] = useState(false),
    [open, setOpen] = useState(false),
    [visible, setVisible] = useState(pathname !== "/"),
    [dark, setDark] = useState(pathname === "/" || pathname === "/bridal");
  useEffect(() => {
    setOpen(false);
    function update() {
      const intro = document.querySelector<HTMLElement>(".cinema");
      setDark(
        (pathname === "/" &&
          !!intro &&
          window.scrollY < intro.offsetHeight - 130) ||
          (pathname === "/bridal" &&
            window.scrollY < window.innerHeight * 0.65),
      );
      setVisible(
        pathname !== "/" ||
          !intro ||
          window.scrollY >= intro.offsetHeight - window.innerHeight * 1.15 ||
          matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);
  useEffect(() => {
    const footer = document.querySelector(".premium-footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setAtFooter(entry.isIntersecting), { rootMargin: "0px 0px -35% 0px" });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);
  return (
    <>
      <header
        className={`nav-shell ${visible && !atFooter ? "is-visible" : ""} ${dark ? "glass-dark" : "glass-light"}`}
        inert={!visible || atFooter}
      >
        <Link to="/" aria-label="Pink Passion home">
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((l) => (
            <NavLink
              key={l}
              end={l === "Home"}
              to={l === "Home" ? "/" : `/${l.toLowerCase()}`}
            >
              {l}
            </NavLink>
          ))}
        </nav>
        <Link className="button small" to="/contact#appointment">
          <span className="booking-desktop">Book Appointment</span>
          <span className="booking-mobile">Book Now</span>{" "}
          <ArrowUpRight size={14} />
        </Link>
        <button
          className="icon-button mobile-menu-button"
          aria-label="Open navigation"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Menu />
        </button>
      </header>
      {open && (
        <Modal
          label="Navigation"
          onClose={() => setOpen(false)}
          className="menu-modal"
        >
          <Brand />
          <p className="menu-caption">BEAUTY, WITH A PERSONAL TOUCH</p>
          <nav aria-label="Mobile navigation">
            {links.map((l) => (
              <NavLink
                end={l === "Home"}
                onClick={() => setOpen(false)}
                key={l}
                to={l === "Home" ? "/" : `/${l.toLowerCase()}`}
              >
                {l}
                <ArrowUpRight size={19} strokeWidth={1} />
              </NavLink>
            ))}
          </nav>
          <Link
            className="button"
            to="/contact#appointment"
            onClick={() => setOpen(false)}
          >
            Book Appointment
          </Link>
        </Modal>
      )}
    </>
  );
}
