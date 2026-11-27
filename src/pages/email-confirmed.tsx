import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { useAuth } from "@/providers/use-auth";
import { Button } from "@/components/ui/button";

/**
 * Email Confirmed — Paper "dc" board "00d / Email verified" (C3U-1).
 * Split screen: surface success panel · copper-soft illustration panel.
 */
export default function EmailConfirmedPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const email = searchParams.get("email") ?? "your email";

  // Auto-redirect after a brief delay
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/dashboard", { replace: true });
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex min-h-dvh bg-surface font-body text-ink">
      {/* Left — success panel */}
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

        <div className="flex w-full max-w-[400px] flex-col items-center gap-9 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-accent-soft">
              <svg
                viewBox="0 0 24 24"
                width={32}
                height={32}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9 12 l2 2 4 -4" />
              </svg>
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-[28px] font-extrabold leading-tight">
                Verified
              </h1>
              <p className="font-display text-[22px] font-extrabold leading-tight">
                Email confirmed.
              </p>
            </div>
          </div>

          <p className="text-sm leading-5 text-muted-foreground max-w-[320px]">
            <span className="font-medium">{email}</span> is now verified. Redirecting you to your dashboard&hellip;
          </p>

          <div className="flex flex-col gap-3.5 w-full">
            <Button
              asChild
              className="h-10.5 w-full gap-2.5"
            >
              <Link to="/dashboard">
                Continue to dashboard
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="absolute bottom-6 left-6 flex items-center gap-1.5 lg:bottom-10 lg:left-12">
          <span className="text-[13px] leading-snug text-muted-foreground">
            Wrong account?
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
          aria-label="Verified email with checkmark"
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
            <circle cx="100" cy="75" r="18" fill="var(--color-accent)" />
            <path d="M93 75 L100 82 L107 68" fill="none" stroke="var(--color-surface)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M85 100 H115" fill="none" stroke="var(--color-muted)" strokeWidth="1" strokeDasharray="2 3" opacity={0.5} />
            <path d="M85 108 H115" fill="none" stroke="var(--color-muted)" strokeWidth="1" strokeDasharray="2 3" opacity={0.3} />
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