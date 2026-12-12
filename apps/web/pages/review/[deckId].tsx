import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  apiAnswerReview,
  apiGetReviewQueue,
  apiResetDeckReviews,
  type ReviewCard,
} from "shared-api";
import { AppLayout } from "../../src/components/AppLayout";
import { RequireAuth } from "../../src/components/RequireAuth";
import { useAuth } from "../../src/context/AuthContext";

function ReviewInner() {
  const router = useRouter();
  const { deckId } = router.query;
  const { token } = useAuth();

  const [card, setCard] = useState<ReviewCard | null>(null);
  const [showBack, setShowBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [resetting, setResetting] = useState(false);

  const deckIdStr = typeof deckId === "string" ? deckId : "";

  const loadNext = async () => {
    if (!token || !deckIdStr) return;

    setLoading(true);
    setError("");
    setShowBack(false);

    try {
      const res = await apiGetReviewQueue(token, 1, deckIdStr);
      const next = res.items[0];

      if (!next) {
        setDone(true);
        setCard(null);
      } else {
        setDone(false);
        setCard(next);
      }
    } catch (e: any) {
      setError(e.message || "Failed to load review queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || !deckIdStr) return;
    loadNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, deckIdStr]);

  const answer = async (quality: 0 | 3 | 4 | 5) => {
    if (!token || !card) return;

    const cardId =
      (card as any).cardId ??
      (card as any)._id ??
      (card as any).id ??
      (card as any).card;

    if (!cardId) {
      setError("Could not determine card id for review card");
      return;
    }

    try {
      await apiAnswerReview(token, { cardId, quality });
      await loadNext();
    } catch (e: any) {
      setError(e.message || "Failed to submit answer");
    }
  };

  const onResetDeck = async () => {
    if (!token || !deckIdStr) return;
    setError("");
    setResetting(true);
    try {
      await apiResetDeckReviews(token, deckIdStr);
      setDone(false);
      await loadNext();
    } catch (e: any) {
      setError(e.message || "Failed to reset deck reviews");
    } finally {
      setResetting(false);
    }
  };

  if (!deckIdStr) {
    return (
      <main className="page-main">
        <p className="alert" role="alert">
          Missing deck id.
        </p>
      </main>
    );
  }

  if (loading) {
    return <main className="loading-state">Preparing your next card...</main>;
  }

  if (error) {
    return (
      <main className="page-main">
        <button
          className="back-link"
          type="button"
          onClick={() => router.push(`/decks/${deckIdStr}`)}
        >
          ← Back to deck
        </button>
        <div className="review-wrap">
          <span className="eyebrow">Study session</span>
          <h1>We hit a pause</h1>
          <p className="alert" role="alert">
            {error}
          </p>
          <button className="btn btn-primary" type="button" onClick={loadNext}>
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (done) {
    return (
      <main className="page-main">
        <button
          className="back-link"
          type="button"
          onClick={() => router.push(`/decks/${deckIdStr}`)}
        >
          ← Back to deck
        </button>
        <section className="empty-state review-wrap">
          <span className="empty-icon" aria-hidden="true">
            ✦
          </span>
          <span className="eyebrow">Session complete</span>
          <h1>All caught up.</h1>
          <p>No more cards to review in this deck right now.</p>
          <button
            className="btn btn-primary"
            type="button"
            onClick={onResetDeck}
            disabled={resetting}
          >
            {resetting ? "Resetting..." : "Review this deck again"}
          </button>
        </section>
      </main>
    );
  }

  if (!card) {
    return (
      <main className="page-main">
        <p className="muted">No card available.</p>
      </main>
    );
  }

  return (
    <main className="page-main">
      <button
        className="back-link"
        type="button"
        onClick={() => router.push("/decks")}
      >
        ← Back to decks
      </button>

      <div className="review-wrap" aria-live="polite">
        <div className="review-progress">Focused practice · One card at a time</div>
        <section className="review-stage">
          <span className="review-label">Recall</span>
          <div className="review-question">{card.front}</div>
          {showBack && (
            <div className="review-answer">
              <span className="review-label">Answer</span>
              <div>{card.back}</div>
            </div>
          )}
        </section>

        {!showBack ? (
          <div className="review-actions">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => setShowBack(true)}
            >
              Show answer
            </button>
          </div>
        ) : (
          <div className="review-actions" aria-label="Rate your recall">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => answer(0)}
            >
              Again
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => answer(3)}
            >
              Hard
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => answer(4)}
            >
              Good
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => answer(5)}
            >
              Easy
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ReviewPage() {
  return (
    <RequireAuth>
      <AppLayout>
        <ReviewInner />
      </AppLayout>
    </RequireAuth>
  );
}
