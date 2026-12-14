"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  ChevronDown,
  Loader2,
  Mail,
  Send,
  Shield,
  User,
  UserPlus,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CreateInvitationDto } from "@repo/types";

interface Department {
  id: string;
  name: string;
}

interface SendInvitationModalProps {
  open: boolean;
  departments: Department[];
  onClose: () => void;
  onSubmit: (data: CreateInvitationDto) => Promise<void>;
}

type Role = CreateInvitationDto["role"];

interface FieldErrors {
  name?: string;
  email?: string;
}

const INITIAL_FORM: CreateInvitationDto = {
  nameOfInvitedUser: "",
  email: "",
  role: "MEMBER",
  departmentId: "",
};

// Adjust these descriptions to match what each role can actually do in your app.
const ROLES: {
  value: Role;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "MEMBER",
    label: "Member",
    description: "Standard access to the organization.",
    icon: User,
  },
  {
    value: "ADMIN",
    label: "Admin",
    description: "Can manage members and organization settings.",
    icon: Shield,
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Shared field styles, built only from your CompanyOS tokens so light/dark
// ([data-theme="dark"]) switch automatically.
const field =
  "h-11 w-full rounded-[var(--radius)] border bg-[var(--background)] text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted-foreground)] focus:ring-[3px] read-only:opacity-70";
const fieldOk =
  "border-[var(--input)] hover:border-[var(--muted-foreground)]/60 focus:border-[var(--primary)] focus:ring-[var(--ring)]/20";
const fieldBad =
  "border-[var(--destructive)] focus:border-[var(--destructive)] focus:ring-[var(--destructive)]/20";

const labelClass = "mb-1.5 block text-sm font-medium text-[var(--foreground)]";
const hintClass = "mt-1.5 text-xs text-[var(--muted-foreground)]";
const errorClass =
  "mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--destructive)]";

export function SendInvitationModal({
  open,
  departments,
  onClose,
  onSubmit,
}: SendInvitationModalProps) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<CreateInvitationDto>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  // Open lifecycle: reset, lock page scroll, move focus in, restore focus on close.
  useEffect(() => {
    if (!open) {
      setVisible(false);
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    setForm(INITIAL_FORM);
    setFieldErrors({});
    setError("");

    const raf = requestAnimationFrame(() => {
      setVisible(true);
      nameRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  // Once the user has typed something, a stray click on the backdrop must not
  // throw it away. Escape and Cancel still close it.
  const isDirty =
    form.nameOfInvitedUser !== "" ||
    form.email !== "" ||
    form.departmentId !== "" ||
    form.role !== INITIAL_FORM.role;

  const handleClose = () => {
    if (!loading) onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      handleClose();
      return;
    }

    if (e.key !== "Tab") return;

    const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!nodes || nodes.length === 0) return;

    const first = nodes[0];
    const last = nodes[nodes.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const validateName = (value: string) =>
    value.trim()
      ? undefined
      : "Enter the full name of the person you are inviting.";

  const validateEmail = (value: string) => {
    const email = value.trim();
    if (!email) return "Enter an email address.";
    if (!EMAIL_RE.test(email))
      return "Enter a valid email, like name@company.com.";
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setError("");

    const errors: FieldErrors = {
      name: validateName(form.nameOfInvitedUser),
      email: validateEmail(form.email),
    };

    if (errors.name || errors.email) {
      setFieldErrors(errors);
      (errors.name ? nameRef : emailRef).current?.focus();
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const { departmentId, ...rest } = form;

      // An empty departmentId would fail an optional UUID check on the API,
      // so it is only sent when a department is actually selected.
      const invitation = {
        ...rest,
        nameOfInvitedUser: form.nameOfInvitedUser.trim(),
        email: form.email.trim().toLowerCase(),
        ...(departmentId ? { departmentId } : {}),
      } as CreateInvitationDto;

      await onSubmit(invitation);

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send invitation. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm transition-opacity duration-200 sm:items-center sm:p-4 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isDirty) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onKeyDown={handleKeyDown}
        className={`flex max-h-[calc(100dvh-0.5rem)] w-full flex-col overflow-hidden rounded-t-[calc(var(--radius)*2.4)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-lg)] transition duration-200 ease-out sm:max-h-[calc(100dvh-2rem)] sm:max-w-[30rem] sm:rounded-[calc(var(--radius)*2)] ${
          visible
            ? "translate-y-0 opacity-100 sm:scale-100"
            : "translate-y-6 opacity-0 sm:translate-y-0 sm:scale-95"
        }`}
      >
        {/* Bottom-sheet grabber (mobile only, decorative) */}
        <div
          className="flex justify-center pt-2.5 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-[var(--border)]" />
        </div>

        {/* Header */}
        <div className="flex shrink-0 items-start gap-4 px-6 pb-4 pt-5 sm:pt-6">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] bg-[var(--accent)] text-[var(--accent-foreground)]">
            <UserPlus className="size-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <h2
              id={titleId}
              className="text-lg font-semibold leading-tight tracking-tight text-[var(--foreground)]"
            >
              Invite a member
            </h2>
            <p
              id={descId}
              className="mt-1 text-sm text-[var(--muted-foreground)]"
            >
              They will receive an email with a link to join your organization.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close invitation dialog"
            className="-mr-2 -mt-1 flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={loading}
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* Body */}
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto border-t border-[var(--border)] px-6 py-5">
            {/* Full name */}
            <div>
              <label htmlFor={`${uid}-name`} className={labelClass}>
                Full name
              </label>

              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]"
                  aria-hidden="true"
                />
                <input
                  ref={nameRef}
                  id={`${uid}-name`}
                  type="text"
                  required
                  maxLength={100}
                  // "off": this is someone else's name, so the browser must not
                  // autofill the current user's own details here.
                  autoComplete="off"
                  autoCapitalize="words"
                  placeholder="Jane Doe"
                  readOnly={loading}
                  value={form.nameOfInvitedUser}
                  aria-invalid={!!fieldErrors.name}
                  aria-describedby={
                    fieldErrors.name ? `${uid}-name-error` : undefined
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    setForm((prev) => ({ ...prev, nameOfInvitedUser: value }));
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        name: validateName(value),
                      }));
                    }
                  }}
                  className={`${field} pl-10 pr-3 ${fieldErrors.name ? fieldBad : fieldOk}`}
                />
              </div>

              {fieldErrors.name && (
                <p id={`${uid}-name-error`} className={errorClass}>
                  <AlertCircle
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  {fieldErrors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor={`${uid}-email`} className={labelClass}>
                Email address
              </label>

              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]"
                  aria-hidden="true"
                />
                <input
                  ref={emailRef}
                  id={`${uid}-email`}
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  inputMode="email"
                  placeholder="colleague@company.com"
                  readOnly={loading}
                  value={form.email}
                  aria-invalid={!!fieldErrors.email}
                  aria-describedby={
                    fieldErrors.email
                      ? `${uid}-email-error`
                      : `${uid}-email-hint`
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    setForm((prev) => ({ ...prev, email: value }));
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        email: validateEmail(value),
                      }));
                    }
                  }}
                  onBlur={() => {
                    if (form.email.trim()) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        email: validateEmail(form.email),
                      }));
                    }
                  }}
                  className={`${field} pl-10 pr-3 ${fieldErrors.email ? fieldBad : fieldOk}`}
                />
              </div>

              {fieldErrors.email ? (
                <p id={`${uid}-email-error`} className={errorClass}>
                  <AlertCircle
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  {fieldErrors.email}
                </p>
              ) : (
                <p id={`${uid}-email-hint`} className={hintClass}>
                  The invitation will be sent to this address.
                </p>
              )}
            </div>

            {/* Role */}
            <fieldset disabled={loading} className="min-w-0">
              <legend className={labelClass}>Organization role</legend>

              <div className="grid gap-3 sm:grid-cols-2">
                {ROLES.map(({ value, label, description, icon: Icon }) => (
                  <label
                    key={value}
                    className="relative block cursor-pointer has-[:disabled]:cursor-not-allowed"
                  >
                    <input
                      type="radio"
                      name={`${uid}-role`}
                      value={value}
                      checked={form.role === value}
                      onChange={() =>
                        setForm((prev) => ({ ...prev, role: value }))
                      }
                      className="peer sr-only"
                    />

                    <div className="flex h-full flex-col gap-1.5 rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] p-3.5 pr-10 transition hover:border-[var(--muted-foreground)]/60 peer-checked:border-[var(--primary)] peer-checked:bg-[var(--accent)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)] peer-disabled:opacity-60">
                      <div className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                        <Icon
                          className="size-4 text-[var(--muted-foreground)]"
                          aria-hidden="true"
                        />
                        {label}
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                        {description}
                      </p>
                    </div>

                    {/* Radio indicator */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-3.5 size-4 rounded-full border border-[var(--input)] bg-[var(--background)] transition-all peer-checked:border-[5px] peer-checked:border-[var(--primary)]"
                    />
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Department */}
            {departments.length > 0 && (
              <div>
                <label
                  htmlFor={`${uid}-department`}
                  className={`${labelClass} flex items-center gap-2`}
                >
                  <Building2
                    className="size-4 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                  Department
                  <span className="font-normal text-[var(--muted-foreground)]">
                    (optional)
                  </span>
                </label>

                <div className="relative">
                  <select
                    id={`${uid}-department`}
                    disabled={loading}
                    value={form.departmentId}
                    aria-describedby={`${uid}-department-hint`}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        departmentId: e.target.value,
                      }))
                    }
                    className={`${field} ${fieldOk} appearance-none pl-3 pr-10`}
                  >
                    <option value="">No department assigned</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                </div>

                <p id={`${uid}-department-hint`} className={hintClass}>
                  You can assign a department later.
                </p>
              </div>
            )}

            {/* Server error */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[var(--radius)] border border-[var(--destructive)]/30 bg-[var(--destructive-background)] px-4 py-3 text-sm text-[var(--destructive)]"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-[var(--border)] bg-[var(--muted)]/50 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="h-11 w-full rounded-full border border-[var(--input)] bg-[var(--card)] px-6 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)] sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--primary-hover)] disabled:opacity-70 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  Send invitation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
