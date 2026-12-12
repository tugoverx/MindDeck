import Link from "next/link";
import { ThemeToggle } from "../src/components/ThemeToggle";

export default function NotFoundPage() {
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

      <main className="not-found">
        <div>
          <span className="eyebrow">404 · Page not found</span>
          <h1>This page slipped the deck.</h1>
          <p className="page-description">
            The link may be old, or the page may have moved. Let&apos;s get you
            back to your learning.
          </p>
          <Link className="btn btn-primary" href="/">
            Back to MindDeck
          </Link>
        </div>
      </main>
    </div>
  );
}
