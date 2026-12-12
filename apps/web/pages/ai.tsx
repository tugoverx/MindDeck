import { FormEvent, useState } from "react";
import {
  apiCreateCard,
  apiCreateDeck,
  apiGenerateCards,
  apiUploadAndGenerateCards,
  type AIGeneratedCard,
} from "shared-api";
import { AppLayout } from "../src/components/AppLayout";
import { RequireAuth } from "../src/components/RequireAuth";
import { useAuth } from "../src/context/AuthContext";

function AIGeneratorInner() {
  const { token } = useAuth();

  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [numCards, setNumCards] = useState(10);

  const [generated, setGenerated] = useState<AIGeneratedCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [deckTitle, setDeckTitle] = useState("AI deck");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const canGenerate =
    !!token && ((text.trim().length >= 20 && !file) || !!file);

  const onGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setError("");
    setSaveMessage("");
    setGenerated([]);
    setLoading(true);

    try {
      const res = file
        ? await apiUploadAndGenerateCards(token, file, numCards)
        : await apiGenerateCards(token, { text: text.trim(), numCards });

      const cards = Array.isArray(res.cards) ? res.cards : [];
      if (!cards.length) {
        setError("AI did not return any cards. Try a different input.");
      }
      setGenerated(cards);
    } catch (err: any) {
      setError(err.message || "Failed to generate cards");
    } finally {
      setLoading(false);
    }
  };

  const onRemoveCard = (index: number) => {
    setGenerated((prev) => prev.filter((_, i) => i !== index));
  };

  const onSaveToDeck = async () => {
    if (!token) return;
    if (!generated.length) {
      setError("No cards to save.");
      return;
    }

    setSaving(true);
    setError("");
    setSaveMessage("");

    try {
      const title = deckTitle.trim() || "AI deck";
      const deck = await apiCreateDeck(token, title, "ai");

      for (const card of generated) {
        await apiCreateCard(token, {
          deckId: deck._id,
          front: card.front,
          back: card.back,
        });
      }

      setSaveMessage(
        `Saved ${generated.length} cards to deck "${deck.title}".`,
      );
    } catch (err: any) {
      setError(err.message || "Failed to save cards to deck");
    } finally {
      setSaving(false);
    }
  };

  const cardsCount = generated.length;

  return (
    <main className="page-main">
      <header className="page-heading">
        <div className="page-heading-copy">
          <span className="eyebrow">AI studio</span>
          <h1>From notes to recall.</h1>
          <p className="page-description">
            Turn your study material into editable flashcards, then save them
            straight to a deck.
          </p>
        </div>
        <span className="pill pill-accent">AI-assisted study</span>
      </header>

      <div className="content-grid">
        <section className="surface panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Step 1</span>
              <h2>Add your material</h2>
              <p>Paste at least 20 characters or upload a PDF / DOCX.</p>
            </div>
          </div>

          <form onSubmit={onGenerate}>
            <label className="field" htmlFor="study-text">
              Study text
              <textarea
                id="study-text"
                className="field-control"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={8}
                placeholder="Paste lecture notes, a summary, or textbook excerpts..."
                disabled={!!file}
              />
            </label>

            <label className="field" htmlFor="study-file">
              Or upload a file
              <input
                id="study-file"
                className="field-control file-input"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>

            {file && (
              <div className="deck-row-meta" style={{ margin: "-4px 0 16px" }}>
                <span className="pill">{file.name}</span>
                <button
                  className="btn btn-ghost btn-small"
                  type="button"
                  onClick={() => setFile(null)}
                >
                  Clear file
                </button>
              </div>
            )}

            <label className="field" htmlFor="number-of-cards">
              Number of cards
              <input
                id="number-of-cards"
                className="field-control"
                style={{ maxWidth: 120 }}
                type="number"
                min={1}
                max={30}
                value={numCards}
                onChange={(e) =>
                  setNumCards(
                    Math.min(30, Math.max(1, Number(e.target.value) || 1)),
                  )
                }
              />
            </label>

            {error && (
              <p className="alert" role="alert">
                {error}
              </p>
            )}

            <button
              className="btn btn-primary btn-full"
              type="submit"
              disabled={!canGenerate || loading}
            >
              {loading ? "Creating your cards..." : "Generate flashcards"}
            </button>
            <p className="inline-note">
              Your source stays in this workspace; review generated cards
              before saving.
            </p>
          </form>
        </section>

        <section className="surface panel" aria-live="polite">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Step 2</span>
              <h2>Review your cards</h2>
              <p>
                {cardsCount
                  ? `${cardsCount} ${cardsCount === 1 ? "card" : "cards"} ready`
                  : "Generated cards will appear here."}
              </p>
            </div>
          </div>

          {loading && (
            <div className="loading-state">
              Finding the ideas worth remembering...
            </div>
          )}

          {!loading && cardsCount === 0 && (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                ✦
              </span>
              <h3>A focused set, made for you</h3>
              <p>
                Generate from your notes, remove any cards you don&apos;t need,
                and save the rest to your library.
              </p>
            </div>
          )}

          {cardsCount > 0 && (
            <>
              <div className="ai-card-list">
                {generated.map((card, index) => (
                  <article className="ai-card" key={`${index}-${card.front}`}>
                    <span className="ai-card-number">
                      Card {String(index + 1).padStart(2, "0")}
                    </span>
                    <p>
                      <strong>Q</strong> · {card.front}
                    </p>
                    <p>
                      <strong>A</strong> · {card.back}
                    </p>
                    <button
                      className="btn btn-danger btn-small"
                      type="button"
                      onClick={() => onRemoveCard(index)}
                    >
                      Remove card
                    </button>
                  </article>
                ))}
              </div>

              <div style={{ marginTop: 18 }}>
                <label className="field" htmlFor="save-deck-title">
                  Save to deck as
                  <input
                    id="save-deck-title"
                    className="field-control"
                    type="text"
                    value={deckTitle}
                    onChange={(e) => setDeckTitle(e.target.value)}
                    placeholder="AI deck"
                  />
                </label>

                {saveMessage && (
                  <p className="success-message" role="status">
                    {saveMessage}
                  </p>
                )}

                <button
                  className="btn btn-primary btn-full"
                  type="button"
                  disabled={saving || !cardsCount}
                  onClick={onSaveToDeck}
                >
                  {saving
                    ? "Saving deck..."
                    : `Save ${cardsCount} ${cardsCount === 1 ? "card" : "cards"} to deck`}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AIGeneratorPage() {
  return (
    <RequireAuth>
      <AppLayout>
        <AIGeneratorInner />
      </AppLayout>
    </RequireAuth>
  );
}
