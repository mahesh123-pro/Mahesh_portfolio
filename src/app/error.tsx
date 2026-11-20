"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="shell status-page">
      <span className="eyebrow">CONNECTION INTERRUPTED</span>
      <h1>Let’s try that again.</h1>
      <p>The content service is temporarily unavailable.</p>
      <button className="button" onClick={reset}>
        Retry
      </button>
    </main>
  );
}
