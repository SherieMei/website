import { useState, useEffect } from "react";



const API_URL = import.meta.env.VITE_GARDEN_API_URL;

const moods = ["Inspired", "Calm", "Dreamy", "Focused", "Tired"];
const colors = ["#d9b8e8", "#f3b9c9", "#b4d9cc", "#b8d9ef", "#f1d69b"];

const empty = { name: "", entries: [], tasks: [] };

function formatGarden(garden) {
  return {
    name: garden.name || "",
    entries: (garden.ideas || []).map((idea) => ({
      id: idea._id,
      title: idea.title,
      text: idea.content,
      mood: idea.mood,
      color: idea.color || colors[0],
      date: idea.createdAt
    })),
    tasks: (garden.tasks || []).map((task) => ({
      id: task._id,
      text: task.text,
      done: task.completed,
      date: task.createdAt
    }))
  };
}

async function apiRequest(endpoint = "", method = "GET", body = null) {
  if (!API_URL) {
    const key = "she-tower-journal";
    const garden = JSON.parse(localStorage.getItem(key) || '{"name":"","ideas":[],"tasks":[]}');
    if (method !== "GET") {
      const [, section, id] = endpoint.split("/");
      if (section === "name") garden.name = body.name;
      else if (method === "POST") garden[section].push({ ...body, _id: crypto.randomUUID(), createdAt: new Date().toISOString() });
      else {
        const index = garden[section].findIndex(item => item._id === id);
        if (index < 0) throw new Error("This item has already been removed.");
        if (method === "DELETE") garden[section].splice(index, 1);
        else Object.assign(garden[section][index], body);
      }
      localStorage.setItem(key, JSON.stringify(garden));
    }
    return { data: garden };
  }
  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

export default function Garden() {
  const [page, setPage] = useState("contents");
  const [data, setData] = useState(empty);
  const [draft, setDraft] = useState({
    title: "",
    text: "",
    mood: "Calm",
    color: colors[0]
  });
  const [editing, setEditing] = useState(null);
  const [task, setTask] = useState("");
  const [notice, setNotice] = useState("Loading your garden...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadGarden() {
      try {
        const result = await apiRequest();
        setData(formatGarden(result.data));
        setNotice("Your journal is ready.");
      } catch (error) {
        setNotice(`Could not open your journal: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }

    loadGarden();
  }, []);

  async function refreshGarden(result) {
    setData(formatGarden(result.data));
  }

  async function updateName(e) {
    const name = e.target.value;
    setData((previous) => ({ ...previous, name }));
  }

  async function saveName() {
    try {
      const result = await apiRequest("/name", "PUT", {
        name: data.name.trim() || "Creative soul"
      });

      await refreshGarden(result);
      setNotice("Journal name saved.");
    } catch (error) {
      setNotice(`Could not save name: ${error.message}`);
    }
  }

  async function submit(e) {
    e.preventDefault();

    if (!draft.title.trim() || !draft.text.trim()) return;

    const body = {
      title: draft.title.trim(),
      content: draft.text.trim(),
      mood: draft.mood,
      color: draft.color
    };

    try {
      const result = editing
        ? await apiRequest(`/ideas/${editing}`, "PUT", body)
        : await apiRequest("/ideas", "POST", body);

      await refreshGarden(result);

      setEditing(null);
      setDraft({
        title: "",
        text: "",
        mood: "Calm",
        color: colors[0]
      });

      setPage(editing || result.data.ideas.at(-1)._id);
      setNotice(editing ? "Your journal page has been updated." : "A new page has been added to your journal!");
    } catch (error) {
      setNotice(`Could not save idea: ${error.message}`);
    }
  }

  async function deleteIdea(id) {
    if (!window.confirm("Remove this journal page?")) return;

    try {
      const result = await apiRequest(`/ideas/${id}`, "DELETE");
      await refreshGarden(result);

      if (editing === id) {
        setEditing(null);
        setDraft({
          title: "",
          text: "",
          mood: "Calm",
          color: colors[0]
        });
      }

      setPage("contents");
      setNotice("Journal page removed.");
    } catch (error) {
      setNotice(`Could not delete idea: ${error.message}`);
    }
  }

  async function addTask(e) {
    e.preventDefault();

    if (!task.trim()) return;

    try {
      const result = await apiRequest("/tasks", "POST", {
        text: task.trim()
      });

      await refreshGarden(result);
      setTask("");
      setNotice("New task added.");
    } catch (error) {
      setNotice(`Could not add task: ${error.message}`);
    }
  }

  async function toggleTask(id, completed) {
    try {
      const result = await apiRequest(`/tasks/${id}`, "PUT", {
        completed
      });

      await refreshGarden(result);
      setNotice("Task updated.");
    } catch (error) {
      setNotice(`Could not update task: ${error.message}`);
    }
  }

  async function deleteTask(id) {
    try {
      const result = await apiRequest(`/tasks/${id}`, "DELETE");
      await refreshGarden(result);
      setNotice("Task deleted.");
    } catch (error) {
      setNotice(`Could not delete task: ${error.message}`);
    }
  }

  function startEditing(entry) {
    setDraft({
      title: entry.title,
      text: entry.text,
      mood: entry.mood,
      color: entry.color
    });

    setEditing(entry.id);

    setPage("write");
  }

  const done = data.tasks.filter((x) => x.done).length;

  const leaves = ["contents", "write", "planner", ...data.entries.map(entry => entry.id)];
  const index = leaves.indexOf(page);
  const entry = data.entries.find(item => item.id === page);
  const seed = [...page].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 7);
  const entryStyle = entry && {
    "--ink": `hsl(${seed % 360} 32% 29%)`, "--petal": entry.color,
    "--angle": (seed % 170) + "deg", "--space": (7 + seed % 11) + "px"
  };

  return (
    <section className="book" aria-label="The tower journal">
      <aside className="book-binding">
        <p className="eyebrow">Rapunzel’s valley</p>
        <h1>The tower <em>journal.</em></h1>
        <nav aria-label="Journal chapters">
          {[["contents","Contents"],["write","Writing desk"],["planner","Day planner"]].map(([key,label]) =>
            <button key={key} aria-current={page === key ? "page" : undefined} onClick={() => setPage(key)}>{label}</button>)}
        </nav>
        <small>{API_URL ? "Saved to your garden database" : "Saved in this browser"}</small>
      </aside>
      <div className="book-paper">
      <div className={`leaf leaf-${entry ? "entry layout-"+seed%3 : page}`} key={page} style={entryStyle || undefined}>
      {page === "contents" && <div className="contents">
        <p className="eyebrow">Bookplate</p><h2>Table of contents</h2>
        <label>This book belongs to<input value={data.name} onChange={updateName} onBlur={saveName} placeholder="Your name" maxLength={50} disabled={loading} /></label>
        {data.entries.length ? <ol>{data.entries.map((item,i) => <li key={item.id}><button onClick={() => setPage(item.id)}>{item.title}<span>{i+4}</span></button></li>)}</ol> :
          <p>Your story begins with a blank page.</p>}
        <button className="garden-action" onClick={() => setPage("write")}>Write a page ↗</button>
      </div>}
      {page === "write" && (
        <form
          id="garden-write"
          className="garden-card"
          onSubmit={submit}
        >
          <p className="garden-kicker">01 / A FRESH PAGE</p>
          <h2>{editing ? "Edit your idea" : "What is on your heart?"}</h2>

          <label>
            Title
            <input
              required
              maxLength={100}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Give this page a title"
            />
          </label>

          <label>
            What's on your mind?
            <textarea
              required
              maxLength={3000}
              rows={5}
              value={draft.text}
              onChange={(e) => setDraft({ ...draft, text: e.target.value })}
              placeholder="Write a memory, a thought, a dream, or anything you want to remember..."
            />
          </label>

          <fieldset>
            <legend>Today's mood</legend>

            <div className="garden-options">
              {moods.map((m) => (
                <button
                  type="button"
                  key={m}
                  aria-pressed={draft.mood === m}
                  onClick={() => setDraft({ ...draft, mood: m })}
                >
                  {m}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Choose a petal color</legend>

            <div className="garden-options">
              {colors.map((c, i) => (
                <button
                  type="button"
                  className="garden-swatch"
                  key={c}
                  style={{ "--swatch": c }}
                  aria-label={["Lavender", "Rose", "Mint", "Sky", "Honey"][i]}
                  aria-pressed={draft.color === c}
                  onClick={() => setDraft({ ...draft, color: c })}
                />
              ))}
            </div>
          </fieldset>

          <button className="garden-action" type="submit">
            {editing ? "Save changes" : "Bind this page"} ↗
          </button>

          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setDraft({
                  title: "",
                  text: "",
                  mood: "Calm",
                  color: colors[0]
                });
              }}
            >
              Cancel edit
            </button>
          )}
        </form>)}

        {page === "planner" && <div id="garden-planner" className="garden-card">
          <p className="garden-kicker">02 / GROW AT YOUR PACE</p>
          <h2>Little things to do</h2>

          <progress
            max={Math.max(1, data.tasks.length)}
            value={done}
          />

          <form className="garden-task-form" onSubmit={addTask}>
            <input
              aria-label="New task"
              maxLength={150}
              placeholder="Add a little goal"
              value={task}
              onChange={(e) => setTask(e.target.value)}
            />

            <button
              className="garden-action"
              type="submit"
              aria-label="Add task"
            >
              Add
            </button>
          </form>

          {data.tasks.map((t) => (
            <div className="garden-task" key={t.id}>
              <label>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => toggleTask(t.id, !t.done)}
                />

                <span
                  style={{
                    textDecoration: t.done ? "line-through" : "none"
                  }}
                >
                  {t.text}
                </span>
              </label>

              <button
                type="button"
                aria-label={`Delete ${t.text}`}
                onClick={() => deleteTask(t.id)}
              >
                ×
              </button>
            </div>
          ))}

          <p className="garden-tip">
            Small steps are still steps. Give yourself room to grow.
          </p>
        </div>}
        {entry && <article className="written-page">
          <div className="printed-flowers" aria-hidden="true">{Array.from({length:9},(_,i) => {
            const n = Math.imul(seed ^ (i + 1), 2654435761) >>> 0;
            return <span key={i} style={{left: (i*12)+"%", top: (n%48)+"%", transform: `rotate(${n%180}deg) scale(${.6+(n%9)/10})`}}>{["✿","✦","❀"][n%3]}</span>;
          })}</div>
          <p className="eyebrow">{new Date(entry.date).toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"})} · {entry.mood}</p>
          <h2>{entry.title}</h2><p className="entry-text">{entry.text}</p>
          <div className="garden-options"><button onClick={() => startEditing(entry)}>Edit page</button><button onClick={() => deleteIdea(entry.id)}>Remove page</button></div>
        </article>}
      </div>
      <nav className="page-turn" aria-label="Turn pages"><button disabled={index<=0} onClick={() => setPage(leaves[index-1])}>← Previous</button><span>{index+1} / {leaves.length}</span><button disabled={index===leaves.length-1} onClick={() => setPage(leaves[index+1])}>Next →</button></nav>
      </div>
      <p role="status" className="garden-status">{notice}</p>
    </section>
  );
}
