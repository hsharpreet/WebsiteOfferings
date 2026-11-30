"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Isolated password form rendered on /admin when no valid bf_admin cookie is present.
 * Contains no admin dashboard code, no customer data markup, and no data-fetching effects.
 */
export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", password }),
      });
      if (res.ok) {
        setPassword("");
        router.refresh();
      } else {
        setError(
          res.status === 429
            ? "Too many tries. Wait ten minutes."
            : res.status === 404
              ? "Admin portal is not configured."
              : "That password is not right.",
        );
      }
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="pane leads-login" onSubmit={submit}>
      <h1 className="leads-title">Bookfront admin</h1>
      <p className="leads-sub">Owner sign-in.</p>
      <label className="intake-label" htmlFor="admin-pw">
        Password
      </label>
      <input
        id="admin-pw"
        className="intake-input"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p className="onb-problems" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary leads-wide" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
