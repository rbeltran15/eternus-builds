"use client";

import { useState } from "react";

// Older-browser fallback: copy via a temporary hidden text box.
function legacyCopy(text: string): boolean {
  try {
    const box = document.createElement("textarea");
    box.value = text;
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(box);
    return ok;
  } catch {
    return false;
  }
}

// Copies a build's ID so it can be pasted into the in-game build browser search.
export default function CopyBuildId({ id }: { id: number }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(String(id));
      ok = true;
    } catch {
      ok = legacyCopy(String(id));
    }
    setState(ok ? "copied" : "failed");
    setTimeout(() => setState("idle"), ok ? 1500 : 4000);
  }

  const styles = {
    idle: "border-gold/50 text-gold hover:bg-gold/10",
    copied: "border-win bg-win/15 text-win",
    failed: "border-loss bg-loss/15 text-loss select-all",
  };
  const text = { idle: `Copy ID ${id}`, copied: "Copied!", failed: `Copy manually: ${id}` };

  return (
    <button
      onClick={copy}
      title="Copy the build ID, then paste it into the search in Deadlock's build browser"
      className={`rounded-md border px-2 py-1 text-xs font-semibold transition ${styles[state]}`}
    >
      {text[state]}
    </button>
  );
}
