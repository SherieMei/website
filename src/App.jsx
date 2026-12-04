import { lazy, Suspense, useState, useRef } from "react";
import "./RapunzelTheme.css";
import Garden from "./Garden";
import Login from "./Login";
import LanternSky from "./LanternSky";

const ThreeDScene = lazy(() => import("./ThreeDScene"));

const panels = {
  garden: {
    number: "05",
  },

  discover: {
    number: "01",
    eyebrow: "THE SHE EXPERIENCE",
    title: "A little bit of everything.",
    description:
      "Explore the different things that make this space special. Curiosity is always welcome here.",
    cards: [
      {
        number: "01",
        title: "Create",
        description:
          "Turn your thoughts, imagination, and ideas into something uniquely yours.",
        symbol: "✳",
      },
      {
        number: "02",
        title: "Explore",
        description:
          "Wander through new experiences, discover inspiration, and see things differently.",
        symbol: "✧",
      },
      {
        number: "03",
        title: "Imagine",
        description:
          "Let your creativity grow without limits. There is always room for something new.",
        symbol: "♡",
      },
    ],
  },

  about: {
    number: "02",
    eyebrow: "GET TO KNOW US",
    title: "Not just a website. A little universe.",
    description:
      "SHE is a space for creativity, inspiration, and discovery. A place where colors, ideas, and experiences come together to create something memorable.",
    extra:
      "Take your time, explore around, and make this little corner of the internet your own.",
  },

  contact: {
    number: "03",
    eyebrow: "THE NEXT LITTLE THING",
    title: "Have something in mind?",
    description:
      "Every idea starts somewhere. Let's make room for something wonderful.",
  },

  office: {
    number: "04",
    eyebrow: "YOUR CREATIVE WORKSPACE",
    title: "A space to make things happen.",
    description:
      "Write your ideas, organize your thoughts, and bring your presentations to life with Microsoft Office.",
  },
};

function App() {
  const [activePanel, setActivePanel] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);


  // LOGIN STATE
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("she-authenticated") === "true"
  );

  // LOGIN FUNCTION
  const handleLogin = () => {
    localStorage.setItem("she-authenticated", "true");
    setIsAuthenticated(true);
  };

  // LOGOUT FUNCTION
  const handleLogout = () => {
    localStorage.removeItem("she-authenticated");
    setIsAuthenticated(false);
    setActivePanel("home");
    setMenuOpen(false);
  };

  // MUSIC PLAYER
const audioRef = useRef(null);
const [isMusicPlaying, setIsMusicPlaying] = useState(false);

