import { useState } from 'react';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Message } from 'primereact/message';
import { useAuth } from '../context/AuthContext';
import { COGNITO_POOLS } from '../config/cognitoPools';

export default function LoginPage() {
  const { login } = useAuth();

  const [selectedPool, setSelectedPool] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedPool) {
      setError('Please select a Cognito pool.');
      return;
    }
    if (!username.trim()) {
      setError('Please enter your username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      await login(selectedPool, username.trim(), password);
    } catch (err) {
      setError(err.message ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Card className="login-card" title="Lead Clearer">
        <p className="login-subtitle">Sign in to your account</p>

        <form onSubmit={handleLogin} noValidate>
          <div className="form-field">
            <label htmlFor="pool-select">Environment</label>
            <Dropdown
              id="pool-select"
              value={selectedPool}
              options={COGNITO_POOLS}
              onChange={(e) => setSelectedPool(e.value)}
              optionLabel="label"
              optionValue="value"
              placeholder="Select an environment"
              className="w-full"
            />
          </div>

          <div className="form-field">
            <label htmlFor="username">Username</label>
            <InputText
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full"
              autoComplete="username"
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <Password
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full"
              feedback={false}
              toggleMask
              inputClassName="w-full"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="form-field">
              <Message severity="error" text={error} className="w-full" />
            </div>
          )}

          <Button
            type="submit"
            label="Sign In"
            icon="pi pi-sign-in"
            loading={loading}
            className="w-full login-btn"
          />
        </form>
      </Card>
    </div>
  );
}
