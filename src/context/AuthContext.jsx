import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoRefreshToken,
} from 'amazon-cognito-identity-js';
import { COGNITO_POOLS } from '../config/cognitoPools';

const AuthContext = createContext(null);

function decodeJwtPayload(token) {
  if (!token) return null;
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

function isTokenExpired(token, clockSkewSeconds = 60) {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return true;
  const now = Math.floor(Date.now() / 1000);
  return payload.exp <= now + clockSkewSeconds;
}

function getTokenExpiryMs(token) {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return null;
  return payload.exp * 1000;
}

export function AuthProvider({ children }) {
  const refreshTimeoutRef = useRef(null);
  const refreshInFlightRef = useRef(null);
  const [user, setUser] = useState(null);
  const [poolConfig, setPoolConfig] = useState(null);
  const [cognitoUser, setCognitoUser] = useState(null);
  const [tokens, setTokens] = useState({
    idToken: null,
    accessToken: null,
    refreshToken: null,
  });

  const refreshTokens = useCallback((activeUser, refreshTokenValue) => {
    if (refreshInFlightRef.current) {
      return refreshInFlightRef.current;
    }

    const refreshPromise = new Promise((resolve, reject) => {
      if (!activeUser || !refreshTokenValue) {
        reject(new Error('No refresh token available. Please sign in again.'));
        return;
      }

      const refreshToken = new CognitoRefreshToken({
        RefreshToken: refreshTokenValue,
      });

      activeUser.refreshSession(refreshToken, (err, session) => {
        if (err) {
          reject(err);
          return;
        }

        const nextTokens = {
          idToken: session.getIdToken().getJwtToken(),
          accessToken: session.getAccessToken().getJwtToken(),
          refreshToken: session.getRefreshToken().getToken() ?? refreshTokenValue,
        };
        setTokens(nextTokens);
        resolve(nextTokens);
      });
    });

    refreshInFlightRef.current = refreshPromise;
    refreshPromise.finally(() => {
      refreshInFlightRef.current = null;
    });

    return refreshPromise;
  }, []);

  const getValidAccessToken = useCallback(async () => {
    if (tokens.accessToken && !isTokenExpired(tokens.accessToken)) {
      return tokens.accessToken;
    }

    if (!cognitoUser || !tokens.refreshToken) {
      throw new Error('No active session. Please sign in again.');
    }

    const refreshed = await refreshTokens(cognitoUser, tokens.refreshToken);
    return refreshed.accessToken;
  }, [cognitoUser, refreshTokens, tokens.accessToken, tokens.refreshToken]);

  const getValidIdToken = useCallback(async () => {
    if (tokens.idToken && !isTokenExpired(tokens.idToken)) {
      return tokens.idToken;
    }

    if (!cognitoUser || !tokens.refreshToken) {
      throw new Error('No active session. Please sign in again.');
    }

    const refreshed = await refreshTokens(cognitoUser, tokens.refreshToken);
    return refreshed.idToken;
  }, [cognitoUser, refreshTokens, tokens.idToken, tokens.refreshToken]);

  const login = useCallback((selectedPoolValue, username, password) => {
    return new Promise((resolve, reject) => {
      const config = COGNITO_POOLS.find((p) => p.value === selectedPoolValue);
      if (!config) {
        reject(new Error('Unknown pool selected.'));
        return;
      }

      const userPool = new CognitoUserPool({
        UserPoolId: config.userPoolId,
        ClientId: config.clientId,
      });

      const authDetails = new AuthenticationDetails({
        Username: username,
        Password: password,
      });

      const cognitoUser = new CognitoUser({
        Username: username,
        Pool: userPool,
      });

      cognitoUser.authenticateUser(authDetails, {
        onSuccess(session) {
          const nextTokens = {
            idToken: session.getIdToken().getJwtToken(),
            accessToken: session.getAccessToken().getJwtToken(),
            refreshToken: session.getRefreshToken().getToken() ?? null,
          };

          setUser({ username, pool: config.label });
          setPoolConfig(config);
          setCognitoUser(cognitoUser);
          setTokens(nextTokens);
          resolve(session);
        },
        onFailure(err) {
          reject(err);
        },
        newPasswordRequired() {
          reject(new Error('New password required. Please contact your administrator.'));
        },
      });
    });
  }, []);

  const logout = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
    if (cognitoUser) {
      cognitoUser.signOut();
    }
    setUser(null);
    setPoolConfig(null);
    setCognitoUser(null);
    setTokens({ idToken: null, accessToken: null, refreshToken: null });
  }, [cognitoUser]);

  useEffect(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }

    if (!cognitoUser || !tokens.accessToken || !tokens.refreshToken) {
      return undefined;
    }

    const tokenExpiryMs = getTokenExpiryMs(tokens.accessToken);
    if (!tokenExpiryMs) {
      return undefined;
    }

    const refreshLeadTimeMs = 2 * 60 * 1000;
    const now = Date.now();
    const delayMs = Math.max(tokenExpiryMs - now - refreshLeadTimeMs, 5 * 1000);

    refreshTimeoutRef.current = setTimeout(async () => {
      try {
        await refreshTokens(cognitoUser, tokens.refreshToken);
      } catch {
        logout();
      }
    }, delayMs);

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    };
  }, [cognitoUser, logout, refreshTokens, tokens.accessToken, tokens.refreshToken]);

  const value = {
    user,
    poolConfig,
    idToken: tokens.idToken,
    accessToken: tokens.accessToken,
    apiBaseUrl: poolConfig?.apiBaseUrl ?? null,
    login,
    logout,
    getValidIdToken,
    getValidAccessToken,
    isAuthenticated: !!user && !!tokens.accessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
