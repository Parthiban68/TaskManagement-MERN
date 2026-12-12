import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LuArrowRight, LuMail, LuLock, LuSparkles } from "react-icons/lu";
import { AuthLayout } from "../components/layout/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BRAND } from "../lib/constants";

export default function Login() {
  const { user, login, loginDemo } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Enter your email and password to continue.");
      return;
    }
    setSubmitting(true);
    const result = login({ email: email.trim() });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(`Welcome back, ${result.user.name.split(" ")[0]}.`);
    navigate("/");
  };

  const handleDemo = () => {
    setError("");
    const result = loginDemo();
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("You're in the demo workspace. Explore freely.");
    navigate("/");
  };

  return (
    <AuthLayout>
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          Welcome back
        </p>
        <h1 className="font-display text-[2.45rem] font-extrabold leading-[1.03] tracking-tightest text-ink">
          Pick up where you left off
        </h1>
        <p className="text-[15px] leading-relaxed text-muted">
          Sign in and get back to focused work. Everything is exactly as you left it.
        </p>
      </div>

      <button
        type="button"
        onClick={handleDemo}
        className="group mt-6 flex w-full items-center gap-3 rounded-2xl border border-primary/25 bg-primary-soft/60 px-4 py-3.5 text-left transition-all hover:border-primary/40 hover:bg-primary-soft focus-ring"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-surface">
          <LuSparkles className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink">Open the demo</span>
          <span className="block truncate text-xs text-muted">
            Jump straight in with a sample workspace
          </span>
        </span>
        <LuArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
      </button>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-subtle">
        <span className="h-px flex-1 bg-border" />
        or use your account
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field
          id="email"
          label="Email"
          icon={LuMail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          id="password"
          label="Password"
          icon={LuLock}
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p className="rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13px] font-medium text-danger">
            {error}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={submitting}
          rightIcon={<LuArrowRight className="h-4 w-4" />}
        >
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to {BRAND.name}?{" "}
        <Link
          to="/signup"
          className="font-semibold text-primary underline-offset-4 hover:underline focus-ring rounded"
        >
          Create an account
        </Link>
      </p>

      <p className="mt-8 text-center text-xs text-subtle">
        Demo credential:{" "}
        <span className="font-medium text-muted">{BRAND.demoEmail}</span>
      </p>
    </AuthLayout>
  );
}
