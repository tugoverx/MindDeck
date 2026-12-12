import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  apiCreateDeck,
  apiGetReviewQueue,
  apiListDecks,
  type Deck,
} from "shared-api";
import { AppLayout } from "../../src/components/AppLayout";
import { RequireAuth } from "../../src/components/RequireAuth";
import { useAuth } from "../../src/context/AuthContext";

function formatNextReviewLabel(dueIso: string | null, cardCount: number) {
  if (!dueIso) return cardCount > 0 ? "No cards due" : "No cards yet";

  const due = new Date(dueIso);
  if (Number.isNaN(due.getTime())) return "Scheduled";

  const now = new Date();
  const ms = due.getTime() - now.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  const days = Math.round(ms / dayMs);

  if (days <= -1) return "Overdue";
  if (days === 0) return "Today";
  if (days === 1) return "In 1 day";
  if (days > 1 && days <= 6) return `In ${days} days`;

  return due.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function DeckListInner() {
  const { token } = useAuth();

  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState("");

  const [nextDueMap, setNextDueMap] = useState<Record<string, string | null>>(
    {},
  );

  const sortedDecks = useMemo(
    () =>
      [...decks].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [decks],
  );

  const handleCreateDeck = async (event: FormEvent) => {
    event.preventDefault();
    if (!token || !newDeckTitle.trim()) return;

    try {
      setCreating(true);
      setError("");

      const newDeck = await apiCreateDeck(token, newDeckTitle.trim());
      setDecks((prev) => [newDeck, ...prev]);
      setNextDueMap((prev) => ({ ...prev, [newDeck._id]: null }));
      setNewDeckTitle("");
      setShowCreate(false);
    } catch (e: any) {
      setError(e.message || "Failed to create deck");
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError("");

      try {
        const items = await apiListDecks(token);
        if (!cancelled) {
          setDecks(items);
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e.message || "Failed to load decks");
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
  }, [token]);

  useEffect(() => {
    if (!token || decks.length === 0) return;

    let cancelled = false;

    const loadNextDue = async () => {
      try {
        const entries = await Promise.all(
          decks.map(async (deck) => {
            const res = await apiGetReviewQueue(token, 1, deck._id);
            const first = res.items[0];

            if (!first) return [deck._id, null] as const;

            const sm2 = (first as any).sm2;
            const dueIso: string | null =
              sm2 && typeof sm2.due === "string" ? sm2.due : null;

            return [deck._id, dueIso] as const;
          }),
        );

        if (cancelled) return;

        const map: Record<string, string | null> = {};
        for (const [id, due] of entries) {
          map[id] = due;
        }
        setNextDueMap(map);
      } catch (e: any) {
        if (!cancelled) {
          setError(e.message || "Failed to load review schedule");
        }
      }
    };

    loadNextDue();

    return () => {
      cancelled = true;
    };
  }, [token, decks]);

  return (
    <main className="page-main">
      <header className="page-heading">
        <div className="page-heading-copy">
          <span className="eyebrow">Your library</span>
          <h1>Your decks</h1>
          <p className="page-description">
            Keep your study material together and review at your own pace.
          </p>
        </div>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => setShowCreate(true)}
        >
          <span aria-hidden="true">＋</span> New deck
        </button>
      </header>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {loading && <div className="loading-state">Loading your library...</div>}

      {!loading && !error && sortedDecks.length === 0 && (
        <section className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            ◇
          </span>
          <h2>Your first deck starts here</h2>
          <p>
            Create a deck for a subject, or let AI turn your notes into a set of
            cards.
          </p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => setShowCreate(true)}
            >
              Create a deck
            </button>
            <Link className="btn btn-secondary" href="/ai">
              Open AI studio
            </Link>
          </div>
        </section>
      )}

      {!loading && sortedDecks.length > 0 && (
        <>
          <div className="deck-list">
            {sortedDecks.map((deck) => {
              const nextDueIso = nextDueMap[deck._id] ?? null;
              const label = formatNextReviewLabel(
                nextDueIso,
                deck.cardCount ?? 0,
              );

              return (
                <Link
                  className="deck-row"
                  href={`/decks/${deck._id}`}
                  key={deck._id}
                >
                  <span className="deck-row-main">
                    <span className="deck-row-title">
                      {deck.title}
                      {deck.source === "ai" && (
                        <span className="pill pill-accent">AI</span>
                      )}
                    </span>
                    <span className="deck-row-meta">
                      <span>
                        {deck.cardCount ?? 0}{" "}
                        {(deck.cardCount ?? 0) === 1 ? "card" : "cards"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Next review: <strong>{label}</strong>
                      </span>
                    </span>
                  </span>
                  <span className="deck-row-side" aria-hidden="true">
                    Open <span>→</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}

      {showCreate && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowCreate(false);
          }}
        >
          <form
            className="modal-card"
            onSubmit={handleCreateDeck}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-deck-title"
          >
            <span className="eyebrow">Your library</span>
            <h2 id="create-deck-title">Create a new deck</h2>
            <p className="muted" style={{ marginBottom: 20, fontSize: 13 }}>
              Give this collection a name you&apos;ll recognize.
            </p>
            <label className="field" htmlFor="new-deck-title">
              Deck name
              <input
                autoFocus
                id="new-deck-title"
                className="field-control"
                type="text"
                value={newDeckTitle}
                onChange={(event) => setNewDeckTitle(event.target.value)}
                maxLength={100}
                placeholder="e.g. Modern history"
                required
              />
            </label>
            <div className="modal-actions">
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                type="submit"
                disabled={creating || !newDeckTitle.trim()}
              >
                {creating ? "Creating..." : "Create deck"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

export default function DeckListPage() {
  return (
    <RequireAuth>
      <AppLayout>
        <DeckListInner />
      </AppLayout>
    </RequireAuth>
  );
}
