import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { ThemeToggle } from "../src/components/ThemeToggle";
import { useAuth } from "../src/context/AuthContext";

export default function LandingPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace("/decks");
    }
  }, [user, router]);

  return (
    <div className="landing-page">
      <header className="marketing-header">
        <Link className="brand" href="/" aria-label="MindDeck home">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span>minddeck</span>
        </Link>
        <div className="marketing-actions">
          <ThemeToggle />
          <Link className="btn btn-ghost" href="/login">
            Log in
          </Link>
          <Link className="btn btn-primary" href="/register">
            Get started
          </Link>
        </div>
      </header>

      <main className="landing-main">
        <section className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">A calmer way to learn</span>
            <h1>
              Make knowledge <span>stick.</span>
            </h1>
            <p>
              Turn notes into thoughtful flashcards, then review them at the
              right time. MindDeck brings AI-assisted creation and proven
              spaced repetition into one focused workspace.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href={user ? "/decks" : "/register"}>
                {user ? "Go to your decks" : "Start learning for free"}
                <span aria-hidden="true">→</span>
              </Link>
              <Link className="btn btn-secondary" href={user ? "/ai" : "/login"}>
                {user ? "Open AI studio" : "I already have an account"}
              </Link>
            </div>
            <div className="feature-line" aria-label="MindDeck features">
              <span>AI flashcard generation</span>
              <span>Spaced repetition</span>
              <span>Manual decks</span>
            </div>
          </div>

          <div className="preview-shell" aria-label="Example flashcard preview">
            <div className="preview-topline">
              <span>Study session · Biology</span>
              <span className="preview-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            <div className="preview-card">
              <small>Recall</small>
              <p>What is the role of mitochondria in a cell?</p>
              <div className="preview-answer">
                They produce most of the energy a cell needs through cellular
                respiration.
              </div>
            </div>
            <div className="preview-footer">
              <span>Review when it matters</span>
              <span>01 / 12</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