const toggleMusic = async () => {
  const audio = audioRef.current;

  if (!audio) return;

  if (audio.paused) {
    try {
      await audio.play();
    } catch (error) {
      console.error("Unable to play music:", error);
    }
  } else {
    audio.pause();
  }
};

  // NAVIGATION FUNCTION

  const navigate = (panel) => {
    setActivePanel(panel);
    setMenuOpen(false);
  };

  if (!isAuthenticated) return <Login onLogin={handleLogin} />;

  // WEBSITE HEADER
  const siteHeader = (
    <header className="monet-header">
      <button
        className="monet-logo"
        onClick={() => navigate("home")}
        aria-label="Go to home"
      >
        <span aria-hidden="true">☼</span> SHE.
      </button>

      <button
        className="menu-toggle monet-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav className={`monet-nav ${menuOpen ? "nav-open" : ""}`}>
        {[
          ["home", "Home"],
          ["discover", "Discover"],
          ["about", "Our Space"],
          ["office", "Office"],
          ["garden", "My Journal"],
          ["contact", "Connect"],
        ].map(([panel, label]) => (
          <button
            key={panel}
            className={activePanel === panel ? "nav-active" : ""}
            onClick={() => navigate(panel)}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* LOGOUT BUTTON */}
      <button
        className="monet-logout"
        onClick={handleLogout}
        type="button"
      >
        <span>Log out</span>
        <span className="logout-arrow">↗</span>
      </button>
    </header>
  );

  // MAIN WEBSITE
  return (
    <>
      <audio
        ref={audioRef}
        src="/music/i-see-the-light.mp3"
        loop
        preload="none"
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
      />

      <div className={`kingdom kingdom-${activePanel}`}>
        <LanternSky />
        {siteHeader}
        <main>
          {activePanel === "garden" && <Garden />}
          {activePanel === "home" && (
            <section className="tower-home">
              <div className="home-copy">
                <p className="eyebrow">Rapunzel’s valley</p>
                <h1>Beyond the <em>tower.</em></h1>
                <p>A window onto Rapunzel’s world. Watch dusk settle over the valley, then turn a page and make the story your own.</p>
                <button className="gold-button" onClick={() => navigate("garden")}>Open my journal <span>↗</span></button>
                <button className="song" onClick={toggleMusic} aria-pressed={isMusicPlaying}>{isMusicPlaying ? "Ⅱ  Pause" : "♫  Play"} I See the Light</button>
              </div>
              <figure className="lotus-showcase">
                <Suspense fallback={<div className="three-scene"><span role="status">Loading lotus…</span></div>}>
                  <ThreeDScene />
                </Suspense>
                <figcaption>Glass lotus <span>Drag to rotate</span></figcaption>
              </figure>
              <figure className="valley-film">
                <video controls playsInline preload="metadata" poster="/valley/tower.webp" aria-label="A twilight journey through Rapunzel’s valley" src="/valley/tower.mp4" />
                <figcaption><span>The valley at dusk</span><i>Motion study</i></figcaption>
              </figure>
            </section>
          )}
        {/* OTHER CONTENT PAGES */}
        {activePanel !== "home" && activePanel !== "garden" && (
          <section
            className="content-scene scene-enter"
            key={activePanel}
          >
            {/* DISCOVER */}
            {activePanel === "discover" && (
              <>
                <div className="panel-heading">
                  <p className="panel-eyebrow">
                    01 — THE SHE EXPERIENCE
                  </p>

                  <h1>
                    A little bit of <em>everything.</em>
                  </h1>

                  <p>
                    Explore the different things that make this space
                    special. Curiosity is always welcome here.
                  </p>
                </div>

                <div className="monet-card-grid">
                  {panels.discover.cards.map((card) => (
                    <article
                      className="monet-card"
                      key={card.number}
                    >
                      <div className="card-top">
                        <span>{card.number}</span>
                        <span>{card.symbol}</span>
                      </div>

                      <h2>{card.title}</h2>
                      <p>{card.description}</p>

                      <button onClick={() => navigate("about")}>
                        Discover more ↗
                      </button>
                    </article>
                  ))}
                </div>
              </>
            )}

            {/* ABOUT */}
            {activePanel === "about" && (
              <div className="single-panel">
                <p className="panel-eyebrow">
                  02 — GET TO KNOW US
                </p>

                <h1>
                  Not just a website.
                  <br />
                  A little <em>universe.</em>
                </h1>

                <p>{panels.about.description}</p>
                <p>{panels.about.extra}</p>

                <button
                  className="monet-primary"
                  onClick={() => navigate("contact")}
                >
                  Find your way here ↗
                </button>
              </div>
            )}

            {/* OFFICE */}
            {activePanel === "office" && (
              <>
                <div className="panel-heading">
                  <p className="panel-eyebrow">
                    04 — YOUR CREATIVE WORKSPACE
                  </p>

                  <h1>
                    Make room for <em>ideas.</em>
                  </h1>

                  <p>
                    Your little workspace for writing, organizing,
                    and creating. Choose an application to get started.
                  </p>
                </div>

                <div className="monet-card-grid">
                  <article className="monet-card">
                    <div className="card-top">
                      <span>01</span>
                      <span>✧</span>
                    </div>

                    <h2>Microsoft Word</h2>

                    <p>
                      Write documents, create notes, and work
                      on your ideas.
                    </p>

                    <a
                      className="monet-primary"
                      href="https://www.office.com/launch/word"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Word ↗
                    </a>
                  </article>

                  <article className="monet-card">
                    <div className="card-top">
                      <span>02</span>
                      <span>✳</span>
                    </div>

                    <h2>Microsoft Excel</h2>

                    <p>
                      Organize information, manage spreadsheets,
                      and work with data.
                    </p>

                    <a
                      className="monet-primary"
                      href="https://www.office.com/launch/excel"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Excel ↗
                    </a>
                  </article>

                  <article className="monet-card">
                    <div className="card-top">
                      <span>03</span>
                      <span>♡</span>
                    </div>

                    <h2>Microsoft PowerPoint</h2>

                    <p>
                      Create presentations and bring your
                      stories to life.
                    </p>

                    <a
                      className="monet-primary"
                      href="https://www.office.com/launch/powerpoint"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open PowerPoint ↗
                    </a>
                  </article>
                </div>
              </>
            )}

            {/* CONTACT */}
            {activePanel === "contact" && (
              <div className="single-panel contact-panel">
                <p className="panel-eyebrow">
                  03 — THE NEXT LITTLE THING
                </p>

                <h1>
                  Have something
                  <br />
                  <em>in mind?</em>
                </h1>

                <p>{panels.contact.description}</p>

                                <a
                  className="monet-primary"
                  href="mailto:arcebidoav@gmail.com, sherieidoreta@gmail.com"
                >
                  Let's connect ↗
                </a>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="kingdom-footer"><span>SHE. &nbsp; / &nbsp; The tower journal</span><button onClick={() => navigate("home")}>Back to home ↑</button></footer>
      </div>
    </>
  );
}
export default App;
