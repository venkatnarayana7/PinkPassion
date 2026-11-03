import type { Content, Service } from "./types";
export const images = {
  hero: "/images/hero.webp",
  cinematic: "/images/hero-floral.webp",
  bridal: "/images/bridal.webp",
  facial: "/images/facial.webp",
};
export const categories = [
  "Skin & Facial Care",
  "Hair Care & Styling",
  "Waxing & Grooming",
  "Eyebrow Beautification",
  "Bridal Services",
  "Special Treatments",
];
export const galleryCategories = [
  "Bridal",
  "Makeup",
  "Hair",
  "Facials",
  "Salon Interior",
];
const groups: Record<string, string[]> = {
  "Skin & Facial Care": ["Acne Treatments", "Facials", "Skin Care"],
  "Hair Care & Styling": [
    "Blow Dry",
    "Haircut",
    "Hairstyling",
    "Shampoo & Conditioning",
  ],
  "Waxing & Grooming": ["Body Waxing", "Manicure", "Pedicure"],
  "Eyebrow Beautification": [
    "Eyebrow Beautification",
    "Eyebrow Shaping",
    "Eyebrow Threading",
  ],
  "Bridal Services": [
    "Bridal Services",
    "Make-up",
    "Make-up Services",
    "Wedding and Event Preparation",
  ],
  "Special Treatments": ["Spa Services", "Tanning"],
};
export const categoryDescriptions = [
  "Thoughtful care for a fresh, luminous feeling.",
  "A beautiful finish, with your personal style in mind.",
  "The little details that help you feel your best.",
  "Carefully shaped. Naturally expressive.",
  "Considered beauty for your most memorable day.",
  "A little time to pause and care for yourself.",
];
export const defaults: Content = {
  settings: {
    business: {
      name: "Pink Passion",
      tagline: "Beauty is not just what you see, but how you feel.",
      owner: "N Keerthi",
      logo: "", youtube: "",
      phone: "9030232131",
      whatsapp: "919030232131",
      address: "CPHX+X2 Thimmapuram, Pedagummuluru, Andhra Pradesh",
      maps: "https://www.google.com/maps/search/?api=1&query=CPHX%2BX2%20Thimmapuram%2C%20Pedagummuluru%2C%20Andhra%20Pradesh",
      mapEmbedUrl: "",
      hours: "",
      instagram: "",
      facebook: "",
    },
    media: { skin: "", hair: "", grooming: "", eyebrows: "", bridal: "", treatments: "", cta: "", about: "" },
    hero: {
      heading: "Your Beauty",
      accent: "Our Passion",
      subtitle: "A more confident, more beautiful you.",
      image: images.cinematic,
      cta: "Book Appointment",
    },
    bridal: {
      heading: "For Your Most\nSpecial Moments",
      description:
        "From the first preparations to the final finishing touch, make space for yourself. Let us help you create a bridal look that feels beautifully, unmistakably you.",
      image: images.bridal,
      services: "Bridal Makeup\nMehendi\nPre-Bridal Care\nOccasion Styling",
    },
    about: {
      image: "",
      imageAlt: "Pink Passion beauty parlour interior",
      image2: "", imageAlt2: "Pink Passion salon",
      image3: "", imageAlt3: "Inside Pink Passion",
      heading: "More Than a\nBeauty Parlour",
      description:
        "Beauty is personal. At Pink Passion, we make room for you to feel comfortable, express your style and enjoy a little time for yourself. Our ladies-only parlour brings beauty, hair and bridal care together with thoughtful personal attention.",
      values: "Care\nQuality\nHygiene\nComfort\nLadies-Only Environment",
    },
  },
  services: Object.entries(groups)
    .flatMap(([category, titles]) =>
      titles.map((title) => ({
        id: "",
        title,
        category,
        description: "",
        image: "",
        price: "",
        active: true,
        sort_order: 0,
      })),
    )
    .map((s, i) => ({ ...s, id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`, sort_order: i })) as Service[],
  gallery: [],
  reviews: { rating: 4.5, review_count: 99, url: "" },
};

// Older saved settings inherit newly added fields without overwriting owner edits.
export function normalizeSettings(
  saved?: Partial<Content["settings"]>,
): Content["settings"] {
  const merged = {
    business: { ...defaults.settings.business, ...saved?.business },
    media: { ...defaults.settings.media, ...saved?.media },
    hero: { ...defaults.settings.hero, ...saved?.hero },
    bridal: { ...defaults.settings.bridal, ...saved?.bridal },
    about: { ...defaults.settings.about, ...saved?.about },
  };
  if (merged.hero.image === images.hero) merged.hero.image = images.cinematic;
  return merged;
}
