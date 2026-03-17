import { createContext, useContext, useState, useCallback } from 'react';
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
} from 'amazon-cognito-identity-js';
import { COGNITO_POOLS } from '../config/cognitoPools';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [poolConfig, setPoolConfig] = useState(null);
  const [idToken, setIdToken] = useState(null);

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
          const token = session.getIdToken().getJwtToken();
          setUser({ username, pool: config.label });
          setPoolConfig(config);
          setIdToken(token);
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
    setUser(null);
    setPoolConfig(null);
    setIdToken(null);
  }, []);

  const value = {
    user,
    poolConfig,
    idToken,
    apiBaseUrl: poolConfig?.apiBaseUrl ?? null,
    login,
    logout,
    isAuthenticated: !!user,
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
