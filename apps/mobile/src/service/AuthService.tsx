import {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
} from "../types/types";
import Constants from "expo-constants";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  Constants.expoConfig?.extra?.API_URL ||
  "http://localhost:5000";

async function getErrorMessage(response: Response, fallback: string) {
  try {
    const body = await response.json();
    return body.error || body.message || fallback;
  } catch {
    return fallback;
  }
}

class AuthService {
  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, "Registration failed"));
    }

    return response.json();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, "Login failed"));
    }

    return response.json();
  }

  // Helper method for making authenticated requests
  async fetchWithAuth(
    url: string,
    token: string,
    options: RequestInit = {},
  ): Promise<Response> {
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
  }

  async listDecks(token: string) {
    const response = await this.fetchWithAuth(`${API_BASE_URL}/decks`, token);
    if (!response.ok)
      throw new Error(await getErrorMessage(response, "Failed to load decks"));
    const body = await response.json();
    return Array.isArray(body.items) ? body.items : [];
  }

  async createDeck(token: string, title: string) {
    const response = await this.fetchWithAuth(`${API_BASE_URL}/decks`, token, {
      method: "POST",
      body: JSON.stringify({ title }),
    });
    if (!response.ok)
      throw new Error(await getErrorMessage(response, "Failed to create deck"));
    return response.json();
  }

  async deleteDeck(token: string, deckId: string) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/decks/${deckId}`,
      token,
      {
        method: "DELETE",
      },
    );
    if (!response.ok)
      throw new Error(await getErrorMessage(response, "Failed to delete deck"));
  }

  async listCards(token: string, deckId: string) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/cards/${deckId}`,
      token,
    );
    if (!response.ok)
      throw new Error(await getErrorMessage(response, "Failed to load cards"));
    const body = await response.json();
    return Array.isArray(body) ? body : [];
  }

  async getOverview(token: string) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/stats/overview`,
      token,
    );
    if (!response.ok)
      throw new Error(
        await getErrorMessage(response, "Failed to load study stats"),
      );
    return response.json();
  }
}

export const authService = new AuthService();
