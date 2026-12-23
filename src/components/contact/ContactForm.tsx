"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowUpRight, CheckCircle2, LoaderCircle, MailWarning, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { CONTACT_LIMITS, contactSchema, type ContactInput, type ContactPayload, type ContactResponse } from "@/lib/contact-schema";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Status =
  | { kind: "idle" }
  | { kind: "success" }
  | { kind: "not-configured"; message: string }
  | { kind: "error"; message: string };

const fieldBase =
  "peer w-full rounded-[var(--radius-md)] border bg-bg/60 px-4 text-[0.95rem] text-ink placeholder:text-muted/70 transition-[border-color,box-shadow,background-color] duration-300 focus:outline-none focus-visible:outline-none focus:bg-bg focus:shadow-[0_0_0_4px_rgba(255,255,255,0.07)]";

function fieldClasses(invalid: boolean) {
  return cn(fieldBase, invalid ? "border-danger/70 focus:border-danger" : "border-line-strong hover:border-[#444448] focus:border-accent");
}

export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const statusRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput, unknown, ContactPayload>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", subject: "", message: "", website: "" },
  });

  const messageLength = useWatch({ control, name: "message" })?.length ?? 0;

  const focusStatus = () => requestAnimationFrame(() => statusRef.current?.focus());

  const onSubmit = async (values: ContactPayload) => {
    setStatus({ kind: "idle" });
    let response: Response;
    try {
      response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
    } catch {
      setStatus({ kind: "error", message: "Your message couldn’t be sent because the network request failed. Check your connection and try again." });
      focusStatus();
      return;
    }

    let data: ContactResponse | null = null;
    try {
      data = (await response.json()) as ContactResponse;
    } catch {
      data = null;
    }

    if (response.ok && data?.ok) {
      setStatus({ kind: "success" });
      reset();
      focusStatus();
      return;
    }

    if (data && !data.ok) {
      if (data.code === "VALIDATION_FAILED" && data.fieldErrors) {
        for (const [field, messages] of Object.entries(data.fieldErrors)) {
          if (messages?.[0]) setError(field as FieldPath<ContactInput>, { message: messages[0] }, { shouldFocus: true });
        }
      }
      setStatus(data.code === "NOT_CONFIGURED" ? { kind: "not-configured", message: data.message } : { kind: "error", message: data.message });
    } else {
      setStatus({ kind: "error", message: `The server responded unexpectedly (${response.status}). Your message was not sent.` });
    }
    focusStatus();
  };

  if (status.kind === "success") {
    return (
      <motion.div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        className="flex min-h-[28rem] flex-col items-start justify-center rounded-[var(--radius-xl)] border border-success/30 bg-success/[0.06] p-8 outline-none"
      >
        <motion.span initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
          <CheckCircle2 aria-hidden="true" className="size-10 text-success" />
        </motion.span>
        <p className="mt-6 font-display text-2xl tracking-[0.01em] text-ink">Message sent.</p>
        <p className="mt-2 max-w-sm text-muted">Thanks for reaching out. Your message was delivered, and I’ll reply to the email address you provided.</p>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-semibold text-ink transition-colors hover:border-accent/70"
        >
          Send Another Message
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate aria-describedby="contact-form-note" className="relative">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name?.message}>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            placeholder="Your name…"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={cn(fieldClasses(Boolean(errors.name)), "h-12")}
            {...register("name")}
          />
        </Field>
        <Field id="contact-email" label="Email" error={errors.email?.message}>
          <input
            id="contact-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="name@example.com…"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={cn(fieldClasses(Boolean(errors.email)), "h-12")}
            {...register("email")}
          />
        </Field>
        <Field id="contact-subject" label="Subject" error={errors.subject?.message} className="sm:col-span-2">
          <input
            id="contact-subject"
            type="text"
            autoComplete="off"
            placeholder="A project, a role, a question…"
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? "contact-subject-error" : undefined}
            className={cn(fieldClasses(Boolean(errors.subject)), "h-12")}
            {...register("subject")}
          />
        </Field>
        <Field
          id="contact-message"
          label="Message"
          error={errors.message?.message}
          className="sm:col-span-2"
          hint={
            <span className={cn("tabular", messageLength > CONTACT_LIMITS.message.max ? "text-danger" : "text-muted")}>
              {messageLength.toLocaleString("en-IN")} / {CONTACT_LIMITS.message.max.toLocaleString("en-IN")}
            </span>
          }
        >
          <textarea
            id="contact-message"
            rows={6}
            autoComplete="off"
            placeholder="Tell me what you’re building…"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            className={cn(fieldClasses(Boolean(errors.message)), "min-h-40 resize-y py-3 leading-relaxed")}
            {...register("message")}
          />
        </Field>
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto size-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="mt-7 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p id="contact-form-note" className="text-sm text-muted">
          All fields are required. Your details are used only to reply.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="group/send relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-accent px-7 text-[0.9375rem] font-semibold text-bg transition-[background-color,box-shadow,transform] duration-300 hover:bg-[#ffffff] hover:shadow-[0_0_0_1px_rgba(228,228,231,0.33),0_12px_40px_-8px_rgba(255,255,255,0.36)] active:scale-[0.98] disabled:cursor-progress disabled:opacity-80"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isSubmitting ? (
              <motion.span key="sending" className="flex items-center gap-2.5" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
                Sending…
              </motion.span>
            ) : (
              <motion.span key="send" className="flex items-center gap-2.5" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                Send Message
                <Send aria-hidden="true" className="size-4 transition-transform duration-300 group-hover/send:-translate-y-0.5 group-hover/send:translate-x-0.5" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="mt-6 outline-none">
        <AnimatePresence>
          {status.kind === "not-configured" ? (
            <motion.div
              key="nc"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3 rounded-[var(--radius-md)] border border-warning/40 bg-warning/[0.07] p-4 text-sm"
            >
              <MailWarning aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
              <div>
                <p className="font-semibold text-ink">Message not sent</p>
                <p className="mt-1 text-muted">{status.message} Please email directly instead.</p>
                <a href={`mailto:${email}`} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-ink underline-offset-4 hover:underline">
                  {email}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              </div>
            </motion.div>
          ) : null}
          {status.kind === "error" ? (
            <motion.div
              key="err"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3 rounded-[var(--radius-md)] border border-danger/40 bg-danger/[0.07] p-4 text-sm"
            >
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-danger" />
              <div>
                <p className="font-semibold text-ink">Message not sent</p>
                <p className="mt-1 text-muted">{status.message}</p>
                <a href={`mailto:${email}`} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-ink underline-offset-4 hover:underline">
                  Email {email} instead
                </a>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-label text-muted">
          {label}
        </label>
        {hint ? <span className="font-mono text-[0.7rem]">{hint}</span> : null}
      </div>
      {children}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-1.5 text-sm text-danger"
          >
            <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0" />
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
