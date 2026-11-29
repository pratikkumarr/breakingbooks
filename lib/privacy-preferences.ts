import { useSyncExternalStore } from "react";

const storageKey = "breaking-books:analytics:v1";
type Choice = "allow" | "deny" | "unset";
let temporaryDenial = false;

export function readAnalyticsChoice(): Choice {
  if (temporaryDenial) return "deny";
  try {
    const value = window.localStorage.getItem(storageKey);
    return value === "allow" || value === "deny" ? value : "unset";
  } catch {
    return "unset";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(storageKey, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(storageKey, onChange);
  };
}

export function useAnalyticsChoice() {
  return useSyncExternalStore(subscribe, readAnalyticsChoice, (): Choice => "unset");
}

export function saveAnalyticsChoice(choice: "allow" | "deny") {
  try {
    window.localStorage.setItem(storageKey, choice);
    temporaryDenial = false;
    window.dispatchEvent(new Event(storageKey));
    return true;
  } catch {
    if (choice === "deny") temporaryDenial = true;
    window.dispatchEvent(new Event(storageKey));
    return false;
  }
}
