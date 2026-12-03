import { useState, useEffect, useCallback } from "react";
import api from "../../lib/api";

const queryCache = new Map();

export function clearTabbycatClientCache() {
  queryCache.clear();
}

export function useTabbycatQuery(url, options = {}) {
  const { enabled = true } = options;
  const cached = url ? queryCache.get(url) : undefined;
  const [data, setData] = useState(cached || null);
  const [loading, setLoading] = useState(enabled && !cached);
  const [error, setError] = useState(null);

  const fetchData = useCallback(
    async (forceRefresh = false) => {
      if (!url || !enabled) {
        setLoading(false);
        return null;
      }

      if (!forceRefresh && queryCache.has(url)) {
        const hit = queryCache.get(url);
        setData(hit);
        setLoading(false);
        setError(null);
        return hit;
      }

      setLoading(true);
      setError(null);
      try {
        const separator = url.includes("?") ? "&" : "?";
        const requestUrl = forceRefresh ? `${url}${separator}refresh=true` : url;
        const res = await api.get(requestUrl);
        queryCache.set(url, res.data);
        setData(res.data);
        return res.data;
      } catch (err) {
        const msg =
          err.response?.data?.error ||
          err.message ||
          "Unable to load Tabbycat tournament data";
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [url, enabled]
  );

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  return { data, loading, error, refetch: () => fetchData(true) };
}
