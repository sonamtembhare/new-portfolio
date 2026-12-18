"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Send,
} from "lucide-react";
import config from "../../../config/config";
import styles from "../portfolio.module.css";

const API_URL = config.BACKEND_URL;

/* Contact Info */

function GithubIcon({ size = 17 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.21-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.8 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.07.78 2.16v3.2c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon({ size = 17 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

type ContactDetails = {
  email: string;
  phone: string;
  linkedin: string;
  github: string;
};

const FALLBACK_CONTACT: ContactDetails = {
  email: "sonamtembhare01@gmail.com",
  phone: "7020949038",
  linkedin: "https://www.linkedin.com/in/sonam-tembhare-69b28b422/",
  github: "https://github.com/sonamtembhare",
};

function ContactInfo() {
  const [contact, setContact] = useState<ContactDetails>(FALLBACK_CONTACT);

  useEffect(() => {
    if (!API_URL) return;

    let cancelled = false;

    const fetchContactInfo = async () => {
      try {
        const response = await fetch(`${API_URL}/api/contact`, {
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();
        const data = result?.data;

        if (!cancelled && result?.success && data) {
          setContact({
            email: data.email || FALLBACK_CONTACT.email,
            phone: data.phone || FALLBACK_CONTACT.phone,
            linkedin: data.linkedin || FALLBACK_CONTACT.linkedin,
            github: data.github || FALLBACK_CONTACT.github,
          });
        }
      } catch (error) {
        console.error("Unable to fetch contact info:", error);
      }
    };

    fetchContactInfo();

    return () => {
      cancelled = true;
    };
  }, []);

  const phoneHref = `tel:${contact.phone.replace(/[^\d+]/g, "")}`;

  return (
    <aside className={styles.infoCard}>
      <h2>Get In Touch</h2>
      <p className={styles.cardIntro}>
        Have a project, opportunity, or just want to say hello? Reach out
        through any of the channels below.
      </p>

      <ul className={styles.infoList}>
        <li className={styles.infoItem}>
          <span className={styles.iconBox} aria-hidden="true">
            <Mail size={19} />
          </span>
          <div className={styles.infoText}>
            <span className={styles.infoLabel}>Email</span>
            <a href={`mailto:${contact.email}`} className={styles.infoValue}>
              {contact.email}
            </a>
          </div>
        </li>

        <li className={styles.infoItem}>
          <span className={styles.iconBox} aria-hidden="true">
            <Phone size={19} />
          </span>
          <div className={styles.infoText}>
            <span className={styles.infoLabel}>Phone</span>
            <a href={phoneHref} className={styles.infoValue}>
              {contact.phone}
            </a>
          </div>
        </li>

        <li className={styles.infoItem}>
          <span className={styles.iconBox} aria-hidden="true">
            <AtSign size={19} />
          </span>
          <div className={styles.infoText}>
            <span className={styles.infoLabel}>Follow Me</span>
            <div className={styles.socialLinks}>
              <a
                href={contact.github}
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
              >
                <GithubIcon />
                GitHub
              </a>
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
              >
                <LinkedinIcon />
                LinkedIn
              </a>
            </div>
          </div>
        </li>
      </ul>
    </aside>
  );
}

/* Contact Form */

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FormField = keyof FormValues;
type FormErrors = Partial<Record<FormField, string>>;

type SubmitStatus =
  | { type: "idle" }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

type ApiError = {
  field: string;
  message: string;
};

const EMPTY_FORM: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELDS: FormField[] = ["name", "email", "subject", "message"];

function isFormField(value: string): value is FormField {
  return (FIELDS as string[]).includes(value);
}

function validateField(field: FormField, value: string): string {
  const trimmed = value.trim();

  switch (field) {
    case "name":
      if (!trimmed) return "Please enter your name.";
      if (trimmed.length < 2) return "Name must be at least 2 characters.";
      return "";
    case "email":
      if (!trimmed) return "Please enter your email address.";
      if (!EMAIL_PATTERN.test(trimmed)) {
        return "Please enter a valid email address.";
      }
      return "";
    case "subject":
      if (!trimmed) return "Please enter a subject.";
      if (trimmed.length < 3) return "Subject must be at least 3 characters.";
      return "";
    case "message":
      if (!trimmed) return "Please enter a message.";
      if (trimmed.length < 10) {
        return "Message must be at least 10 characters.";
      }
      return "";
  }
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  for (const field of FIELDS) {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  }

  return errors;
}

function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>({ type: "idle" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field: FormField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    if (status.type !== "idle") {
      setStatus({ type: "idle" });
    }
  };

  const handleBlur = (field: FormField) => {
    const error = validateField(field, values[field]);
    setErrors((prev) => ({ ...prev, [field]: error || undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    setStatus({ type: "idle" });

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!API_URL) {
      setStatus({
        type: "error",
        message:
          "The contact service is not configured. Please try again later.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
        }),
      });

      let result: {
        success?: boolean;
        message?: string;
        errors?: ApiError[];
      } | null = null;

      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (!response.ok || result?.success === false) {
        if (Array.isArray(result?.errors)) {
          const fieldErrors: FormErrors = {};
          for (const issue of result.errors) {
            if (isFormField(issue.field) && !fieldErrors[issue.field]) {
              fieldErrors[issue.field] = issue.message;
            }
          }
          if (Object.keys(fieldErrors).length > 0) {
            setErrors(fieldErrors);
          }
        }

        throw new Error(
          result?.message || "Unable to send your message. Please try again."
        );
      }

      setValues(EMPTY_FORM);
      setErrors({});
      setStatus({
        type: "success",
        message:
          "Thank you! Your message has been sent successfully. I'll get back to you soon.",
      });
    } catch (error) {
      const message =
        error instanceof Error &&
        error.message &&
        error.message !== "Failed to fetch"
          ? error.message
          : "Unable to reach the server. Please check your connection and try again.";

      setStatus({ type: "error", message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.formCard}>
      <h2>Send Me a Message</h2>
      <p className={styles.cardIntro}>
        Fill out the form below and I&apos;ll get back to you as soon as
        possible.
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.formRow}>
          <div className={styles.field}>
            <label htmlFor="contact-name" className={styles.label}>
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={values.name}
              onChange={(event) => handleChange("name", event.target.value)}
              onBlur={() => handleBlur("name")}
              className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              disabled={submitting}
            />
            {errors.name && (
              <p id="contact-name-error" className={styles.fieldError}>
                {errors.name}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="contact-email" className={styles.label}>
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={(event) => handleChange("email", event.target.value)}
              onBlur={() => handleBlur("email")}
              className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "contact-email-error" : undefined
              }
              disabled={submitting}
            />
            {errors.email && (
              <p id="contact-email-error" className={styles.fieldError}>
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="contact-subject" className={styles.label}>
            Subject
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            placeholder="What would you like to talk about?"
            value={values.subject}
            onChange={(event) => handleChange("subject", event.target.value)}
            onBlur={() => handleBlur("subject")}
            className={`${styles.input} ${errors.subject ? styles.inputError : ""}`}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={
              errors.subject ? "contact-subject-error" : undefined
            }
            disabled={submitting}
          />
          {errors.subject && (
            <p id="contact-subject-error" className={styles.fieldError}>
              {errors.subject}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="contact-message" className={styles.label}>
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            placeholder="Tell me a little about your project or opportunity..."
            value={values.message}
            onChange={(event) => handleChange("message", event.target.value)}
            onBlur={() => handleBlur("message")}
            className={`${styles.textarea} ${errors.message ? styles.inputError : ""}`}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message ? "contact-message-error" : undefined
            }
            disabled={submitting}
          />
          {errors.message && (
            <p id="contact-message-error" className={styles.fieldError}>
              {errors.message}
            </p>
          )}
        </div>

        {status.type === "success" && (
          <p className={styles.successMessage} role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            {status.message}
          </p>
        )}

        {status.type === "error" && (
          <p className={styles.errorMessage} role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            {status.message}
          </p>
        )}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={submitting}
          aria-busy={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={18} className={styles.spinner} aria-hidden="true" />
              Sending...
            </>
          ) : (
            <>
              <Send size={18} aria-hidden="true" />
              Send Message
            </>
          )}
        </button>
      </form>
    </div>
  );
}

/* Page */

export default function ContactPage() {
  return (
    <section className={styles.contactPage}>
      <header className={styles.header}>
        <h1>Contact Me</h1>
        <p>Let&apos;s get in touch</p>
        <span className={styles.underline} aria-hidden="true" />
      </header>

      <div className={styles.grid}>
        <ContactInfo />
        <ContactForm />
      </div>
    </section>
  );
}
