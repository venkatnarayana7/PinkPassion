import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { defaults, normalizeSettings } from "./defaults";
import type { Content, StoredContent } from "./types";
import { api } from "./api";
const Context = createContext<{
  data: Content;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
}>({ data: defaults, loading: false, error: "", reload: async () => {} });
export function ContentProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(defaults),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  async function reload() {
    try {
      const content = await api<StoredContent>("content");
      setData({
        settings: normalizeSettings(content.settings ?? undefined),
        services: content.services,
        gallery: content.gallery,
        reviews: content.reviews ?? defaults.reviews,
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
