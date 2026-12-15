import { useState, useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import "./App.css";

const menuItems = [
  { name: "Dashboard", icon: "🏠" },
  { name: "Assignments", icon: "📝" },
  { name: "Courses", icon: "📚" },
  { name: "Calendar", icon: "📅" },
  { name: "Profile", icon: "👤" },
];

const filters = [
  { key: "all", label: "All" },
  { key: "urgent", label: "🔴 Urgent" },
  { key: "soon", label: "🟡 Soon" },
  { key: "later", label: "🟢 Later" },
  { key: "completed", label: "✓ Completed" },
];

const pad = (n) => String(n).padStart(2, "0");
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const getTodayKey = () => {
  const n = new Date();
  return toKey(n.getFullYear(), n.getMonth(), n.getDate());
};

const daysLeft = (due) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((new Date(due + "T00:00:00") - now) / 86400000);
};

const urgency = (t) => {
  if (t.done) return "completed";
  if (!t.due) return "later";
  const d = daysLeft(t.due);
  if (d <= 1) return "urgent";
  if (d <= 7) return "soon";
  return "later";
};

const dueLabel = (t) => {
  if (!t.due) return "No due date";
  if (t.done) return `Due ${t.due}`;
  const d = daysLeft(t.due);
  if (d < 0) return `Overdue by ${-d} day${d === -1 ? "" : "s"}`;
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `${d} days left`;
};

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value]);
  return [value, setValue];
}

