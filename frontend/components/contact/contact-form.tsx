"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { PRODUCTS } from "@/data/products";
import { ENQUIRY_TYPES } from "@/data/site";
import { ApiError, sendEnquiry } from "@/lib/api";
import { LIMITS, validateEnquiry } from "@/lib/validate-enquiry";
import type { ContactField, FieldErrors } from "@/types/api";

type Status = "idle" | "sending" | "sent" | "failed";

const FIELD_ORDER: readonly ContactField[] = ["name", "email", "enquiryType", "message"];

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: (props: { id: string; className: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
}

function Field({ id, label, error, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {children({
        id,
        className: "field",
        ...(error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {}),
      })}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-wine">
          {error}
        </p>
      )}
    </div>
  );
}

/** The piece named in the address, for visitors arriving from a product page. */
const readPiece = () => {
  const piece = new URLSearchParams(window.location.search).get("piece");
  return PRODUCTS.some((product) => product.id === piece) ? (piece ?? "") : "";
};
const neverChanges = () => () => {};

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  // Refs change immediately, unlike state, so a second click in the same frame is still caught.
  const sending = useRef(false);
  const attempt = useRef<{ id: string; content: string } | null>(null);
  const shownAt = useRef(0);

  const piece = useSyncExternalStore(neverChanges, readPiece, () => "");
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");

  useEffect(() => {
    shownAt.current = performance.now();
  }, []);
  useEffect(() => {
    if (status === "sent") confirmation.current?.focus();
  }, [status]);

  const showErrors = (found: FieldErrors) => {
    setErrors(found);
    const first = FIELD_ORDER.find((field) => found[field]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const onSubmit: ComponentProps<"form">["onSubmit"] = async (event) => {
    event.preventDefault();
    if (sending.current) return;

    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "");
    const values = {
      name: value("name"),
      email: value("email"),
      enquiryType: value("enquiryType"),
      message: value("message"),
    };

    const found = validateEnquiry(values);
    setProblem("");
    if (Object.keys(found).length > 0) {
      setStatus("idle");
      showErrors(found);
      return;
    }

    sending.current = true;
    // Retrying the same content reuses its id, so a lost response cannot cause a second email.
    // Edited content is a new enquiry and gets a new id.
    const details = { ...values, productId: value("productId") };
    const content = JSON.stringify(details);
    if (attempt.current?.content !== content) attempt.current = { id: crypto.randomUUID(), content };
    setErrors({});
    setStatus("sending");

    try {
      await sendEnquiry({
        ...details,
        requestId: attempt.current.id,
        website: value("website"),
        elapsedMs: Math.round(performance.now() - shownAt.current),
      });
      attempt.current = null;
      setStatus("sent");
    } catch (error) {
      setStatus("failed");
      setProblem(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
      if (error instanceof ApiError) showErrors(error.fields);
    } finally {
      sending.current = false;
    }
  };

  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    if (name in errors) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  if (status === "sent") {
    return (
      <div ref={confirmation} tabIndex={-1} role="status" className="border-t border-wine pt-8 outline-none">
        <h3 className="text-4xl">Your enquiry is on its way</h3>
        <p className="mt-4 max-w-md text-lg">
          Thank you. We have received your message and will reply to the email address you gave us.
        </p>
        <button
          type="button"
          onClick={() => {
            shownAt.current = performance.now();
            setStatus("idle");
          }}
          className="mt-6 min-h-11 font-semibold text-wine underline underline-offset-8"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={onSubmit}
      onInput={onInput}
      aria-busy={status === "sending"}
      className="grid gap-8 sm:grid-cols-2"
    >
      <Field id="contact-name" label="Full name" error={errors.name}>
        {(props) => <input {...props} name="name" autoComplete="name" maxLength={LIMITS.name} required />}
      </Field>
      <Field id="contact-email" label="Email address" error={errors.email}>
        {(props) => (
          <input {...props} type="email" name="email" autoComplete="email" maxLength={LIMITS.email} required />
        )}
      </Field>
      <Field key={`type-${piece}`} id="contact-type" label="Enquiry type" error={errors.enquiryType}>
        {(props) => (
          <select {...props} name="enquiryType" defaultValue={piece ? ENQUIRY_TYPES[0] : ""} required>
            <option value="" disabled>
              Choose one
            </option>
            {ENQUIRY_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        )}
      </Field>
      <Field key={`piece-${piece}`} id="contact-piece" label="Jewellery piece (optional)">
        {(props) => (
          <select {...props} name="productId" defaultValue={piece}>
            <option value="">No particular piece</option>
            {PRODUCTS.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field id="contact-message" label="Message" error={errors.message} className="sm:col-span-2">
        {(props) => (
          <textarea {...props} className="field resize-y" name="message" rows={5} maxLength={LIMITS.message} required />
        )}
      </Field>

      {/* Honeypot: off screen, skipped by keyboards, screen readers and autofill. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="sm:col-span-2">
        {status === "failed" && (
          <p role="alert" className="mb-5 border-l-2 border-wine pl-4 font-medium">
            {problem}
          </p>
        )}
        <button
          type="submit"
          // Stays focusable while sending, so keyboard and screen reader users keep their place.
          aria-disabled={status === "sending"}
          className="min-h-13 min-w-48 bg-wine px-10 font-semibold text-ivory transition-colors hover:bg-burgundy aria-disabled:cursor-progress aria-disabled:bg-burgundy"
        >
          {status === "sending" ? "Sending" : "Send enquiry"}
        </button>
        <span role="status" className="sr-only">
          {status === "sending" ? "Sending your enquiry" : ""}
        </span>
      </div>
    </form>
  );
}
