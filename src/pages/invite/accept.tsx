import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { inviteAuthApi } from "@/api/auth";
import { useAuth } from "@/providers/use-auth";
import { PasswordStrengthIndicator } from "@/components/auth/password-strength-indicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertCircle, ArrowRight, Check, Loader2 } from "lucide-react";

const passwordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordValues = z.infer<typeof passwordSchema>;

type VerifyState =
  | { status: "loading" }
  | { status: "invalid"; title: string; message: string }
  | { status: "ready"; email: string; role: { _id: string; name: string } };

export default function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const token = searchParams.get("token") ?? "";

  const [verifyState, setVerifyState] = useState<VerifyState>(() => {
    return token ? { status: "loading" } : { status: "invalid", title: "Invite link invalid", message: "Invalid or missing invite link." };
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");

  useEffect(() => {
    if (!token) return;

    inviteAuthApi
      .verifyInvite(token)
      .then((res) => {
        setVerifyState({
          status: "ready",
          email: res.data.email,
          role: res.data.role,
        });
      })
      .catch((err: { response?: { data?: { message?: string; code?: string } } }) => {
        const code = err.response?.data?.code ?? err.response?.data?.message;
        if (code === "cancelled" || (typeof code === "string" && code.toLowerCase().includes("cancelled"))) {
          setVerifyState({
            status: "invalid",
            title: "Invite cancelled",
            message: "This invite has been cancelled. Please contact your administrator.",
          });
        } else if (code === "accepted" || (typeof code === "string" && code.toLowerCase().includes("accepted"))) {
          setVerifyState({
            status: "invalid",
            title: "Invite already used",
            message: "This invite has already been used.",
          });
        } else if (code === "expired" || (typeof code === "string" && code.toLowerCase().includes("expired"))) {
          setVerifyState({
            status: "invalid",
            title: "Invite expired",
            message: "This invite link has expired. Please ask your administrator to resend the invite.",
          });
        } else {
          setVerifyState({
            status: "invalid",
            title: "Invite link invalid",
            message: "Invalid invite link.",
          });
        }
      });
  }, [token]);

  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const acceptMutation = useMutation({
    mutationFn: ({ password }: PasswordValues) => inviteAuthApi.acceptInvite(token, password),
    onSuccess: (res) => {
      setSession(res.data.access_token, res.data.user);
      navigate("/dashboard", { replace: true });
    },
  });

  const handlePasswordChange = useCallback((value: string) => {
    setCurrentPassword(value);
  }, []);

  if (verifyState.status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface font-body text-ink">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (verifyState.status === "invalid") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface px-6 py-8 font-body text-ink md:px-8 md:py-10">
        <div className="w-full max-w-[400px] space-y-6">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="size-5 text-destructive" />
          </div>

          <header className="space-y-2">
            <h1 className="font-display text-[28px] font-extrabold leading-tight">{verifyState.title}</h1>
            <p className="text-sm leading-5 text-muted-foreground">{verifyState.message}</p>
          </header>

          <p className="text-sm leading-5 text-muted-foreground">Contact your administrator for a new invite.</p>

          <Link
            to="/login"
            className="text-[13px] font-semibold leading-snug text-accent underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  const { email, role } = verifyState;

  return (
    <div className="flex min-h-dvh bg-surface font-body text-ink">
      {/* Left — invite form */}
      <div className="relative flex w-full flex-col items-center justify-center px-6 py-24 sm:px-10 lg:w-1/2 lg:px-12">
        <div className="absolute left-6 top-6 flex items-center gap-2.5 lg:left-12 lg:top-10">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent">
            <Check aria-hidden className="size-3.5 text-primary-foreground" strokeWidth={2} />
          </div>
          <span className="font-display text-lg font-bold leading-tight">Disha</span>
          <Badge
            variant="copper"
            className="h-5 px-2 text-[10px] font-bold leading-snug tracking-[0.08em] uppercase"
          >
            Consultancy
          </Badge>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((v) => acceptMutation.mutate(v))}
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
                You&apos;ve been invited to Disha Consultancy. Set a password to activate your account.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-md border border-line bg-white px-3.5 py-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft font-display text-[15px] font-extrabold leading-tight text-accent">
                {email.charAt(0).toUpperCase()}
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[13px] font-semibold leading-4 text-ink">{email}</span>
                <span className="truncate text-xs leading-snug text-muted-foreground">{role.name}</span>
              </div>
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
                          placeholder="At least 8 characters"
                          className="pr-14"
                          autoFocus
                          disabled={acceptMutation.isPending}
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handlePasswordChange(e.target.value);
                          }}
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
                    <PasswordStrengthIndicator password={currentPassword} />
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
                          placeholder="Re-enter password"
                          className="pr-14"
                          disabled={acceptMutation.isPending}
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
            </div>

            <div className="flex flex-col gap-3.5">
              {acceptMutation.isError && (
                <p role="alert" aria-live="polite" className="text-[13px] leading-snug text-destructive">
                  {(acceptMutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                    "Something went wrong. Please try again."}
                </p>
              )}

              <Button
                type="submit"
                loading={acceptMutation.isPending}
                className="h-10.5 w-full gap-2.5"
              >
                Verify &amp; continue
                <ArrowRight aria-hidden className="size-3.5" />
              </Button>
            </div>
          </form>
        </Form>

        <div className="absolute bottom-6 left-6 flex items-center gap-1.5 lg:bottom-10 lg:left-12">
          <span className="text-[13px] leading-snug text-muted-foreground">
            Already have an account?
          </span>
          <Link
            to="/login"
            className="text-[13px] font-semibold leading-snug text-accent underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Sign in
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
          aria-label="Consultant raising an ID badge"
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
            <rect x="92" y="88" width="8" height="40" rx="4" fill="var(--color-ink)" />
            <rect x="102" y="88" width="8" height="40" rx="4" fill="var(--color-ink)" />
            <rect x="89" y="126" width="14" height="6" rx="3" fill="var(--color-copper)" />
            <rect x="101" y="126" width="14" height="6" rx="3" fill="var(--color-copper)" />
            <rect x="86" y="46" width="28" height="44" rx="12" fill="var(--color-accent)" />
            <rect x="97" y="40" width="6" height="8" fill="#C08552" />
            <circle cx="100" cy="31" r="11" fill="#C08552" />
            <path d="M 89 31 a 11 11 0 0 1 22 0 h -4 a 7 7 0 0 0 -14 0 z" fill="var(--color-ink)" />
            <rect x="84" y="52" width="8" height="26" rx="4" transform="rotate(20 88 54)" fill="var(--color-accent)" />
            <circle cx="79" cy="79" r="4.5" fill="#C08552" />
            <path d="M101 44 Q114 36 131 40" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="108" y="52" width="8" height="26" rx="4" transform="rotate(-55 112 54)" fill="var(--color-accent)" />
            <rect x="121" y="40" width="26" height="34" rx="3" fill="var(--color-accent)" />
            <rect x="130" y="36" width="8" height="7" rx="2" fill="var(--color-copper)" />
            <circle cx="129" cy="51" r="4" fill="var(--color-copper-soft)" />
            <rect x="125" y="58" width="18" height="3" rx="1.5" fill="var(--color-copper-soft)" />
            <rect x="125" y="64" width="12" height="3" rx="1.5" fill="var(--color-copper-soft)" opacity={0.7} />
            <circle cx="134" cy="73" r="4.5" fill="#C08552" />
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
