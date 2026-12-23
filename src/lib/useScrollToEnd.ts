import { useLayoutEffect, useRef } from "react";

/** Starts a wide table on the latest year, the one people look for first. */
export function useScrollToEnd<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
  }, []);
  return ref;
}
