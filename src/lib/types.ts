export type Service = {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  active: boolean;
  sort_order: number;
  price: string;
};
export type GalleryItem = {
  id: string;
  title: string;
  category: string;
  image: string;
  active: boolean;
  sort_order: number;
};
export type Settings = {
  business: {
    name: string;
    tagline: string;
    owner: string;
    logo: string;
    youtube: string;
    phone: string;
    whatsapp: string;
    address: string;
    maps: string;
    mapEmbedUrl: string;
    hours: string;
    instagram: string;
    facebook: string;
  };
  media: {
    skin: string; hair: string; grooming: string; eyebrows: string; bridal: string; treatments: string; cta: string; about: string;
  };
  hero: {
    heading: string;
    accent: string;
    subtitle: string;
    image: string;
    cta: string;
  };
  bridal: {
    heading: string;
    description: string;
    image: string;
    services: string;
  };
  about: {
    heading: string;
    description: string;
    values: string;
    image: string;
    imageAlt: string;
    image2: string;
    imageAlt2: string;
    image3: string;
    imageAlt3: string;
  };
};
export type Reviews = {
  rating: number;
  review_count: number;
  url: string;
  testimonials?: { name: string; quote: string; source_url: string }[];
};
export type Content = {
  settings: Settings;
  services: Service[];
  gallery: GalleryItem[];
  reviews: Reviews;
};
// What the API returns; settings and reviews are null until first saved.
export type StoredContent = Omit<Content, "settings" | "reviews"> & {
  settings: Partial<Settings> | null;
  reviews: Reviews | null;
};
