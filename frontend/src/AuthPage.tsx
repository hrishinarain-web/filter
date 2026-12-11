
import { useState } from "react";
import api from "./api";
import "./AuthPage.css";
import jdLogo from "./assets/jd_logo.png";

interface AuthPageProps {
  onAuthenticated: () => void;
}

function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isRegister) {
        await api.post("/auth/register/", {
          username,
          email,
          password,
        });
      }

      await api.post("/auth/login/", {
        username,
        password,
      });

      onAuthenticated();
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
            <img className="auth-brand-logo" src={jdLogo} alt="" />
            <span>Resume Filter</span>
        </div>

        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>

        <p className="auth-subtitle">
          {isRegister
            ? "Create an account to start managing your candidates."
            : "Sign in to manage your applications and find candidates."}
        </p>

        <button
          type="button"
          className="google-button"
          onClick={() => {
            window.location.href =
              "http://localhost:8000/api/auth/google/";
          }}
        >
          <span className="google-mark">G</span>
          Continue with Google
        </button>

        <div className="auth-divider">
          <span>or continue with email</span>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter your username"
            autoComplete="username"
            required
          />

          {isRegister && (
            <>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            </>
          )}

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete={
              isRegister ? "new-password" : "current-password"
            }
            required
            minLength={isRegister ? 8 : undefined}
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthPage;
