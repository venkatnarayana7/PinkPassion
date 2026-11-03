import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useContent } from "../lib/content";
import { Eyebrow, Modal } from "./UI";
export function StoryFilm({ onClose }: { onClose: () => void }) {
  const { data } = useContent();
  const [error, setError] = useState(false);
  return (
    <Modal
      label="The Pink Passion beauty film"
      onClose={onClose}
      className="beauty-film-modal"
    >
      <div className="film-frame">
        <video
          controls
          playsInline
          preload="metadata"
          poster="/images/hero-floral.webp"
          aria-label="Pink Passion editorial beauty film"
          onError={() => setError(true)}
        >
          <source src="/videos/pink-passion-edit.mp4" type="video/mp4" />
          <track
            kind="descriptions"
            src="/videos/pink-passion-descriptions.vtt"
            srcLang="en"
            label="English visual descriptions"
          />
          Your browser does not support embedded video.
        </video>
        {error && (
          <p className="film-error" role="alert">
            The film couldn’t load. Please try again, or{" "}
            <a href="/videos/pink-passion-edit.mp4">open the video</a>.
          </p>
        )}
      </div>
      <div className="film-caption">
        <div>
          <Eyebrow>THE PINK PASSION EDIT</Eyebrow>
          <h2>Beauty is a feeling.</h2>
          <p>
            A short, silent editorial film celebrating beauty, bridal moments
            and time for yourself.
          </p>
        </div>
        <Link to="/contact#appointment" onClick={onClose} className="button">
          {data.settings.hero.cta}
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </Modal>
  );
}
