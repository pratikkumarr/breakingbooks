"use client";

import { useState } from "react";
import { saveAnalyticsChoice, useAnalyticsChoice } from "@/lib/privacy-preferences";

export default function AnalyticsPreferences() {
  const choice = useAnalyticsChoice();
  const [storageError, setStorageError] = useState(false);
  const buttonClass = "min-h-11 rounded-md border border-border bg-surface px-4 py-2 font-medium text-foreground hover:border-accent focus-visible:outline-2 focus-visible:outline-accent";

  function choose(value: "allow" | "deny") {
    setStorageError(!saveAnalyticsChoice(value));
  }

  return (
    <>
      <div role="group" aria-label="Optional analytics" className="mt-4 flex flex-wrap gap-3">
        <button type="button" aria-pressed={choice === "deny"} onClick={() => choose("deny")} className={buttonClass}>Reject analytics</button>
        <button type="button" aria-pressed={choice === "allow"} onClick={() => choose("allow")} className={buttonClass}>Allow analytics</button>
      </div>
      <p role="status" className="mt-3 text-sm">
        {storageError ? "Your browser could not save the change." : choice === "allow" ? "Analytics is allowed in this browser." : choice === "deny" ? "Analytics is off in this browser." : "Analytics is off until you allow it."}
      </p>
    </>
  );
}
