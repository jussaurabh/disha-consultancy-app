import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { passwordResetApi } from "@/api/auth";
import { useAuth } from "@/providers/use-auth";
import { PasswordStrengthIndicator } from "@/components/auth/password-strength-indicator";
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

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

type TokenState =
  | { status: "loading" }
  | { status: "invalid"; title: string; message: string }
  | { status: "ready" };

/**
 * Set New Password / Invite Verify — Paper "dc" board "00b / Invite · Verify" (C3S-1).
 * Split screen: surface form panel · copper-soft illustration panel.
 */
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const token = searchParams.get("token") ?? "";

  const [tokenState, setTokenState] = useState<TokenState>({ status: "loading" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenState({
        status: "invalid",
        title: "Reset link invalid",
        message: "Invalid or missing reset link.",
      });
      return;
    }
    passwordResetApi
      .validateResetToken(token)
      .then(() => setTokenState({ status: "ready" }))
      .catch(() =>
        setTokenState({
          status: "invalid",
          title: "Reset link expired",
          message: "This reset link is invalid or has expired. Please request a new one.",
        })
      );
  }, [token]);

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const mutation = useMutation({
    mutationFn: ({ password }: ResetPasswordValues) =>
      passwordResetApi.resetPassword(token, password),
    onSuccess: (res) => {
      if (res.data.access_token) {
        setSession(res.data.access_token, res.data.user);
        navigate("/dashboard", { replace: true });
        return;
      }
      navigate("/login", { replace: true });
    },
  });

  const passwordValue = form.watch("password");

  if (tokenState.status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (tokenState.status === "invalid") {
    return (
      <div className="flex min-h-dvh bg-surface font-body text-ink">
        {/* Left — error panel */}
        <div className="relative flex w-full flex-col items-center justify-center px-6 py-24 sm:px-10 lg:w-1/2 lg:px-12">
          <div className="absolute left-6 top-6 flex items-center gap-2.5 lg:left-12 lg:top-10">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent">
              <Check aria-hidden className="size-3.5 text-primary-foreground" strokeWidth={2} />
            </div>
            <span className="font-display text-lg font-bold leading-tight">Disha</span>
            <span className="h-5 px-2 text-[10px] font-bold leading-snug tracking-[0.08em] uppercase text-copper">
              Consultancy
            </span>
          </div>

          <div className="flex w-full max-w-[400px] flex-col items-center gap-6 text-center">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <Check className="size-6 text-destructive" strokeWidth={1.5} />
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-[28px] font-extrabold leading-tight">
                {tokenState.title}
              </h1>
              <p className="text-sm leading-5 text-muted-foreground">
                {tokenState.message}
              </p>
            </div>
            <p className="text-sm leading-5 text-muted-foreground">
              Contact your administrator for a new invite.
            </p>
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
            aria-label="Security shield with key"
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
              <path d="M100 35 L75 55 L75 95 L100 115 L125 95 L125 55 Z" fill="var(--color-accent-soft)" stroke="var(--color-accent)" strokeWidth="2" />
              <path d="M85 75 H115" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
              <path d="M100 60 V90" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
              <circle cx="100" cy="75" r="18" fill="none" stroke="var(--color-copper)" strokeWidth="1.5" strokeDasharray="4 4" />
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
            <Check aria-hidden className="size-3.5 text-primary-foreground" strokeWidth={2} />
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
                Invitation
              </p>
              <h1 className="font-display text-[44px] font-extrabold leading-none tracking-[-0.01em]">
                Set your password.
              </h1>
              <p className="text-sm leading-5 text-muted-foreground">
                You&apos;ve been invited to join Disha Consultancy. Create a secure password to activate your
                account.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="gap-1.5">
                    <FormLabel className="text-[13px] font-semibold leading-4">
                      New password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="pr-14"
                          autoFocus
                          disabled={mutation.isPending}
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 text-[13px] font-semibold leading-snug text-accent hover:text-accent-hover"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                    <PasswordStrengthIndicator password={passwordValue} />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem className="gap-1.5">
                    <FormLabel className="text-[13px] font-semibold leading-4">
                      Confirm password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="pr-14"
                          disabled={mutation.isPending}
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                          className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 text-[13px] font-semibold leading-snug text-accent hover:text-accent-hover"
                        >
                          {showConfirmPassword ? "Hide" : "Show"}
                        </button>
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
                    {(mutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                      "Something went wrong. Please try again."}
                  </p>
                )}
                <Button
                  type="submit"
                  loading={mutation.isPending}
                  className="h-10.5 w-full gap-2.5"
                >
                  Verify & continue
                  <ArrowRight aria-hidden className="size-3.5" />
                </Button>
              </div>
            </div>
          </form>
        </Form>

        <div className="absolute bottom-6 left-6 flex items-center gap-1.5 lg:bottom-10 lg:left-12">
          <span className="text-[13px] leading-snug text-muted-foreground">
            Not you?
          </span>
          <Link
            to="/forgot-password"
            className="text-[13px] font-semibold leading-snug text-accent underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Contact your consultant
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
          aria-label="Security shield with key"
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
            <path d="M100 35 L75 55 L75 95 L100 115 L125 95 L125 55 Z" fill="var(--color-accent-soft)" stroke="var(--color-accent)" strokeWidth="2" />
            <path d="M85 75 H115" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
            <path d="M100 60 V90" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="100" cy="75" r="18" fill="none" stroke="var(--color-copper)" strokeWidth="1.5" strokeDasharray="4 4" />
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