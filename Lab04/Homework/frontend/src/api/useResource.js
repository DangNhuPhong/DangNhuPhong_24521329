import { useCallback, useEffect, useState } from "react";
import { request } from "./request.js";

export function useResource(url) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({
    url, data: null, offsetMs: 0, loading: true, error: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setState((previous) => ({
        url, data: previous.url === url ? previous.data : null,
        offsetMs: previous.url === url ? previous.offsetMs : 0,
        loading: true, error: "",
      }));
      try {
        const result = await request(url, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setState({ url, ...result, loading: false, error: "" });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setState((previous) => ({ ...previous, loading: false, error: error.message }));
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [url, revision]);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  const replace = useCallback((data) => {
    setState((previous) => ({ ...previous, data }));
  }, []);
  return {
    ...(state.url === url ? state : { data: null, loading: true, error: "", offsetMs: 0 }),
    reload, replace,
  };
}
