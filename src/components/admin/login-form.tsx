"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";
export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <form
      className="login-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        try {
          const r = await fetch("/api/auth/sign-in/email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: form.get("email"),
              password: form.get("password"),
              rememberMe: false,
            }),
          });
          if (!r.ok) {
            setError(
              r.status === 503
                  ? "Authentication is not configured. Complete the server setup."
                  : "Sign in failed. Check your email and password.",
            );
            return;
          }
          router.replace("/admin");
          router.refresh();
        } catch {
          setError("Unable to connect. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Email address
        <input
          type="email"
          autoComplete="username"
          name="email"
          required
          placeholder="you@example.com"
        />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      <p className="field-error" role="alert">
        {error}
      </p>
      <button className="button" disabled={busy}>
        {busy ? "Signing in…" : "Enter workspace"}
        <ArrowRight size={17} />
      </button>
      <span className="mono muted">
        <LockKeyhole size={12} /> Secure, expiring session
      </span>
    </form>
  );
}
