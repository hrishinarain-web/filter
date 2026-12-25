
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
        await api.post(`${import.meta.env.VITE_API_BASE_URL}/auth/register/`, {
          username,
          email,
          password,
        });
      }

      await api.post(`${import.meta.env.VITE_API_BASE_URL}/auth/login/`, {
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
            <img
                className="auth-brand-logo"
                src={jdLogo}
                alt="JD Logo"
            />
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
              `${import.meta.env.VITE_API_BASE_URL}/api/auth/google/`;
          }}
        >
          <svg
            className="google-mark"
            viewBox="0 0 48 48"
            aria-hidden="true"
            >
            <path
                fill="#4285F4"
                d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15z"
            />
            <path
                fill="#34A853"
                d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"
            />
            <path
                fill="#FBBC05"
                d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3z"
            />
            <path
                fill="#EA4335"
                d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3c1.6-4.8 6.1-8.3 11.4-8.3z"
            />
            </svg>

          Continue with Google
        </button>

        {/* <div className="auth-divider">
          <span>or continue with email</span>
        </div> */}

        {/* <form onSubmit={handleSubmit}>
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
        </form> */}

        {/* <p className="auth-switch">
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
        </p> */}
      </div>
    </div>
  );
}

export default AuthPage;
