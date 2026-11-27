import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Mail, Loader2 } from "lucide-react";
import { passwordResetApi } from "@/api/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const forgotPasswordSchema = z.object({
  email: z.email("Please enter a valid email"),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

/**
 * Forgot Password — Paper "dc" board "00a / Forgot password" (C3R-1).
 * Split screen: surface form panel · copper-soft illustration panel.
 */
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const mutation = useMutation({
    mutationFn: ({ email }: ForgotPasswordValues) =>
      passwordResetApi.forgotPassword(email),
    onSuccess: () => setSubmitted(true),
  });

  if (submitted) {
    return (
      <div className="flex min-h-dvh bg-surface font-body text-ink">
        {/* Left — success panel */}
        <div className="relative flex w-full flex-col items-center justify-center px-6 py-24 sm:px-10 lg:w-1/2 lg:px-12">
          <div className="absolute left-6 top-6 flex items-center gap-2.5 lg:left-12 lg:top-10">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent">
              <Mail aria-hidden className="size-3.5 text-primary-foreground" strokeWidth={2} />
            </div>
            <span className="font-display text-lg font-bold leading-tight">Disha</span>
            <span className="h-5 px-2 text-[10px] font-bold leading-snug tracking-[0.08em] uppercase text-copper">
              Consultancy
            </span>
          </div>

          <div className="flex w-full max-w-[400px] flex-col gap-9">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent-soft">
                <Mail className="size-6 text-accent" strokeWidth={1.5} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h1 className="font-display text-[28px] font-extrabold leading-tight">
                  Check your email
                </h1>
                <p className="text-sm leading-5 text-muted-foreground">
                  If that email exists in our system, a password reset link has been sent.
                </p>
              </div>
            </div>

            <p className="text-sm leading-5 text-muted-foreground text-center">
              Didn&apos;t receive it? Check your spam folder or
              <Link
                to="/forgot-password"
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                &nbsp;try again
              </Link>
              .
            </p>

            <div className="flex flex-col gap-3.5">
              <Button
                asChild
                className="h-10.5 w-full gap-2.5"
              >
                <Link to="/login">
                  Back to sign in
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="absolute bottom-6 left-6 flex items-center gap-1.5 lg:bottom-10 lg:left-12">
            <span className="text-[13px] leading-snug text-muted-foreground">
              Need help?
            </span>
            <Link
              to="/forgot-password"
              className="text-[13px] font-semibold leading-snug text-accent underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Contact support
            </Link>
          </div>
        </div>

        {/* Right — illustration panel */}
        <div className="relative hidden w-1/2 items-center justify-center bg-copper-soft lg:flex">
          <svg
            viewBox="0 0 200 150"
            width={420}
            height={315}
            role="img"
            aria-label="Envelope with reset link"
            className="-mt-10 h-auto w-full max-w-[420px] shrink-0"
          >
            <circle cx="100" cy="72" r="56" fill="var(--color-accent-soft)" />
            <circle
              cx="164"
              cy="30"
              r="16"
              fill="none"
              stroke="var(--color-copper)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="0.5 6"
              opacity={0.7}
            />
            <ellipse cx="100" cy="137" rx="56" ry="6" fill="var(--color-accent-soft)" />
            <g>
              <path d="M44 132 V114" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
              <path d="M44 120 Q36 117 35 108 Q43 111 44 120 Z" fill="var(--color-accent)" />
              <path d="M44 114 Q50 107 53 101 Q45 105 44 114 Z" fill="var(--color-accent)" opacity={0.85} />
            </g>
            <g>
              <rect x="60" y="45" width="80" height="50" rx="8" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="1.5" />
              <path d="M60 45 L100 75 L140 45" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M100 75 V105" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
              <path d="M85 105 L100 112 L115 105" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="100" cy="85" r="6" fill="var(--color-accent-soft)" stroke="var(--color-accent)" strokeWidth="1.5" />
              <path d="M97 85 H103" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M100 82 V88" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
            </g>
            <circle cx="44" cy="98" r="2.5" fill="var(--color-accent)" opacity={0.8} />
            <circle cx="168" cy="88" r="3" fill="var(--color-copper)" opacity={0.8} />
          </svg>
          <div className="absolute inset-x-0 bottom-18 flex flex-col items-center gap-1.5 px-6 text-center">
            <p className="font-display text-lg font-bold leading-snug">
              One workspace for every client organization.
            </p>
            <p className="text-xs leading-snug tracking-[0.04em] text-muted-foreground">
              Payroll · PF · ESI for Indian consultancies
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh bg-surface font-body text-ink">
      {/* Left — account form */}
      <div className="relative flex w-full flex-col items-center justify-center px-6 py-24 sm:px-10 lg:w-1/2 lg:px-12">
        <div className="absolute left-6 top-6 flex items-center gap-2.5 lg:left-12 lg:top-10">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent">
            <Mail aria-hidden className="size-3.5 text-primary-foreground" strokeWidth={2} />
          </div>
          <span className="font-display text-lg font-bold leading-tight">Disha</span>
          <span className="h-5 px-2 text-[10px] font-bold leading-snug tracking-[0.08em] uppercase text-copper">
            Consultancy
          </span>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
            className="flex w-full max-w-[400px] flex-col gap-9"
          >
            <div className="flex flex-col gap-3">
              <p className="text-[11px] font-bold uppercase leading-tight tracking-[0.12em] text-copper">
                Reset password
              </p>
              <h1 className="font-display text-[44px] font-extrabold leading-none tracking-[-0.01em]">
                Forgot password?
              </h1>
              <p className="text-sm leading-5 text-muted-foreground">
                Enter your work email and we&apos;ll send you a reset link.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="gap-1.5">
                    <FormLabel className="text-[13px] font-semibold leading-4">
                      Work email
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="email"
                          placeholder="arjun@dishaconsultancy.in"
                          autoFocus
                          disabled={mutation.isPending}
                          className="pl-10"
                          {...field}
                        />
                        <Mail
                          aria-hidden
                          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                          strokeWidth={2}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col gap-3.5">
                {mutation.isError && (
                  <p
                    role="alert"
                    aria-live="polite"
                    className="text-[13px] leading-snug text-destructive"
                  >
                    Something went wrong. Please try again.
                  </p>
                )}
                <Button
                  type="submit"
                  loading={mutation.isPending}
                  className="h-10.5 w-full gap-2.5"
                >
                  Send reset link
                  <ArrowRight aria-hidden className="size-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              <Link
                to="/login"
                className="text-[13px] font-semibold leading-snug text-accent underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface flex items-center gap-1.5"
              >
                <ArrowRight className="size-3.5 rotate-180" aria-hidden />
                Back to sign in
              </Link>
            </div>
          </form>
        </Form>

        <div className="absolute bottom-6 left-6 flex items-center gap-1.5 lg:bottom-10 lg:left-12">
          <span className="text-[13px] leading-snug text-muted-foreground">
            Need help?
          </span>
          <Link
            to="/forgot-password"
            className="text-[13px] font-semibold leading-snug text-accent underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Contact support
          </Link>
        </div>
      </div>

      {/* Right — illustration panel */}
      <div className="relative hidden w-1/2 items-center justify-center bg-copper-soft lg:flex">
        <svg
          viewBox="0 0 200 150"
          width={420}
          height={315}
          role="img"
          aria-label="Envelope with reset link"
          className="-mt-10 h-auto w-full max-w-[420px] shrink-0"
        >
          <circle cx="100" cy="72" r="56" fill="var(--color-accent-soft)" />
          <circle
            cx="164"
            cy="30"
            r="16"
            fill="none"
            stroke="var(--color-copper)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="0.5 6"
            opacity={0.7}
          />
          <ellipse cx="100" cy="137" rx="56" ry="6" fill="var(--color-accent-soft)" />
          <g>
            <path d="M44 132 V114" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
            <path d="M44 120 Q36 117 35 108 Q43 111 44 120 Z" fill="var(--color-accent)" />
            <path d="M44 114 Q50 107 53 101 Q45 105 44 114 Z" fill="var(--color-accent)" opacity={0.85} />
          </g>
          <g>
            <rect x="60" y="45" width="80" height="50" rx="8" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="1.5" />
            <path d="M60 45 L100 75 L140 45" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M100 75 V105" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
            <path d="M85 105 L100 112 L115 105" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="100" cy="85" r="6" fill="var(--color-accent-soft)" stroke="var(--color-accent)" strokeWidth="1.5" />
            <path d="M97 85 H103" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M100 82 V88" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <circle cx="44" cy="98" r="2.5" fill="var(--color-accent)" opacity={0.8} />
          <circle cx="168" cy="88" r="3" fill="var(--color-copper)" opacity={0.8} />
        </svg>
        <div className="absolute inset-x-0 bottom-18 flex flex-col items-center gap-1.5 px-6 text-center">
          <p className="font-display text-lg font-bold leading-snug">
            One workspace for every client organization.
          </p>
          <p className="text-xs leading-snug tracking-[0.04em] text-muted-foreground">
            Payroll · PF · ESI for Indian consultancies
          </p>
        </div>
      </div>
    </div>
  );
}