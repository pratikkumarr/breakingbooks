"use client";

import { useState } from "react";
import { saveAnalyticsChoice, useAnalyticsChoice } from "@/lib/privacy-preferences";
import { buttonStyles } from "@/components/ui/button-styles";

export default function AnalyticsPreferences() {
  const choice = useAnalyticsChoice();
  const [storageError, setStorageError] = useState(false);
  const pressed = "aria-pressed:bg-mint aria-pressed:text-brand-deep aria-pressed:ring-brand";
  const choose = (v: "allow" | "deny") => setStorageError(!saveAnalyticsChoice(v));
  return (
    <>
      <div role="group" aria-label="Optional analytics" className="mt-4 flex flex-wrap gap-3">
        <button type="button" aria-pressed={choice === "deny"} onClick={() => choose("deny")} className={buttonStyles({ variant: "secondary", className: pressed })}>Reject analytics</button>
        <button type="button" aria-pressed={choice === "allow"} onClick={() => choose("allow")} className={buttonStyles({ variant: "secondary", className: pressed })}>Allow analytics</button>
      </div>
      <p role="status" className="mt-3 text-sm text-muted">
        {storageError ? "Your browser could not save the change." : choice === "allow" ? "Analytics is allowed in this browser." : choice === "deny" ? "Analytics is off in this browser." : "Analytics is off until you allow it."}
      </p>
    </>
  );
}
