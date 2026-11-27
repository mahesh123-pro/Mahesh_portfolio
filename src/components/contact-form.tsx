"use client";
import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Script from "next/script";
import { ArrowUpRight, Check } from "@/components/icons";
import { contactSchema } from "@/lib/contact-validation";
declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
        },
      ) => string;
      reset: (id: string) => void;
    };
  }
}
export function ContactForm({
  siteKey,
  nonce,
}: {
  siteKey?: string;
  nonce?: string;
}) {
  const [status, setStatus] = useState("");
  const [success, setSuccess] = useState(false);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof contactSchema>,
    unknown,
    z.output<typeof contactSchema>
  >({
    resolver: zodResolver(contactSchema),
    defaultValues: { website: "", token: "" },
  });
  const submit = handleSubmit(async (values) => {
    setStatus("");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const b = await r.json();
      if (!r.ok) throw Error(b.error);
      setSuccess(true);
      reset();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Message could not be sent.");
    } finally {
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
      setValue("token", "");
    }
  });
  return success ? (
    <div className="contact-success" role="status">
      <Check />
      <h3>Message received.</h3>
      <p>Thank you for reaching out.</p>
      <button className="button secondary" onClick={() => setSuccess(false)}>
        Send another message
      </button>
    </div>
  ) : (
    <form onSubmit={submit} className="contact-form" noValidate>
      <div className="form-two">
        {(["name", "email"] as const).map((k) => (
          <label key={k}>
            {k === "name" ? "Your name" : "Email address"}
            <input
              {...register(k)}
              autoComplete={k}
              type={k === "email" ? "email" : "text"}
              placeholder={
                k === "name" ? "How should I call you?" : "you@company.com"
              }
              aria-invalid={!!errors[k]}
              aria-describedby={errors[k] ? `contact-${k}-error` : undefined}
            />
            {errors[k] && (
              <small className="field-error" id={`contact-${k}-error`}>
                {errors[k].message}
              </small>
            )}
          </label>
        ))}
      </div>
      <label>
        What’s on your mind?
        <input
          {...register("subject")}
          placeholder="A project, an opportunity, an idea…"
          aria-invalid={!!errors.subject}
          aria-describedby={
            errors.subject ? "contact-subject-error" : undefined
          }
        />
        {errors.subject && (
          <small className="field-error" id="contact-subject-error">
            {errors.subject.message}
          </small>
        )}
      </label>
      <label>
        Your message
        <textarea
          {...register("message")}
          rows={4}
          placeholder="Tell me a little about it."
          aria-invalid={!!errors.message}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
        />
        {errors.message && (
          <small className="field-error" id="contact-message-error">
            {errors.message.message}
          </small>
        )}
      </label>
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input {...register("website")} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {siteKey && (
        <>
          <div ref={widget} />
          <Script
            nonce={nonce}
            src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
            onReady={() => {
              if (widget.current && !widgetId.current)
                widgetId.current = window.turnstile?.render(widget.current, {
                  sitekey: siteKey,
                  callback: (t) => setValue("token", t),
                  "expired-callback": () => setValue("token", ""),
                });
            }}
          />
        </>
      )}
      <div className="contact-submit">
        <span className="muted">Your message goes directly to my inbox.</span>
        <button className="button" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send message"}
          <ArrowUpRight size={17} />
        </button>
      </div>
      <p role="alert" className="field-error">
        {status}
      </p>
    </form>
  );
}
