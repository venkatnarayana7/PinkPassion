import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ImagePlus,
  LogOut,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import {
  defaults,
  categories,
  galleryCategories,
  normalizeSettings,
} from "../lib/defaults";
import type { Service, GalleryItem, Settings, Reviews } from "../lib/types";
import { cleanText, safeUrl, safeMapEmbed } from "../lib/helpers";
import { removeUpload, storagePattern, uploadImage } from "../lib/uploads";
import { useContent } from "../lib/content";
import { Brand, Modal, Picture } from "../components/UI";
import "./admin.css";
type Tab =
  "Business" | "Images" | "Hero" | "Services" | "Gallery" | "Bridal" | "About" | "Reviews";
const tabs: Tab[] = [
  "Business",
  "Hero",
  "Images",
  "Services",
  "Gallery",
  "Bridal",
  "About",
  "Reviews",
];
function message(e: unknown) {
  return e instanceof Error
    ? e.message
    : typeof e === "object" && e && "message" in e
      ? String(e.message)
      : "Something went wrong. Please try again.";
}
function Field({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          maxLength={5000}
          required={required}
        />
      ) : (
        <input
          type={type}
          step={type === "number" ? "any" : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={1000}
          required={required}
        />
      )}
    </label>
  );
}
function ImageField({
  value,
  onChange,
  bucket,
  onBusy,
}: {
  value: string;
  onChange: (v: string) => void;
  bucket: "gallery" | "site-assets";
  onBusy: (v: boolean) => void;
}) {
  const [progress, setProgress] = useState<number | null>(null),
    [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    onBusy(true);
    setProgress(0);
    setError("");
    try {
      const path = await uploadImage(file, bucket, setProgress);
      onChange(path);
    } catch (e) {
      setError(message(e));
    } finally {
      onBusy(false);
      setProgress(null);
    }
  }
  return (
    <div className="image-field">
      {value && <Picture src={value} alt="Current image" />}
      <label className="upload-control">
        <ImagePlus size={18} />
        {value ? "Replace image" : "Upload image"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={progress !== null}
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {value && <button type="button" className="button outline" disabled={progress !== null} onClick={() => onChange("")}>Remove selected image</button>}
      <small>
        JPEG, PNG or WebP · up to 12 MB. Automatically compressed to WebP.
      </small>
      {progress !== null && (
        <>
          <progress
            value={progress}
            max="100"
            aria-label="Image upload progress"
          />
          <span role="status">Uploading {progress}%</span>
        </>
      )}
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
export default function Admin() {
  const [session, setSession] = useState<Session | null>(null),
    [authorized, setAuthorized] = useState(false),
    [checking, setChecking] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    document.title = "Admin | Pink Passion";
    if (!supabase) {
      setChecking(false);
      return;
    }
    let alive = true;
    let accessCheck = 0;
    async function check(s: Session | null) {
      if (!alive) return;
      const currentCheck = ++accessCheck;
      setError("");
      setSession(s);
      setAuthorized(false);
      setChecking(true);
      if (s) {
        const { data, error } = await supabase!.rpc("is_admin");
        if (alive && currentCheck === accessCheck) {
          setAuthorized(data === true && !error);
          if (error)
            setError(
              "Could not verify admin access. Please try signing in again.",
            );
        }
      }
      if (alive && currentCheck === accessCheck) setChecking(false);
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error && alive) {
        setError(message(error));
        setChecking(false);
      } else void check(data.session);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setTimeout(() => void check(s), 0);
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  if (checking)
    return (
      <div className="admin-loading" role="status">
        Checking secure access…
      </div>
    );
  if (!supabase)
    return (
      <div className="admin-login">
        <Brand />
        <h1>Connect your dashboard</h1>
        <p>
          Add your Supabase project URL and public key to the deployment
          environment, then run the included database migration. See README.md
          for the exact setup.
        </p>
        <Link className="button outline" to="/">
          Return to website
        </Link>
      </div>
    );
  if (!session) return <Login error={error} setError={setError} />;
  if (!authorized)
    return (
      <div className="admin-login">
        <h1>Admin access required</h1>
        <p>This account does not have permission to manage Pink Passion.</p>
        {error && <p role="alert">{error}</p>}
        <button
          className="button"
          onClick={async () => {
            const { error } = await supabase!.auth.signOut();
            if (error) setError(message(error));
          }}
        >
          Sign out
        </button>
      </div>
    );
  return <Dashboard email={session.user.email || "Administrator"} />;
}
function Login({
  error,
  setError,
}: {
  error: string;
  setError: (v: string) => void;
}) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error } = await supabase!.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-login">
      <Link to="/">
        <Brand />
      </Link>
      <p className="eyebrow">PRIVATE DASHBOARD</p>
      <h1>
        A little behind
        <br />
        <em>the beauty.</em>
      </h1>
      <p>Sign in to manage your website.</p>
      <form onSubmit={submit}>
        <label className="admin-field">
          <span>Email address</span>
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="admin-field">
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="admin-error">
            {error}
          </p>
        )}
        <button disabled={busy} className="button" type="submit">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <Link className="text-link" to="/">
        Back to website
      </Link>
    </main>
  );
}
function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>("Business"),
    [settings, setSettings] = useState<Settings>(defaults.settings),
    [reviews, setReviews] = useState<Reviews>(defaults.reviews),
    [services, setServices] = useState<Service[]>([]),
    [gallery, setGallery] = useState<GalleryItem[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState<Service | GalleryItem | null>(null),
    [confirm, setConfirm] = useState<Service | GalleryItem | null>(null);
  const { reload } = useContent();
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  async function load() {
    setLoading(true);
    setError("");
    try {
      const [a, b, c, d] = await Promise.all([
        supabase!.from("site_settings").select("*").eq("id", 1).maybeSingle(),
        supabase!.from("services").select("*").order("sort_order"),
        supabase!.from("gallery").select("*").order("sort_order"),
        supabase!.from("reviews_summary").select("*").eq("id", 1).maybeSingle(),
      ]);
      for (const r of [a, b, c, d]) if (r.error) throw r.error;
      setSettings(normalizeSettings(a.data?.content));
      setServices(b.data ?? []);
      setGallery(c.data ?? []);
      setReviews(d.data ?? defaults.reviews);
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }
  function changeSection(section: keyof Settings, key: string, value: string) {
    setSettings((s) => {
      const next = { ...s, [section]: { ...s[section], [key]: value } };
      if (section === "business" && key === "phone") {
        let digits = value.replace(/\D/g, "");
        if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
        if (digits.length === 10) digits = "91" + digits;
        next.business.whatsapp = digits;
      }
      if (section === "business" && key === "address") {
        next.business.maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(value);
        next.business.mapEmbedUrl = "";
      }
      return next;
    });
    setDirty(true);
  }
  async function saveContent(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (tab === "Reviews") {
        if (
          reviews.rating < 0 ||
          reviews.rating > 5 ||
          !Number.isInteger(reviews.review_count) ||
          reviews.review_count < 0
        )
          throw Error("Use a rating from 0 to 5 and a whole review count.");
        if (reviews.url && !safeUrl(reviews.url))
          throw Error("Enter a valid HTTPS Google review URL.");
        const testimonials = (reviews.testimonials || []).map((item) => ({
          name: cleanText(item.name).trim(),
          quote: cleanText(item.quote).trim(),
          source_url: cleanText(item.source_url).trim(),
        }));
        if (
          testimonials.length > 5 ||
          testimonials.some(
            (t) =>
              !t.name ||
              !t.quote ||
              t.name.length > 100 ||
              t.quote.length > 1000 ||
              (t.source_url && !safeUrl(t.source_url)),
          )
        )
          throw Error(
            "Add up to five approved testimonials with a name (100 characters), quote (1,000 characters), and optional HTTPS source link.",
          );
        if (
          testimonials.length &&
          !new FormData(e.target as HTMLFormElement).get("confirm-testimonials")
        )
          throw Error(
            "Confirm these testimonials are authentic and approved for publication.",
          );
        const { error } = await supabase!
          .from("reviews_summary")
          .upsert({ id: 1, ...reviews, testimonials, published: true });
        if (error) throw error;
      } else {
        const clean = structuredClone(settings);
        for (const section of Object.keys(clean) as (keyof Settings)[]) {
          for (const key of Object.keys(clean[section])) {
            const obj = clean[section] as unknown as Record<string, string>;
            obj[key] = cleanText(obj[key]);
          }
        }
        if (!clean.business.name || !clean.hero.heading || !clean.hero.accent)
          throw Error(
            "Business name and both hero heading lines are required.",
          );
        if (
          !/^\+?[\d\s()-]{7,25}$/.test(clean.business.phone) ||
          !/^\d{8,15}$/.test(clean.business.whatsapp)
        )
          throw Error(
            "Enter a valid phone number and a WhatsApp number with country code (digits only).",
          );
        for (const key of ["maps", "instagram", "facebook", "youtube"] as const)
          if (clean.business[key] && !safeUrl(clean.business[key]))
            throw Error("Links must be valid HTTPS addresses.");
        if (
          clean.business.mapEmbedUrl &&
          !safeMapEmbed(clean.business.mapEmbedUrl)
        )
          throw Error(
            "Use an HTTPS Google Maps embed URL from www.google.com/maps or maps.google.com/maps.",
          );
        for (const image of [
          clean.business.logo,
          ...Object.values(clean.media),
          clean.hero.image,
          clean.bridal.image,
          clean.about.image,
          clean.about.image2,
          clean.about.image3,
        ])
          if (image && !safeUrl(image, true) && !storagePattern.test(image))
            throw Error("Please upload a valid image.");
        const { error } = await supabase!
          .from("site_settings")
          .upsert({ id: 1, content: clean, published: true });
        if (error) throw error;
        setSettings(clean);
      }
      setDirty(false);
      setNotice("Changes published.");
      await reload();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function saveItem(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const item = {
        ...editing,
        title: cleanText(editing.title),
        category: cleanText(editing.category),
      };
      if (!item.title || !item.category)
        throw Error("Title and category are required.");
      if (tab === "Gallery" && !item.image)
        throw Error("Upload an image before saving.");
      if ("description" in item) {
        item.description = cleanText(item.description);
        item.price = cleanText(item.price);
      }
      const { error } = await supabase!
        .from(tab === "Services" ? "services" : "gallery")
        .upsert(item);
      if (error) throw error;
      setEditing(null);
      setNotice("Saved successfully.");
      await load();
      await reload();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function removeItem() {
    if (!confirm) return;
    setBusy(true);
    setError("");
    try {
      const { error } = await supabase!
        .from(tab === "Services" ? "services" : "gallery")
        .delete()
        .eq("id", confirm.id);
      if (error) throw error;
      try {
        await removeUpload(confirm.image);
      } catch {
        setNotice(
          "Content deleted. Its unused image can be removed in Supabase Storage.",
        );
      }
      setConfirm(null);
      await load();
      await reload();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function moveItem(index: number, direction: number) {
    const items = tab === "Services" ? services : gallery;
    if (index + direction < 0 || index + direction >= items.length) return;
    const ordered = [...items];
    [ordered[index], ordered[index + direction]] = [
      ordered[index + direction],
      ordered[index],
    ];
    setBusy(true);
    setError("");
    try {
      const { error } = await supabase!.rpc("reorder_content", {
        table_name: tab === "Services" ? "services" : "gallery",
        ordered_ids: ordered.map((i) => i.id),
      });
      if (error) throw error;
      await load();
      await reload();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  function switchTab(t: Tab) {
    if (dirty && !window.confirm("You have unpublished changes. Discard them?"))
      return;
    if (dirty) {
      setDirty(false);
      void load();
    }
    setTab(t);
    setError("");
    setNotice("");
  }
  async function logout() {
    if (dirty && !window.confirm("Discard unpublished changes and sign out?"))
      return;
    const { error } = await supabase!.auth.signOut();
    if (error) setError(message(error));
  }
  const section =
    tab === "Business"
      ? "business"
      : tab === "Images" ? "media"
      : tab === "Hero"
        ? "hero"
        : tab === "Bridal"
          ? "bridal"
          : "about";
  const labels: Record<string, string> = {
    logo: "Brand logo · header, footer and intro",
    youtube: "YouTube URL (optional)",
    image: "Main image / shop photo 1", image2: "Shop photo 2", image3: "Shop photo 3",
    skin: "Skin & Facial card", hair: "Hair Care card", grooming: "Waxing & Grooming card", eyebrows: "Eyebrow card", bridal: "Bridal card", treatments: "Special Treatments card", about: "About introduction image",
    name: "Business name",
    tagline: "Tagline",
    phone: "Phone",
    whatsapp: "WhatsApp (country code + number, digits only)",
    address: "Address",
    maps: "Google Maps location URL",
    mapEmbedUrl: "Google Maps embed URL (optional; use the iframe src only)",
    hours: "Opening hours (one line per day)",
    instagram: "Instagram URL (optional)",
    facebook: "Facebook URL (optional)",
    heading: "Heading (line breaks allowed)",
    accent: "Hero second line",
    subtitle: "Hero subtitle",
    cta: "Appointment button text",
    description: "Description",
    services: "Bridal services (one per line)",
    values: "Values (one per line)",
    owner: "Owner name",
    imageAlt: "Shop photo 1 description (alt text)",
    imageAlt2: "Shop photo 2 description (alt text)",
    imageAlt3: "Shop photo 3 description (alt text)",
  };
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/">
          <Brand />
        </Link>
        <p className="admin-sidebar-label">YOUR WEBSITE</p>
        <nav aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t}
              className={tab === t ? "selected" : ""}
              onClick={() => switchTab(t)}
            >
              {t}
            </button>
          ))}
        </nav>
        <a href="/" target="_blank" rel="noreferrer" className="text-link">
          View website ↗
        </a>
        <button className="admin-logout" onClick={() => void logout()}>
          <LogOut size={16} />
          Sign out
        </button>
        <small>{email}</small>
      </aside>
      <main className="admin-main">
        <header>
          <div>
            <p className="eyebrow">PINK PASSION / DASHBOARD</p>
            <h1>{tab}</h1>
          </div>
          {(tab === "Services" || tab === "Gallery") && (
            <button
              className="button"
              onClick={() => {
                setError("");
                setEditing({
                  id: crypto.randomUUID(),
                  title: "",
                  category:
                    tab === "Services" ? categories[0] : galleryCategories[0],
                  image: "",
                  active: true,
                  sort_order: (tab === "Services" ? services : gallery).length,
                  ...(tab === "Services" ? { description: "", price: "" } : {}),
                });
              }}
            >
              <Plus size={17} />
              Add {tab === "Services" ? "service" : "photo"}
            </button>
          )}
        </header>
        {error && !editing && !confirm && (
          <div className="admin-error" role="alert">
            {error}
            <button onClick={() => void load()}>Retry loading</button>
          </div>
        )}
        {notice && (
          <p className="admin-success" role="status">
            <Check size={16} />
            {notice}
          </p>
        )}
        {!loading && <div className="admin-overview" aria-label="Content overview"><div><strong>{services.filter(item => item.active).length}</strong><span>Published services</span></div><div><strong>{gallery.filter(item => item.active).length}</strong><span>Published photos</span></div><div><strong>{reviews.testimonials?.length || 0}</strong><span>Approved experiences</span></div><p>Your owner dashboard is accessed directly at <code>/admin</code>. It is not linked from the public website.</p></div>}
        {loading ? (
          <p role="status">Loading your content…</p>
        ) : tab === "Services" || tab === "Gallery" ? (
          <>
            <p className="admin-help">
              Use the arrows to reorder. Inactive items are hidden from the
              public website.
            </p>
            <div className="admin-items">
              {(tab === "Services" ? services : gallery).map((item, i) => (
                <article key={item.id}>
                  {item.image && <Picture src={item.image} alt={item.title} />}
                  <div>
                    <strong>{item.title}</strong>
                    <small>
                      {item.category} · {item.active ? "Published" : "Inactive"}
                    </small>
                  </div>
                  <div className="item-controls">
                    <button
                      disabled={busy || i === 0}
                      aria-label={`Move ${item.title} up`}
                      onClick={() => void moveItem(i, -1)}
                    >
                      <ArrowUp size={17} />
                    </button>
                    <button
                      disabled={
                        busy ||
                        i ===
                          (tab === "Services" ? services : gallery).length - 1
                      }
                      aria-label={`Move ${item.title} down`}
                      onClick={() => void moveItem(i, 1)}
                    >
                      <ArrowDown size={17} />
                    </button>
                    <button
                      aria-label={`Edit ${item.title}`}
                      onClick={() => {
                        setError("");
                        setEditing({ ...item });
                      }}
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      aria-label={`Delete ${item.title}`}
                      onClick={() => {
                        setError("");
                        setConfirm(item);
                      }}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {!(tab === "Services" ? services : gallery).length && (
              <p className="empty">
                No {tab.toLowerCase()} yet. Add your first{" "}
                {tab === "Services" ? "service" : "photo"} above.
              </p>
            )}
          </>
        ) : (
          <form className="admin-form" onSubmit={saveContent}>
            {tab === "Reviews" ? (
              <>
                <p className="admin-help">
                  Use only the current business rating and review count. No
                  customer reviews are generated.
                </p>
                <fieldset className="testimonials-editor">
                  <legend>Client experiences · Home & About</legend>
                  <p className="admin-help">
                    Publish up to five real customer quotes. Keep consent and
                    source evidence in your business records. Empty slots never
                    appear publicly.
                  </p>
                  {(reviews.testimonials || []).map((item, index) => (
                    <div className="testimonial-editor" key={index}>
                      {(["name", "quote", "source_url"] as const).map((key) => (
                        <Field
                          key={key}
                          label={`${index + 1}. ${key === "source_url" ? "Original review URL (optional)" : key === "name" ? "Approved display name" : "Exact customer quote"}`}
                          value={item[key]}
                          multiline={key === "quote"}
                          onChange={(value) => {
                            setReviews({
                              ...reviews,
                              testimonials: reviews.testimonials!.map((t, i) =>
                                i === index ? { ...t, [key]: value } : t,
                              ),
                            });
                            setDirty(true);
                          }}
                        />
                      ))}
                      {index > 0 && <button type="button" className="button outline" onClick={() => {
                        const items = [...reviews.testimonials!];
                        [items[index - 1], items[index]] = [items[index], items[index - 1]];
                        setReviews({ ...reviews, testimonials: items }); setDirty(true);
                      }}>Move experience {index + 1} up</button>}
                      {item.quote && <figure className="experience-preview"><small>QUOTE PREVIEW</small><blockquote>{item.quote}</blockquote><figcaption>{item.name}</figcaption></figure>}
                      <button
                        type="button"
                        className="button outline"
                        onClick={() => {
                          setReviews({
                            ...reviews,
                            testimonials: reviews.testimonials!.filter(
                              (_, i) => i !== index,
                            ),
                          });
                          setDirty(true);
                        }}
                      >
                        Remove testimonial {index + 1}
                      </button>
                    </div>
                  ))}
                  <p className="admin-help">The client-experience section stays hidden until you publish a real quote. The first three appear on Home; up to five appear on About. The first quote is featured.</p>
                  {(reviews.testimonials || []).length < 5 && (
                    <button
                      type="button"
                      className="button outline"
                      onClick={() => {
                        setReviews({
                          ...reviews,
                          testimonials: [
                            ...(reviews.testimonials || []),
                            { name: "", quote: "", source_url: "" },
                          ],
                        });
                        setDirty(true);
                      }}
                    >
                      Add approved testimonial
                    </button>
                  )}
                  {!!reviews.testimonials?.length && (
                    <label className="testimonial-confirm">
                      <input
                        name="confirm-testimonials"
                        type="checkbox"
                        required
                      />{" "}
                      I have verified every quote and have permission to publish
                      these names and comments.
                    </label>
                  )}
                </fieldset>
                <Field
                  label="Google rating (0–5)"
                  type="number"
                  value={String(reviews.rating)}
                  onChange={(v) => {
                    setReviews({ ...reviews, rating: Number(v) });
                    setDirty(true);
                  }}
                />
                <Field
                  label="Google review count"
                  type="number"
                  value={String(reviews.review_count)}
                  onChange={(v) => {
                    setReviews({ ...reviews, review_count: Number(v) });
                    setDirty(true);
                  }}
                />
                <Field
                  label="Actual Google Business Profile / reviews URL"
                  type="url"
                  value={reviews.url}
                  onChange={(v) => {
                    setReviews({ ...reviews, url: v });
                    setDirty(true);
                  }}
                />
              </>
            ) : (
              <>
                {Object.entries(settings[section]).map(([key, value]) =>
                  (section === "media" || ["image", "image2", "image3", "logo"].includes(key)) ? (
                    <div key={key} className="admin-image-setting"><h3>{section === "media" && key === "cta" ? "Booking banner image" : labels[key] || key}</h3><ImageField
                      value={value}
                      bucket="site-assets"
                      onChange={(v) => changeSection(section, key, v)}
                      onBusy={setUploading}
                    /></div>
                  ) : (
                    <Field
                      key={`${section}-${key}`}
                      label={labels[key] || key}
                      value={value}
                      onChange={(v) => changeSection(section, key, v)}
                      multiline={[
                        "description",
                        "services",
                        "values",
                        "hours",
                        "address",
                        "heading",
                      ].includes(key)}
                      required={[
                        "name",
                        "heading",
                        "accent",
                        "phone",
                        "whatsapp",
                        "cta",
                      ].includes(key)}
                    />
                  ),
                )}
                {tab === "About" && (
                  <p className="admin-help">
                    Upload up to five actual shop photographs in order. Multiple photos slide automatically with pause and navigation controls. Empty slots are hidden. Add a description for each photo. Until supplied, the editorial care image remains.
                  </p>
                )}
                {tab === "Business" && (
                  <p className="admin-help">
                    Changing Phone also updates WhatsApp; you can override WhatsApp afterwards if it uses a different number. Changing Address regenerates directions and clears the old embedded map. Changes here update shared details across every page, including call and WhatsApp buttons, maps and footer. Social icons appear once you enter valid URLs. Leave unknown hours and social links empty. Contact details
                    here also update the contact page and footer.
                  </p>
                )}
              </>
            )}
            <button
              type="submit"
              className="button"
              disabled={busy || uploading}
            >
              {busy ? "Publishing…" : "Save & publish"}
            </button>
            {dirty && <small className="unsaved">Unpublished changes</small>}
          </form>
        )}
      </main>
      {editing && (
        <Modal
          label={`Edit ${tab === "Services" ? "service" : "gallery photo"}`}
          onClose={() => {
            if (!busy && !uploading) setEditing(null);
          }}
          className="admin-modal"
        >
          <h2>
            {editing.title || `New ${tab === "Services" ? "service" : "photo"}`}
          </h2>
          <form onSubmit={saveItem}>
            <Field
              label="Title / image description"
              value={editing.title}
              onChange={(v) => setEditing({ ...editing, title: v })}
              required
            />
            <label className="admin-field">
              <span>Category</span>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
              >
                {(tab === "Services" ? categories : galleryCategories).map(
                  (c) => (
                    <option key={c}>{c}</option>
                  ),
                )}
              </select>
            </label>
            {"description" in editing && (
              <>
                <Field
                  label="Description"
                  value={editing.description}
                  onChange={(v) => setEditing({ ...editing, description: v })}
                  multiline
                />
                <Field
                  label="Price (optional; leave empty if not supplied)"
                  value={editing.price}
                  onChange={(v) => setEditing({ ...editing, price: v })}
                />
              </>
            )}
            <ImageField
              value={editing.image}
              bucket={tab === "Gallery" ? "gallery" : "site-assets"}
              onChange={(v) => setEditing({ ...editing, image: v })}
              onBusy={setUploading}
            />
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) =>
                  setEditing({ ...editing, active: e.target.checked })
                }
              />
              Published on website
            </label>
            {error && (
              <p className="admin-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button"
              type="submit"
              disabled={busy || uploading}
            >
              {busy ? "Saving…" : "Save"}
            </button>
          </form>
        </Modal>
      )}
      {confirm && (
        <Modal
          label="Confirm deletion"
          onClose={() => {
            if (!busy) setConfirm(null);
          }}
          className="admin-modal"
        >
          <h2>Delete {confirm.title}?</h2>
          <p>
            This removes the item and its uploaded image. This cannot be undone.
          </p>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="confirm-actions">
            <button
              className="button outline"
              disabled={busy}
              onClick={() => setConfirm(null)}
            >
              Cancel
            </button>
            <button
              className="button"
              disabled={busy}
              onClick={() => void removeItem()}
            >
              {busy ? "Deleting…" : "Delete permanently"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
