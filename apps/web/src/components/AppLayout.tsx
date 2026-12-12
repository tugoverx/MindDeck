import Link from "next/link";
import { useRouter } from "next/router";
import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { ThemeToggle } from "./ThemeToggle";

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const initials =
    user?.username?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "?";

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <Link className="brand" href="/decks" aria-label="MindDeck decks">
            <span className="brand-mark" aria-hidden="true">
              M
            </span>
            <span>minddeck</span>
          </Link>

          <div className="header-actions">
            {user && (
              <>
                <nav className="app-nav" aria-label="Main navigation">
                  <Link
                    className="nav-link"
                    href="/decks"
                    aria-current={router.pathname.startsWith("/decks") ? "page" : undefined}
                  >
                    My decks
                  </Link>
                  <Link
                    className="nav-link"
                    href="/ai"
                    aria-current={router.pathname === "/ai" ? "page" : undefined}
                  >
                    AI studio
                  </Link>
                </nav>
                <div className="user-controls">
                  <span className="user-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <span className="user-meta">
                    <strong>{user.username || "User"}</strong>
                    <span title={user.email}>{user.email}</span>
                  </span>
                  <button
                    className="btn btn-ghost btn-small"
                    type="button"
                    onClick={logout}
                  >
                    Log out
                  </button>
                </div>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="app-content">{children}</div>

      <footer className="app-footer">A little progress, remembered.</footer>
    </div>
  );
}
