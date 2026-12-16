import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser } from "../../services/auth";

const AuthContext = createContext(null);

// Display-only details from the token, used until /me answers so a refresh
// does not make the avatar disappear. The server still verifies every request.
function userFromToken(token) {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;

    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(normalized));

    return payload?.nickname ? { nickname: payload.nickname } : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const storedToken = localStorage.getItem("token");
    return storedToken ? userFromToken(storedToken) : null;
  });
  const [isUserLoading, setIsUserLoading] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );

  // Refresh the session on load (and whenever the token changes) so the header
  // knows who is signed in even after a page reload.
  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    getCurrentUser(token)
      .then((response) => {
        if (!cancelled) setUser(response?.data ?? null);
      })
      .catch((error) => {
        if (cancelled) return;

        // The token is no longer valid (expired, deleted account, ...).
        if (error?.status === 401 || error?.status === 403) {
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsUserLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  function login(newToken, nextUser = null) {
    localStorage.setItem("token", newToken);
    setUser(nextUser ?? userFromToken(newToken));
    setIsUserLoading(true);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setIsUserLoading(false);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        isUserLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
