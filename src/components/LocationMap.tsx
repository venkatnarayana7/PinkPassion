import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useContent } from "../lib/content";
import { safeUrl, safeMapEmbed } from "../lib/helpers";
export function LocationMap() {
  const { data } = useContent();
  const b = data.settings.business;
  const [enabled, setEnabled] = useState(false);
  const [loaded, setLoaded] = useState(false),
    [slow, setSlow] = useState(false);
  useEffect(() => {
    setLoaded(false);
    setSlow(false);
    if (!enabled) return;
    const timer = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(timer);
  }, [b.address, b.mapEmbedUrl, enabled]);
  const query = encodeURIComponent(b.address);
  const embed =
    safeMapEmbed(b.mapEmbedUrl) ||
    `https://maps.google.com/maps?hl=en&q=${query}&z=16&output=embed`;
  return (
    <div className="location-card premium-map">
      <div className="map-heading">
        <span className="map-pin">
          <MapPin size={22} strokeWidth={1.4} />
        </span>
        <div>
          <p>YOUR MOMENT OF CALM</p>
          <h3>Find your way to us.</h3>
        </div>
      </div>
      <div className="map-window">
        {!enabled && (
          <div className="map-consent">
            <MapPin size={32} strokeWidth={1} />
            <h4>A little closer to your moment.</h4>
            <p>
              Load Google Maps to explore our location. Google may process your
              browser information and use cookies.
            </p>
            <button className="button" onClick={() => setEnabled(true)}>
              Load interactive map <ArrowUpRight size={15} />
            </button>
          </div>
        )}
        {enabled && !loaded && (
          <div className="map-loading" role="status">
            <MapPin size={26} strokeWidth={1} />
            <span>
              {slow
                ? "The map is taking a little longer to load."
                : "Finding your way to us…"}
            </span>
            {slow && (
              <a
                href={safeUrl(b.maps)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps ↗
              </a>
            )}
          </div>
        )}
        {enabled && (
          <iframe
            title={`${b.name} location on Google Maps`}
            src={embed}
            width="600"
            height="450"
            loading="lazy"
            onLoad={() => setLoaded(true)}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
        <a
          className="map-fallback"
          href={
            safeUrl(b.maps) ||
            `https://www.google.com/maps/search/?api=1&query=${query}`
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          Open full map <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="map-address">
        <p>
          <MapPin size={17} />
          {b.address}
        </p>
        <a
          className="button"
          href={
            safeUrl(b.maps) ||
            `https://www.google.com/maps/search/?api=1&query=${query}`
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          Get Directions <ArrowUpRight size={16} />
        </a>
      </div>
    </div>
  );
}
