import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import App from "./App";

// Build-time only: renders the homepage to static HTML (see scripts/prerender.js).
// prerender() waits for every lazy() section, so the output contains all content.
export async function render(): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <App />
    </StrictMode>,
    // Inline every Suspense boundary: no fallback + hidden-div swap script in the HTML.
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  );
  return new Response(prelude).text();
}
