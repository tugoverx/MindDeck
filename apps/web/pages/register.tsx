import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useEffect, useState } from "react";
import { AuthLayout } from "../src/components/AuthLayout";
import { Button } from "../src/components/ui/Button";
import { useAuth } from "../src/context/AuthContext";

export default function RegisterPage() {
  const { register, loading, user } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState("");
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
      await register(username.trim(), email.trim(), password);
      router.push("/decks");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <AuthLayout
      eyebrow="Start with a clear mind"
      heading="Build a learning habit that stays with you."
      description="Create your free account and turn your study material into a calmer, more consistent practice."
    >
      <h2>Create your account</h2>
      <p className="auth-card-copy">
        Start building your personal study library.
      </p>
      <form onSubmit={onSubmit}>
        <label className="field" htmlFor="register-username">
          Username
          <input
            id="register-username"
            className="field-control"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            minLength={2}
            maxLength={50}
            autoComplete="username"
            required
          />
        </label>

        <label className="field" htmlFor="register-email">
          Email
          <input
            id="register-email"
            className="field-control"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className="field" htmlFor="register-password">
          Password
          <input
            id="register-password"
            className="field-control"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading} fullWidth>
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="auth-card-footer">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
