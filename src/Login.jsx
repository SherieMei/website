
import { useState } from "react";
import LanternSky from "./LanternSky";

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    const savedAccount = JSON.parse(
      localStorage.getItem("she-account") || "null"
    );

    if (mode === "signup") {
      if (password.length < 6) {
        setMessage("Your password must have at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Your passwords do not match.");
        return;
      }

      const account = {
        name,
        email: email.toLowerCase(),
        password,
      };

      localStorage.setItem("she-account", JSON.stringify(account));
      setMessage("Your account has been created!");

      onLogin();
      return;
    }

    if (!savedAccount) {
      setMessage("No account found. Please create an account first.");
      return;
    }

    if (
      email.toLowerCase() !== savedAccount.email ||
      password !== savedAccount.password
    ) {
      setMessage("Incorrect email or password.");
      return;
    }

    onLogin();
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
      {/* YouTube cinematic background */}

<aside className="tower-view" aria-label="Rapunzel's tower overlooking the valley at dusk">
        <LanternSky />
        <div className="tower-caption"><span className="eyebrow">Rapunzel’s valley</span><p>Beyond the <em>tower.</em></p></div>
      </aside>
      <div className="login-content">
        <div className="wordmark"><span aria-hidden="true">☼</span> SHE.</div>
        <div className="login-card">
          <p className="eyebrow">The tower journal</p>
          <h1>
            {mode === "login" ? (
              <>Welcome <em>back.</em></>
            ) : (
              <>Create your <em>space.</em></>
            )}
          </h1>

          <p className="login-description">
            {mode === "login"
              ? "Your journal is waiting by the tower window."
              : "Make a place for your stories in Rapunzel’s valley."}
          </p>

          <form onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="login-field">
                <label htmlFor="login-name">YOUR NAME</label>
                <input id="login-name"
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
              <input id="login-email"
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
                <input id="login-password"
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
                <label htmlFor="login-confirm-password">CONFIRM PASSWORD</label>
                <input id="login-confirm-password"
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

            <button type="submit" className="login-submit">
              {mode === "login" ? "Enter SHE" : "Create Account"} <span>↗</span>
            </button>
          </form>

          <div className="login-switch">
            {mode === "login" ? (
              <>
                Don't have an account?
                <button onClick={() => changeMode("signup")}>
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?
                <button onClick={() => changeMode("login")}>
                  Log in
                </button>
              </>
            )}
          </div>
        </div>


      </div>
    </div>
  );
}

export default Login;
