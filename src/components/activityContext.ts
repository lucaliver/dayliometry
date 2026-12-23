import { createContext, useContext } from "react";

/** Opens the page of an activity from anywhere in the dashboard. */
export const ActivityContext = createContext<(activity: string) => void>(() => {});

export function useOpenActivity() {
  return useContext(ActivityContext);
}
