import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useEffect, useState } from "react";
import { AuthLayout } from "../src/components/AuthLayout";
import { Button } from "../src/components/ui/Button";
import { useAuth } from "../src/context/AuthContext";

export default function LoginPage() {
  const { login, loading, user } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      router.replace("/decks");
    }
  }, [user, router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      router.push("/decks");
    } catch (err: any) {
      setError(err.message || "Login failed");
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      heading="Pick up where your learning left off."
      description="Sign in to your workspace and keep building a study rhythm that lasts."
    >
      <h2>Sign in</h2>
      <p className="auth-card-copy">Enter your account details to continue.</p>
      <form onSubmit={onSubmit}>
        <label className="field" htmlFor="login-email">
          Email
          <input
            id="login-email"
            className="field-control"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className="field" htmlFor="login-password">
          Password
          <input
            id="login-password"
            className="field-control"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading} fullWidth>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="auth-card-footer">
        New to MindDeck? <Link href="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
