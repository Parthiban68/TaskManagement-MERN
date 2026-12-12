import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LuArrowRight, LuMail, LuLock, LuUser } from "react-icons/lu";
import { AuthLayout } from "../components/layout/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BRAND } from "../lib/constants";

export default function Signup() {
  const { user, signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const name = form.name.trim();
    const email = form.email.trim();

    if (!name || !email || !form.password) {
      setError("Please fill in your name, email, and password.");
      return;
    }
    if (form.password.length < 6) {
      setError("Use at least 6 characters for your password.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Those passwords do not match yet.");
      return;
    }

    setSubmitting(true);
    const result = signup({ name, email });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(`Your workspace is ready. Welcome, ${name.split(" ")[0]}.`);
    navigate("/");
  };

  return (
    <AuthLayout>
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          Get started
        </p>
        <h1 className="font-display text-[2.45rem] font-extrabold leading-[1.03] tracking-tightest text-ink">
          Build your workspace
        </h1>
        <p className="text-[15px] leading-relaxed text-muted">
          Create a focused space for your work. It takes less than a minute.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
        <Field
          id="name"
          label="Name"
          icon={LuUser}
          autoComplete="name"
          placeholder="Your name"
          value={form.name}
          onChange={update("name")}
        />
        <Field
          id="email"
          label="Email"
          icon={LuMail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={update("email")}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="password"
            label="Password"
            icon={LuLock}
            type="password"
            autoComplete="new-password"
            placeholder="Create password"
            hint="6+ characters"
            value={form.password}
            onChange={update("password")}
          />
          <Field
            id="confirm"
            label="Confirm"
            icon={LuLock}
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            value={form.confirm}
            onChange={update("confirm")}
          />
        </div>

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
          Create account
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-subtle">
          By creating an account you agree to the {BRAND.name} Terms and Privacy
          Policy. Your data stays in this browser.
        </p>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline focus-ring rounded"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
