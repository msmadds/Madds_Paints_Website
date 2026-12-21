"use client";

import { useState } from "react";
import { MEDIUMS } from "@/lib/mediums";

const OTHER = "__other";

/**
 * Medium picker: a drop-down of the standard mediums, plus "Other" for a one-off.
 * Posts the final text as `medium`, so the save action is unchanged.
 * An existing value that is not in the list (an older spelling) stays selected until changed.
 */
export function MediumField({ value = "", className }: { value?: string; className?: string }) {
  const current = value.trim();
  const listed = (MEDIUMS as readonly string[]).includes(current);
  const [choice, setChoice] = useState(current === "" ? "" : listed ? current : `old:${current}`);
  const [other, setOther] = useState("");

  const medium = choice === OTHER ? other.trim() : choice.startsWith("old:") ? choice.slice(4) : choice;

  return (
    <div className={className}>
      <label htmlFor="a-medium-choice" className="field-label">Medium</label>
      <select id="a-medium-choice" className="field" value={choice} onChange={(e) => setChoice(e.target.value)}>
        <option value="">Not stated</option>
        {MEDIUMS.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
        {current && !listed && <option value={`old:${current}`}>{current} (current, not in the list)</option>}
        <option value={OTHER}>Other (type it)…</option>
      </select>
      {choice === OTHER && (
        <input
          aria-label="Other medium"
          className="field mt-2"
          value={other}
          onChange={(e) => setOther(e.target.value)}
          placeholder="e.g. Mixed media on canvas"
          maxLength={200}
          autoFocus
        />
      )}
      <input type="hidden" name="medium" value={medium} />
      <p className="mt-1 text-[0.8125rem] text-stone">Pick from the list so the same medium is always spelled the same way.</p>
    </div>
  );
}
