import { useRouter } from "next/router";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  apiCreateCard,
  apiDeleteCard,
  apiDeleteDeck,
  apiGetDeck,
  apiListCards,
  type Card,
  type Deck,
} from "shared-api";
import { AppLayout } from "../../src/components/AppLayout";
import { RequireAuth } from "../../src/components/RequireAuth";
import { useAuth } from "../../src/context/AuthContext";

function DeckDetailInner() {
  const router = useRouter();
  const { id } = router.query;
  const { token } = useAuth();

  const deckId = useMemo(() => {
    if (typeof id === "string") return id;
    if (Array.isArray(id)) return id[0] ?? "";
    return "";
  }, [id]);

  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingDeck, setDeletingDeck] = useState(false);

  useEffect(() => {
    if (!token || !deckId) return;

    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError("");

      try {
        const [deckRes, cardsRes] = await Promise.all([
          apiGetDeck(deckId, token),
          apiListCards(token, deckId),
        ]);

        if (cancelled) return;

        setDeck(deckRes);
        setCards(Array.isArray(cardsRes) ? cardsRes : []);
      } catch (e: any) {
        if (!cancelled) {
          console.error("Error loading deck:", e);
          setError(e.message || "Failed to load deck");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [deckId, token]);

  const onCreateCard = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !deckId) return;
    if (!front.trim() || !back.trim()) return;

    setSaving(true);
    setError("");

    try {
      const newCard = await apiCreateCard(token, {
        deckId,
        front: front.trim(),
        back: back.trim(),
      });

      setCards((prev) => [...prev, newCard]);
      setFront("");
      setBack("");
    } catch (e: any) {
      setError(e.message || "Failed to create card");
    } finally {
      setSaving(false);
    }
  };

  const onDeleteCard = async (cardId: string) => {
    if (!token) return;
    if (!window.confirm("Delete this card?")) return;

    try {
      await apiDeleteCard(token, cardId);
      setCards((prev) => prev.filter((c) => c._id !== cardId));
    } catch (e: any) {
      setError(e.message || "Failed to delete card");
    }
  };

  const onDeleteDeck = async () => {
    if (!token || !deckId) return;
    if (
      !window.confirm(
        "Delete this deck and all of its cards? This cannot be undone.",
      )
    ) {
      return;
    }

    try {
      setDeletingDeck(true);
      setError("");
      await apiDeleteDeck(token, deckId);
      router.push("/decks");
    } catch (e: any) {
      setError(e.message || "Failed to delete deck");
    } finally {
      setDeletingDeck(false);
    }
  };

  if (!deckId) {
    return (
      <main className="page-main">
        <p className="alert" role="alert">
          Missing deck id.
        </p>
      </main>
    );
  }

  if (loading) {
    return <main className="loading-state">Loading deck...</main>;
  }

  if (!deck) {
    return (
      <main className="page-main">
        <button
          className="back-link"
          type="button"
          onClick={() => router.push("/decks")}
        >
          ← Back to decks
        </button>
        <p className="alert" role="alert">
          {error || "Deck not found."}
        </p>
      </main>
    );
  }

  const cardCount = cards.length;
  const isAIDeck = deck.source === "ai";

  return (
    <main className="page-main">
      <button
        className="back-link"
        type="button"
        onClick={() => router.push("/decks")}
      >
        ← Back to decks
      </button>

      <header className="page-heading deck-detail-heading">
        <div className="page-heading-copy">
          <span className="eyebrow">Study collection</span>
          <h1>
            {deck.title}
            {isAIDeck && (
              <span className="pill pill-accent" style={{ marginLeft: 12 }}>
                AI generated
              </span>
            )}
          </h1>
          <p className="page-description">
            {cardCount} {cardCount === 1 ? "card" : "cards"} in this deck
          </p>
        </div>

        <div className="deck-actions">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              if (cardCount > 0) router.push(`/review/${deck._id}`);
            }}
            disabled={cardCount === 0}
          >
            {cardCount === 0 ? "Add cards to review" : "Start review"}
          </button>
          <button
            className="btn btn-danger btn-small"
            type="button"
            disabled={deletingDeck}
            onClick={onDeleteDeck}
          >
            {deletingDeck ? "Deleting..." : "Delete deck"}
          </button>
        </div>
      </header>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <section className="content-grid">
        <div>
          <div className="panel-heading">
            <div>
              <h2>Cards</h2>
              <p>Your prompts and answers, ready for review.</p>
            </div>
            <span className="pill">{cardCount} total</span>
          </div>

          {cardCount === 0 ? (
            <section className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                ◇
              </span>
              <h2>No cards yet</h2>
              <p>Add your first prompt and answer to start learning this deck.</p>
            </section>
          ) : (
            <ul className="card-list">
              {cards.map((card) => (
                <li className="study-card" key={card._id}>
                  <div className="study-card-front">{card.front}</div>
                  <div className="study-card-back">{card.back}</div>
                  <button
                    className="btn btn-danger btn-small"
                    type="button"
                    onClick={() => onDeleteCard(card._id)}
                  >
                    Delete card
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <section className="surface panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Build your deck</span>
              <h2>Add a card</h2>
              <p>Write a clear question on the front and an answer on the back.</p>
            </div>
          </div>
          <form onSubmit={onCreateCard}>
            <label className="field" htmlFor="card-front">
              Front
              <textarea
                id="card-front"
                className="field-control"
                value={front}
                onChange={(e) => setFront(e.target.value)}
                rows={4}
                required
              />
            </label>
            <label className="field" htmlFor="card-back">
              Back
              <textarea
                id="card-back"
                className="field-control"
                value={back}
                onChange={(e) => setBack(e.target.value)}
                rows={4}
                required
              />
            </label>
            <button
              className="btn btn-primary btn-full"
              type="submit"
              disabled={saving}
            >
              {saving ? "Saving card..." : "Add card"}
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}

export default function DeckDetailPage() {
  return (
    <RequireAuth>
      <AppLayout>
        <DeckDetailInner />
      </AppLayout>
    </RequireAuth>
  );
}
