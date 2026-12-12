import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./ThemeToggle";

type AuthLayoutProps = {
  eyebrow: string;
  heading: string;
  description: string;
  children: ReactNode;
};

export function AuthLayout({
  eyebrow,
  heading,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <Link className="brand" href="/" aria-label="MindDeck home">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span>minddeck</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="auth-layout">
        <section className="auth-intro">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{heading}</h1>
          <p>{description}</p>
          <div className="auth-proof">
            <span className="proof-mark" aria-hidden="true">
              ✦
            </span>
            <span>Build a stronger memory, one review at a time.</span>
          </div>
        </section>

        <section className="auth-card">{children}</section>
      </main>

      <footer className="auth-footer">
        <span>© {new Date().getFullYear()} MindDeck</span>
        <span>Learn deliberately. Remember longer.</span>
      </footer>
    </div>
  );
}
