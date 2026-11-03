import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { defaults, normalizeSettings } from "./defaults";
import type { Content } from "./types";
import { supabase } from "./supabase";
const Context = createContext<{
  data: Content;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
}>({ data: defaults, loading: false, error: "", reload: async () => {} });
export function ContentProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(defaults),
    [loading, setLoading] = useState(!!supabase),
    [error, setError] = useState("");
  async function reload() {
    if (!supabase) return;
    try {
      const [settings, services, gallery, reviews] = await Promise.all([
        supabase
          .from("site_settings")
          .select("*")
          .eq("id", 1)
          .eq("published", true)
          .maybeSingle(),
        supabase
          .from("services")
          .select("*")
          .eq("active", true)
          .order("sort_order"),
        supabase
          .from("gallery")
          .select("*")
          .eq("active", true)
          .order("sort_order"),
        supabase
          .from("reviews_summary")
          .select("*")
          .eq("id", 1)
          .eq("published", true)
          .maybeSingle(),
      ]);
      for (const r of [settings, services, gallery, reviews])
        if (r.error) throw r.error;
      setData({
        settings: normalizeSettings(settings.data?.content),
        services: services.data ?? [],
        gallery: gallery.data ?? [],
        reviews: reviews.data ?? defaults.reviews,
      });
      setError("");
    } catch {
      setError(
        "Some updates are temporarily unavailable. Please call us for the latest information.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void reload();
  }, []);
  return (
    <Context.Provider value={{ data, loading, error, reload }}>
      {children}
    </Context.Provider>
  );
}
export const useContent = () => useContext(Context);
