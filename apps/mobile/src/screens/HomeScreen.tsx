import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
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

type Overview = {
  dueToday: number;
};

interface HomeScreenProps {
  navigation: any;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { user, token, logout } = useAuth();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    Promise.all([authService.listDecks(token), authService.getOverview(token)])
      .then(([items, stats]) => {
        if (cancelled) return;
        setDecks(items);
        setOverview(stats);
      })
      .catch((cause) => {
        if (!cancelled)
          setError(
            cause instanceof Error
              ? cause.message
              : "Failed to load your study data.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const totalCards = decks.reduce(
    (total, deck) => total + (deck.cardCount ?? 0),
    0,
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.username}!</Text>
          <Text style={styles.subtitle}>Ready to learn?</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.logoutButton}
          onPress={logout}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{decks.length}</Text>
          <Text style={styles.statLabel}>Decks</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalCards}</Text>
          <Text style={styles.statLabel}>Cards</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{overview?.dueToday ?? "—"}</Text>
          <Text style={styles.statLabel}>Due</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Decks</Text>
        {loading ? (
          <ActivityIndicator style={styles.loading} />
        ) : error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : (
          <FlatList
            data={decks}
            renderItem={({ item }) => (
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.deckCard}
                onPress={() =>
                  navigation.navigate("DeckDetail", {
                    deckId: item._id,
                    title: item.title,
                  })
                }
              >
                <View style={styles.deckInfo}>
                  <Text style={styles.deckName}>{item.title}</Text>
                  <Text style={styles.deckStats}>
                    {item.cardCount ?? 0} cards
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item._id}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No decks yet. Create one to get started.
              </Text>
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        style={styles.addButton}
        onPress={() => navigation.navigate("Decks")}
      >
        <Text style={styles.addButtonText}>Manage Decks</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    backgroundColor: "#fff",
  },
  greeting: { fontSize: 24, fontWeight: "bold", color: "#111827" },
  subtitle: { fontSize: 16, color: "#6b7280", marginTop: 4 },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
  },
  logoutText: { color: "#4b5563", fontSize: 14, fontWeight: "600" },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    elevation: 2,
  },
  statNumber: { fontSize: 28, fontWeight: "bold", color: "#4f46e5" },
  statLabel: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  section: { flex: 1, paddingHorizontal: 20, paddingTop: 8 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 16,
  },
  loading: { marginTop: 24 },
  error: { color: "#b91c1c" },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 24 },
  deckCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },
  deckInfo: { flex: 1 },
  deckName: { fontSize: 18, fontWeight: "600", color: "#111827" },
  deckStats: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  addButton: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "#4f46e5",
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 24,
    elevation: 8,
  },
  addButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
