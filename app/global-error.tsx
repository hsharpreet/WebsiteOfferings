"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

/** Last-resort error screen (WEB-130). The root layout is gone here, so it shows all three languages. */
const LINES = [
  { lang: "en-CA", text: "Something went wrong.", button: "Try again" },
  { lang: "fr-CA", text: "Une erreur s’est produite.", button: "Réessayer" },
  { lang: "es", text: "Algo salió mal.", button: "Intentar de nuevo" },
];

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en-CA">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: "48px 24px", textAlign: "center" }}>
        {LINES.map((line) => (
          <p key={line.lang} lang={line.lang}>
            {line.text}
          </p>
        ))}
        <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 44, padding: "0 20px", font: "inherit" }}>
          {LINES.map((line) => line.button).join(" · ")}
        </button>
      </body>
    </html>
  );
}
