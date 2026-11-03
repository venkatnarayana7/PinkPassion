import { Picture } from "./UI";
import { useContent } from "../lib/content";
export function LogoReveal() {
  const { data } = useContent();
  return (
    <div className="brand brand-large cinematic-brand">
      <div className="lotus-aura" aria-hidden="true" />
      {data.settings.business.logo ? <Picture className="custom-intro-logo" src={data.settings.business.logo} alt="Pink Passion logo" eager /> : <svg className="lotus-drawing" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id="lotus-light" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffedf0" />
            <stop offset=".5" stopColor="#e79aaa" />
            <stop offset="1" stopColor="#92384e" />
          </linearGradient>
        </defs>
        <g fill="url(#lotus-light)" stroke="#ffd9d8" strokeWidth=".9">
          <path
            pathLength="1"
            d="M50 10C30 33 34 52 50 70C66 52 70 33 50 10Z"
          />
          <path
            pathLength="1"
            d="M16 32C13 59 28 74 46 79C44 57 33 39 16 32Z"
          />
          <path
            pathLength="1"
            d="M84 32C67 39 56 57 54 79C72 74 87 59 84 32Z"
          />
          <path pathLength="1" d="M9 57C19 78 34 88 50 84C39 68 25 60 9 57Z" />
          <path
            pathLength="1"
            d="M91 57C75 60 61 68 50 84C66 88 81 78 91 57Z"
          />
        </g>
        <path
          className="lotus-center"
          pathLength="1"
          d="M50 23C41 38 42 48 50 59C58 48 59 38 50 23Z"
          fill="#431c2a"
          stroke="#f8b5c1"
          strokeWidth=".8"
        />
      </svg>}
      <span>
        <span className="brand-name">{data.settings.business.name}</span>
        <span className="brand-sub">BEAUTY PARLOUR</span>
        <span className="brand-ladies">LADIES ONLY</span>
      </span>
    </div>
  );
}
