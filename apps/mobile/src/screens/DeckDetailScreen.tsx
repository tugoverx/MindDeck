import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Button,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { authService } from "../service/AuthService";

type Card = {
  _id: string;
  front: string;
  back: string;
};

const DeckDetailScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { token } = useAuth();
  const { deckId, title } = route.params;
  const [cards, setCards] = useState<Card[]>([]);
  const [index, setIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !deckId) return;
    let cancelled = false;

    authService
      .listCards(token, deckId)
      .then((items) => {
        if (!cancelled) setCards(items);
      })
      .catch((cause) => {
        if (!cancelled)
          setError(
            cause instanceof Error ? cause.message : "Failed to load cards.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [deckId, token]);

  const card = cards[index];

  function handleNextCard() {
    if (index < cards.length - 1) {
      setIndex((current) => current + 1);
      setShowBack(false);
    } else {
      navigation.goBack();
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {loading ? (
        <ActivityIndicator style={styles.loading} />
      ) : error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : (
        <>
          <Text style={styles.subtitle}>
            {cards.length
              ? `Card ${index + 1} of ${cards.length}`
              : "This deck has no cards yet."}
          </Text>
          <View style={styles.card}>
            {card ? (
              <>
                <Text style={styles.cardLabel}>
                  {showBack ? "Answer" : "Question"}
                </Text>
                <Text style={styles.cardText}>
                  {showBack ? card.back : card.front}
                </Text>
              </>
            ) : (
              <Text style={styles.cardText}>
                Add cards to this deck on the web app.
              </Text>
            )}
          </View>
          {card && (
            <View style={styles.actions}>
              <Button
                title={showBack ? "Hide answer" : "Show answer"}
                onPress={() => setShowBack((current) => !current)}
              />
              <Button title="Next card" onPress={handleNextCard} />
            </View>
          )}
        </>
      )}
      <View style={styles.backButton}>
        <Button title="Back to decks" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
};

export default DeckDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 32,
    backgroundColor: "#f4f4f5",
  },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 4, color: "#111827" },
  subtitle: { fontSize: 14, color: "#6b7280", marginBottom: 16 },
  loading: { marginTop: 24 },
  error: { color: "#b91c1c", marginTop: 16 },
  card: {
    flex: 1,
    marginTop: 12,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#fff",
    padding: 20,
    justifyContent: "center",
  },
  cardLabel: { fontSize: 14, color: "#6b7280", marginBottom: 8 },
  cardText: { fontSize: 18, fontWeight: "500", color: "#111827" },
  actions: { gap: 8 },
  backButton: { marginTop: 16 },
});