function Calendar({ tasks }) {
  const now = new Date();
  const [cursor, setCursor] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );
  const [selected, setSelected] = useState(getTodayKey());

  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const firstDay = new Date(y, m, 1).getDay();
  const total = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(d);

  const monthName = cursor.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
  const todayKey = getTodayKey();
  const onDay = tasks.filter((t) => t.due === selected);

  return (
    <section>
      <div className="card">
        <div className="cal-head">
          <button
            className="btn small"
            onClick={() => setCursor(new Date(y, m - 1, 1))}
          >
            ‹
          </button>
          <h3>{monthName}</h3>
          <button
            className="btn small"
            onClick={() => setCursor(new Date(y, m + 1, 1))}
          >
            ›
          </button>
        </div>

        <div className="cal-grid">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div key={i} className="cal-weekday">
              {d}
            </div>
          ))}
          {cells.map((d, i) => {
            if (!d) return <div key={i} className="cal-empty" />;
            const key = toKey(y, m, d);
            const dayTasks = tasks.filter((t) => t.due === key);
            const hasPending = dayTasks.some((t) => !t.done);
            return (
              <button
                key={i}
                className={
                  "cal-cell" +
                  (key === selected ? " selected" : "") +
                  (key === todayKey ? " today" : "")
                }
                onClick={() => setSelected(key)}
              >
                {d}
                {dayTasks.length > 0 && (
                  <span className={"dot" + (hasPending ? "" : " ok")} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <h2 className="section-title">Deadlines on {selected}</h2>
      <div className="list">
        {onDay.length === 0 && <p className="sub">Nothing due on this day.</p>}
        {onDay.map((t) => (
          <div className={"card task " + urgency(t)} key={t.id}>
            <div className="task-info">
              <span className={t.done ? "done" : ""}>{t.title}</span>
              <div className="meta">
                <span className="tag">{t.course || "General"}</span>
                <span className="sub">{dueLabel(t)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [tasks, setTasks] = useStored("tasks", []);
  const [courses, setCourses] = useStored("courses", []);
  const [profile, setProfile] = useStored("profile", {
    name: "",
    department: "",
    level: "",
  });
  const [theme, setTheme] = useStored("theme", "dark");

  const [text, setText] = useState("");
  const [course, setCourse] = useState("General");
  const [due, setDue] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");

  const [cCode, setCCode] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cLecturer, setCLecturer] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const saveTask = () => {
    if (!text.trim() || !due) return;
    if (editingId) {
      setTasks(
        tasks.map((t) =>
          t.id === editingId ? { ...t, title: text.trim(), course, due } : t,
        ),
      );
      setEditingId(null);
    } else {
      setTasks([
        ...tasks,
        { id: Date.now(), title: text.trim(), course, due, done: false },
      ]);
    }
    setText("");
    setDue("");
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setText(t.title);
    setCourse(t.course || "General");
    setDue(t.due || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setText("");
    setDue("");
  };

  const toggleTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id) => {
    if (id === editingId) cancelEdit();
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const addCourse = () => {
    if (!cCode.trim() || !cTitle.trim()) return;
    setCourses([
      ...courses,
      {
        id: Date.now(),
        code: cCode.trim().toUpperCase(),
        title: cTitle.trim(),
        lecturer: cLecturer.trim(),
      },
    ]);
    setCCode("");
    setCTitle("");
    setCLecturer("");
  };

  const deleteCourse = (id) => setCourses(courses.filter((c) => c.id !== id));

  const sorted = [...tasks].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      (a.due || "9999").localeCompare(b.due || "9999"),
  );
  const visible = sorted.filter((t) =>
    filter === "all" ? true : urgency(t) === filter,
  );

  const pending = tasks.filter((t) => !t.done).length;
  const urgent = tasks.filter((t) => urgency(t) === "urgent").length;
  const completed = tasks.filter((t) => t.done).length;
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  const upcoming = sorted.filter((t) => !t.done).slice(0, 5);

  const renderTask = (t, full) => (
    <div className={"card task " + urgency(t)} key={t.id}>
      <div className="task-main">
        {full && (
          <button
            className={"check" + (t.done ? " checked" : "")}
            onClick={() => toggleTask(t.id)}
            aria-label="Mark done"
          >
            {t.done ? "✓" : ""}
          </button>
        )}
        <div className="task-info">
          <span className={t.done ? "done" : ""}>{t.title}</span>
          <div className="meta">
            <span className="tag">{t.course || "General"}</span>
            <span className="sub">{dueLabel(t)}</span>
            {!t.done && (
              <span className={"badge " + urgency(t)}>{urgency(t)}</span>
            )}
          </div>
        </div>
      </div>
      {full && (
        <div className="task-actions">
          <button className="btn small" onClick={() => startEdit(t)}>
            Edit
          </button>
          <button className="btn small danger" onClick={() => deleteTask(t.id)}>
            Delete
          </button>
        </div>
      )}
    </div>
  );

  const subtitles = {
    Dashboard: profile.name
      ? `Hi ${profile.name}, here is where you stand.`
      : "Your assignments and deadlines at a glance.",
    Assignments: "Add, edit and track your assignments.",
    Courses: "Manage your courses, codes and lecturers.",
    Calendar: "See every deadline on the calendar.",
    Profile: "Your details and appearance.",
  };

  return (
    <div className="dashboard">
      <Analytics />
      <aside className="sidebar">
        <h2>CampusHub</h2>
        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={activePage === item.name ? "active" : ""}
              onClick={() => setActivePage(item.name)}
            >
              <span className="icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <h1>{activePage}</h1>
        <p className="subtitle">{subtitles[activePage]}</p>

        {activePage === "Dashboard" && (
          <>
            <section className="overview">
              <div className="card">
                <h3>Courses</h3>
                <p className="big-number">{courses.length}</p>
                <span className="sub">Registered</span>
              </div>
              <div className="card">
                <h3>Pending</h3>
                <p className="big-number">{pending}</p>
                <span className="sub">Assignments</span>
              </div>
              <div className="card">
                <h3>Urgent</h3>
                <p className={"big-number" + (urgent > 0 ? " red" : "")}>
                  {urgent}
                </p>
                <span className="sub">Due within 1 day</span>
              </div>
              <div className="card">
                <h3>Completed</h3>
                <p className="big-number">{completed}</p>
                <span className="sub">{percent}% done</span>
              </div>
            </section>

            <div className="card progress-card">
              <h3>Overall progress</h3>
              <div className="progress">
                <div className="bar" style={{ width: percent + "%" }} />
              </div>
            </div>

            <h2 className="section-title">Upcoming deadlines</h2>
            <section className="list">
              {upcoming.length === 0 && (
                <p className="sub">
                  Nothing pending. Add an assignment on the Assignments page.
                </p>
              )}
              {upcoming.map((t) => renderTask(t, false))}
            </section>
          </>
        )}

        {activePage === "Assignments" && (
          <section className="list">
            <div className="card form-card">
              <h3>{editingId ? "Edit assignment" : "Add new assignment"}</h3>
              <div className="add-row">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Assignment title"
                />
              </div>
              <div className="add-row">
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                >
                  <option value="General">General</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
                <button className="btn" onClick={saveTask}>
                  {editingId ? "Save" : "Add"}
                </button>
                {editingId && (
                  <button className="btn danger" onClick={cancelEdit}>
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div className="filters">
              {filters.map((f) => (
                <button
                  key={f.key}
                  className={"chip" + (filter === f.key ? " active" : "")}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {visible.length === 0 && (
              <p className="sub">
                {tasks.length === 0
                  ? "No assignments yet. Add your first one above."
                  : "No assignments in this filter."}
              </p>
            )}
            {visible.map((t) => renderTask(t, true))}
          </section>
        )}

        {activePage === "Courses" && (
          <section className="list">
            <div className="card form-card">
              <h3>Add a course</h3>
              <div className="add-row">
                <input
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                  placeholder="Course code (e.g. CSC 201)"
                />
                <input
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  placeholder="Course title"
                />
              </div>
              <div className="add-row">
                <input
                  value={cLecturer}
                  onChange={(e) => setCLecturer(e.target.value)}
                  placeholder="Lecturer"
                />
                <button className="btn" onClick={addCourse}>
                  Add course
                </button>
              </div>
            </div>

            {courses.length === 0 && (
              <p className="sub">No courses yet. Add your first one above.</p>
            )}
            {courses.map((c) => {
              const count = tasks.filter(
                (t) => t.course === c.code && !t.done,
              ).length;
              return (
                <div className="card task" key={c.id}>
                  <div className="task-info">
                    <span>
                      {c.code}: {c.title}
                    </span>
                    <div className="meta">
                      <span className="sub">
                        {c.lecturer || "No lecturer"} · {count} pending
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn small danger"
                    onClick={() => deleteCourse(c.id)}
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {activePage === "Calendar" && <Calendar tasks={tasks} />}

        {activePage === "Profile" && (
          <section className="list">
            <div className="card form-card">
              <h3>Student profile</h3>
              <div className="add-row">
                <input
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  placeholder="Your name"
                />
              </div>
              <div className="add-row">
                <input
                  value={profile.department}
                  onChange={(e) =>
                    setProfile({ ...profile, department: e.target.value })
                  }
                  placeholder="Department"
                />
                <input
                  value={profile.level}
                  onChange={(e) =>
                    setProfile({ ...profile, level: e.target.value })
                  }
                  placeholder="Level (e.g. 200)"
                />
              </div>
            </div>

            <div className="card task">
              <div className="task-info">
                <span>Appearance</span>
                <div className="meta">
                  <span className="sub">Currently {theme} mode</span>
                </div>
              </div>
              <button
                className="btn"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                Switch to {theme === "dark" ? "light" : "dark"}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
