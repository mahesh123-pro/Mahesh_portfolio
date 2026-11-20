"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Form = dynamic(
  () => import("./contact-form").then((module) => module.ContactForm),
  {
    ssr: false,
    loading: () => <p role="status">Opening the message form…</p>,
  },
);

/** Load validation and form libraries near the contact section, not in the hero's critical path. */
export function DeferredContactForm({
  siteKey,
  nonce,
}: {
  siteKey?: string;
  nonce?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (items) => {
        if (items.some((item) => item.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ minHeight: 500 }}>
      {active ? (
        <Form siteKey={siteKey} nonce={nonce} />
      ) : (
        <div className="contact-form">
          <p>A project, an opportunity, or a useful conversation.</p>
          <button
            className="button secondary"
            type="button"
            onClick={() => setActive(true)}
          >
            Write a message
          </button>
          <noscript>
            <p>Use the email link to get in touch.</p>
          </noscript>
        </div>
      )}
    </div>
  );
}
