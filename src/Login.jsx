
import { useState } from "react";
import "./Login.css";
import LotusCursor from "./LotusCursor";

const API_URL = "http://localhost:5000/api/auth";

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [soundOn, setSoundOn] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (loading) return;

    if (mode === "signup") {
      if (password.length < 8) {
        setMessage("Your password must have at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Your passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint =
        mode === "signup" ? "/register" : "/login";

      const body =
        mode === "signup"
          ? { name, email: email.trim().toLowerCase(), password }
          : { email: email.trim().toLowerCase(), password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Something went wrong.");
        return;
      }

      if (mode === "signup") {
        setMessage("Your account has been created! Please log in.");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        return;
      }

      // Save authentication information after successful login.
      localStorage.setItem("she-token", data.token);
      localStorage.setItem("she-user", JSON.stringify(data.user));
      localStorage.setItem("she-authenticated", "true");

      onLogin(data.user);

    } catch (error) {
      console.error("Authentication error:", error);
      setMessage(
        "Unable to connect to the server. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (newMode) => {
    setMode(newMode);
    setMessage("");
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="login-page">
      <LotusCursor />

      <video
        className="login-video"
        src="/login/background.mp4"
        poster="/login/poster.jpg"
        autoPlay
        muted={!soundOn}
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
      />

      <button
        className="sound-toggle"
        type="button"
        onClick={() => setSoundOn(previous => !previous)}
        aria-label={soundOn ? "Mute sound" : "Turn sound on"}
        title={soundOn ? "Mute sound" : "Turn sound on"}
      >
        {soundOn ? "🔊" : "🔇"}
      </button>

      <div className="water-orb water-orb-one"></div>
      <div className="water-orb water-orb-two"></div>
      <div className="water-orb water-orb-three"></div>

      <div className="login-content">
        <div className="login-brand">
          <span className="login-logo">SHE<span>.</span></span>
          <p>THE FLOATING GARDEN</p>
        </div>

        <div className="login-card">
          <div className="login-card-top">
            <span className="login-eyebrow">
              A LITTLE SPACE TO CREATE
            </span>
            <span className="login-flower">✿</span>
          </div>

          <h1>
            {mode === "login" ? (
              <>Welcome <em>back.</em></>
            ) : (
              <>Create your <em>space.</em></>
            )}
          </h1>

          <p className="login-description">
            {mode === "login"
              ? "Come back to your little world of creativity."
              : "Make an account and let your creativity bloom."}
          </p>

          <form onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="login-field">
                <label htmlFor="login-name">YOUR NAME</label>
                <input
                  id="login-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="login-field">
              <label htmlFor="login-email">EMAIL ADDRESS</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="login-password">PASSWORD</label>
              <div className="password-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div className="login-field">
                <label htmlFor="login-confirm-password">
                  CONFIRM PASSWORD
                </label>
                <input
                  id="login-confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            )}

            {message && (
              <p className="login-message">{message}</p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Enter SHE"
                  : "Create Account"}
              {!loading && <span>↗</span>}
            </button>
          </form>

          <div className="login-switch">
            {mode === "login" ? (
              <>
                Don't have an account?
                <button
                  type="button"
                  onClick={() => changeMode("signup")}
                >
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?
                <button
                  type="button"
                  onClick={() => changeMode("login")}
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </div>

        <p className="login-footer">
          A WORLD OF YOUR OWN <span>✧</span> MADE WITH IMAGINATION
        </p>
      </div>
    </div>
  );
}

export default Login;