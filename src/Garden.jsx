import { useState, useEffect } from "react";
import "./Garden.css";
import LotusCursor from "./LotusCursor";

const API_URL = "http://localhost:5000/api/garden";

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

    document.querySelector(".garden-layout")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  const done = data.tasks.filter((x) => x.done).length;

  return (
    <div className="she-garden">
      <LotusCursor /> 
      <div className="garden-intro">
        <p className="garden-kicker">05 / YOUR ENCHANTED JOURNAL</p>
        <h1>A little book of <em>you.</em></h1>
        <p>A magical place to gather your thoughts, keep little memories, and write the stories of your days.</p>

        <label>
          Your name
          <input
            maxLength={50}
            value={data.name}
            placeholder="What should we call you?"
            onChange={updateName}
            onBlur={saveName}
            disabled={loading}
          />
        </label>
      </div>

      <div className="garden-stats">
        <div>
          <small>WELCOME TO YOUR JOURNAL</small>
          <h2>{data.name || "Creative soul"}</h2>
        </div>

        <div>
          <strong>{data.entries.length}</strong>
          <small>Pages written</small>
        </div>

        <div>
          <strong>{done}/{data.tasks.length}</strong>
          <small>Tasks completed</small>
        </div>
      </div>

      <div className="garden-shortcuts">
        <a href="#garden-write">Write a page ↗</a>
        <a href="#garden-planner">Plan a task ↗</a>
        <a href="#garden-collection">Past entries ↗</a>
      </div>

      <div className="garden-layout">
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
            {editing ? "Save changes" : "Plant my idea"} ↗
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
        </form>

        <div id="garden-planner" className="garden-card">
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
        </div>
      </div>

      <div id="garden-collection" className="garden-collection">
        <p className="garden-kicker">03 / YOUR BLOOM COLLECTION</p>
        <h2>Things you've grown.</h2>

        {!data.entries.length && (
          <p>Your first thought is waiting to bloom.</p>
        )}

        <div className="garden-entry-grid">
          {data.entries.map((entry) => (
            <article
              key={entry.id}
              className="garden-entry"
              style={{ "--petal": entry.color }}
            >
              <span className="garden-flower" aria-hidden="true">✿</span>

              <small>
                {entry.mood} · {new Date(entry.date).toLocaleDateString()}
              </small>

              <h3>{entry.title}</h3>
              <p>{entry.text}</p>

              <div className="garden-options">
                <button type="button" onClick={() => startEditing(entry)}>
                  Edit
                </button>

                <button type="button" onClick={() => deleteIdea(entry.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <p role="status" className="garden-status">
        {notice}
      </p>

      <small>
        Your ideas and tasks are saved in your garden database. Avoid storing sensitive information.
      </small>
    </div>
  );
}
