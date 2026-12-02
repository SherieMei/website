
import { useState, useRef, useEffect } from "react";
import "./Login.css";

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

const [soundOn, setSoundOn] = useState(false);
const iframeRef = useRef(null);

useEffect(() => {
  const iframe = iframeRef.current;

  if (!iframe) return;

  const sendCommand = (func) => {
    iframe.contentWindow?.postMessage(
      JSON.stringify({
        event: "command",
        func,
        args: [],
      }),
      "*"
    );
  };

  const handleReady = (event) => {
    if (event.source !== iframe.contentWindow) return;

    try {
      const data = JSON.parse(event.data);

      if (data.event === "onReady") {
        sendCommand("unMute");
        setSoundOn(true);
      }
    } catch {
      // Ignore unrelated YouTube messages.
    }
  };

  window.addEventListener("message", handleReady);

  return () => {
    window.removeEventListener("message", handleReady);
  };
}, []);


  const toggleSound = () => {
  const iframe = document.querySelector(".login-video iframe");

  if (!iframe?.contentWindow) return;

  iframe.contentWindow.postMessage(
    JSON.stringify({
      event: "command",
      func: soundOn ? "mute" : "unMute",
      args: [],
    }),
    "*"
  );

  setSoundOn(!soundOn);
};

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

<div className="login-video">
  <iframe
    ref={iframeRef}
src="https://www.youtube.com/embed/ycoY201RTRo?autoplay=1&mute=1&controls=0&loop=1&playlist=ycoY201RTRo&playsinline=1&rel=0&iv_load_policy=3&disablekb=1"    referrerPolicy="strict-origin-when-cross-origin"
  ></iframe>
</div>

<button
  className="sound-toggle"
  type="button"
  onClick={toggleSound}
  aria-label={soundOn ? "Mute sound" : "Turn sound on"}
  title={soundOn ? "Mute sound" : "Turn sound on"}
>
  {soundOn ? "🔊" : "🔇"}
</button>


      {/* Sound toggle */}
      <button
  className="sound-toggle"
  type="button"
  onClick={toggleSound}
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
            <span className="login-eyebrow">A LITTLE SPACE TO CREATE</span>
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
                <label>YOUR NAME</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="login-field">
              <label>EMAIL ADDRESS</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-field">
              <label>PASSWORD</label>
              <div className="password-wrapper">
                <input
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
                <label>CONFIRM PASSWORD</label>
                <input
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

        <p className="login-footer">
          A WORLD OF YOUR OWN <span>✧</span> MADE WITH IMAGINATION
        </p>
      </div>
    </div>
  );
}

export default Login;
