import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { authService } from "../service/AuthService";

type Deck = {
  _id: string;
  title: string;
  cardCount?: number;
};

const DeckListScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { token } = useAuth();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    authService
      .listDecks(token)
      .then((items) => {
        if (!cancelled) setDecks(items);
      })
      .catch((cause) => {
        if (!cancelled)
          setError(
            cause instanceof Error ? cause.message : "Failed to load decks.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleCreateDeck() {
    if (!token || !title.trim()) return;
    setSaving(true);
    setError("");
    try {
      const deck = await authService.createDeck(token, title.trim());
      setDecks((current) => [deck, ...current]);
      setTitle("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Failed to create deck.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDeleteDeck(deck: Deck) {
    Alert.alert("Delete deck?", `Delete "${deck.title}" and all its cards?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (!token) return;
          try {
            await authService.deleteDeck(token, deck._id);
            setDecks((current) =>
              current.filter((item) => item._id !== deck._id),
            );
          } catch (cause) {
            setError(
              cause instanceof Error ? cause.message : "Failed to delete deck.",
            );
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your decks</Text>
      <Text style={styles.subtitle}>
        Your decks sync with your MindDeck account.
      </Text>

      <View style={styles.createRow}>
        <TextInput
          accessibilityLabel="New deck title"
          value={title}
          onChangeText={setTitle}
          placeholder="New deck title"
          style={styles.input}
          maxLength={100}
        />
        <TouchableOpacity
          accessibilityRole="button"
          disabled={saving || !title.trim()}
          onPress={handleCreateDeck}
          style={[
            styles.createButton,
            (saving || !title.trim()) && styles.disabled,
          ]}
        >
          <Text style={styles.createButtonText}>
            {saving ? "Saving…" : "Create"}
          </Text>
        </TouchableOpacity>
      </View>

      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      {loading ? (
        <ActivityIndicator style={styles.loading} />
      ) : (
        <FlatList
          data={decks}
          keyExtractor={(item) => item._id}
          contentContainerStyle={decks.length ? styles.list : styles.emptyList}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No decks yet. Create your first deck above.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.deckItem}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate("DeckDetail", {
                    deckId: item._id,
                    title: item.title,
                  })
                }
                style={styles.deckLink}
              >
                <Text style={styles.deckTitle}>{item.title}</Text>
                <Text style={styles.deckMeta}>{item.cardCount ?? 0} cards</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Delete ${item.title}`}
                onPress={() => handleDeleteDeck(item)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
};

export default DeckListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 32,
    backgroundColor: "#f4f4f5",
  },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 4, color: "#111827" },
  subtitle: { fontSize: 14, color: "#6b7280", marginBottom: 16 },
  createRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
  },
  createButton: {
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  createButtonText: { color: "#fff", fontWeight: "600" },
  disabled: { opacity: 0.5 },
  loading: { marginTop: 24 },
  error: { color: "#b91c1c", marginBottom: 12 },
  list: { paddingVertical: 8 },
  emptyList: { flexGrow: 1, justifyContent: "center" },
  empty: { color: "#6b7280", textAlign: "center" },
  deckItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  deckLink: { flex: 1, paddingVertical: 4 },
  deckTitle: { fontSize: 16, fontWeight: "600", color: "#111827" },
  deckMeta: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  deleteButton: { paddingHorizontal: 10, paddingVertical: 8 },
  deleteText: { color: "#b91c1c", fontWeight: "500" },
});
