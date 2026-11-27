"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Script from "next/script";
import { ArrowUpRight, Check } from "@/components/icons";
import {
  visitorSchema,
  feedbackCategories,
  projectTypes,
  budgets,
  timelines,
} from "@/lib/visitor-validation";
import styles from "./connections.module.scss";
export function VisitorForm({
  kind,
  siteKey,
  nonce,
}: {
  kind: "feedback" | "project" | "meeting";
  siteKey?: string;
  nonce?: string;
}) {
  const [success, setSuccess] = useState(false),
    [error, setError] = useState("");
  const widget = useRef<HTMLDivElement>(null),
    widgetId = useRef<string | undefined>(undefined);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof visitorSchema>,
    unknown,
    z.output<typeof visitorSchema>
  >({
    resolver: zodResolver(visitorSchema),
    defaultValues: {
      kind,
      website: "",
      token: "",
      timeZone: kind === "meeting" ? "Asia/Kolkata" : undefined,
    },
  });
  useEffect(() => {
    if (kind === "meeting")
      setValue(
        "timeZone",
        Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata",
      );
  }, [kind, setValue]);
  const submit = handleSubmit(async (values) => {
    setError("");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const b = await r.json();
      if (r.status !== 201)
        throw Error(
          b.error || "Your message could not be saved. Please try again.",
        );
      setSuccess(true);
      reset();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Message could not be saved.");
    } finally {
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
      setValue("token", "");
    }
  });
  const fieldError = (key: keyof z.input<typeof visitorSchema>) =>
    errors[key] && (
      <small id={`visitor-${key}-error`} className="field-error">
        {errors[key]?.message}
      </small>
    );
  const attrs = (key: keyof z.input<typeof visitorSchema>) => ({
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `visitor-${key}-error` : undefined,
  });
  const select = (
    key: "category" | "projectType" | "budget" | "timeline",
    label: string,
    options: readonly string[],
  ) => (
    <label>
      {label}
      <select {...register(key)} {...attrs(key)}>
        <option value="">Choose an option</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      {fieldError(key)}
    </label>
  );
  if (success)
    return (
      <div className={`contact-success ${styles.success}`} role="status">
        <Check aria-hidden="true" />
        <h2>
          {kind === "meeting"
            ? "Meeting request received."
            : kind === "feedback"
              ? "Thank you for the feedback."
              : "Project enquiry received."}
        </h2>
        <p>
          {kind === "meeting"
            ? "Your proposed time is saved. This is a request, not a confirmed appointment. I’ll contact you using the email you provided."
            : kind === "feedback"
              ? "Your feedback has been saved privately in my inbox."
              : "Your project brief is saved. I’ll review the details and use your email to follow up."}
        </p>
        <button className="button secondary" onClick={() => setSuccess(false)}>
          Send another {kind === "feedback" ? "suggestion" : "request"}
        </button>
      </div>
    );
  return (
    <form
      className={`contact-form ${styles.form}`}
      onSubmit={submit}
      noValidate
    >
      <div className="form-two">
        <label>
          Your name {kind === "feedback" && "(optional)"}
          <input {...register("name")} autoComplete="name" {...attrs("name")} />
          {fieldError("name")}
        </label>
        <label>
          Email address {kind === "feedback" && "(optional)"}
          <input
            {...register("email")}
            type="email"
            autoComplete="email"
            {...attrs("email")}
          />
          {fieldError("email")}
        </label>
      </div>
      {kind === "feedback" &&
        select("category", "Feedback category", feedbackCategories)}
      {kind === "project" && (
        <>
          {select("projectType", "Project type", projectTypes)}
          <div className="form-two">
            {select("budget", "Budget range (INR)", budgets)}
            {select("timeline", "Preferred timeline", timelines)}
          </div>
          <p className={styles.hint}>
            These details help start a conversation; they are not a quote or
            commitment.
          </p>
        </>
      )}
      {kind === "meeting" && (
        <>
          <div className="form-two">
            <label>
              Preferred date and time
              <input
                {...register("preferredTime")}
                type="datetime-local"
                {...attrs("preferredTime")}
              />
              {fieldError("preferredTime")}
            </label>
            <label>
              Time zone
              <input
                {...register("timeZone")}
                placeholder="Asia/Kolkata"
                {...attrs("timeZone")}
              />
              {fieldError("timeZone")}
            </label>
          </div>
          <p className={styles.hint}>
            Enter the time as it appears in the selected time zone. Requests
            require personal confirmation.
          </p>
        </>
      )}
      <label>
        {kind === "project" ? "Project name or summary" : "Subject"}
        <input {...register("subject")} {...attrs("subject")} />
        {fieldError("subject")}
      </label>
      <label>
        {kind === "feedback"
          ? "Your feedback"
          : kind === "project"
            ? "What would you like to build?"
            : "What would you like to discuss?"}
        <textarea {...register("message")} rows={6} {...attrs("message")} />
        {fieldError("message")}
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
      <p className={styles.hint}>
        Saved privately in my portfolio inbox.{" "}
        <a href="/privacy">How your information is used</a>.
      </p>
      <p className="field-error" role="alert">
        {error}
      </p>
      <button className="button" disabled={isSubmitting}>
        {isSubmitting
          ? "Saving…"
          : kind === "feedback"
            ? "Send feedback"
            : kind === "project"
              ? "Send project enquiry"
              : "Request meeting"}
        <ArrowUpRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
