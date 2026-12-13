import { useState } from "react";
import "./App.css";

const menuItems = [
  { name: "Dashboard", icon: "🏠" },
  { name: "My Courses", icon: "📚" },
  { name: "Assignments", icon: "📝" },
  { name: "Announcements", icon: "📢" },
  { name: "Profile", icon: "👤" },
];

const courses = [
  { code: "CSC 201", title: "Data Structures", lecturer: "Dr. Okoro" },
  { code: "MTH 202", title: "Linear Algebra", lecturer: "Prof. Adeyemi" },
  { code: "GST 211", title: "Entrepreneurship", lecturer: "Mrs. Bello" },
  { code: "CSC 205", title: "Web Development", lecturer: "Mr. Musa" },
];

const announcements = [
  { id: 1, title: "Mid-semester tests begin Monday", date: "Dec 15" },
  { id: 2, title: "Library closes early on Friday", date: "Dec 18" },
  { id: 3, title: "Course registration deadline", date: "Dec 20" },
];

const weeks = ["W1", "W2", "W3", "W4", "W5"];
const days = 14;
const level = (r, c) => (r * 7 + c * 3 + r * c) % 4;

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");

  const addTask = () => {
    if (!text.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: text, done: false }]);
    setText("");
  };

  const toggleTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const pending = tasks.filter((t) => !t.done).length;

  return (
    <div className="dashboard">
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
        <p className="subtitle">
          {activePage === "Dashboard"
            ? "Your campus, all in one place."
            : `Welcome to ${activePage}.`}
        </p>

        {activePage === "Dashboard" && (
          <>
            <section className="overview">
              <div className="card">
                <h3>My Courses</h3>
                <p className="big-number">{courses.length}</p>
                <span className="sub">This semester</span>
              </div>
              <div className="card">
                <h3>Assignments</h3>
                <p className="big-number">{pending}</p>
                <span className="sub">Pending</span>
              </div>
              <div className="card">
                <h3>Announcements</h3>
                <p className="big-number">{announcements.length}</p>
                <span className="sub">New</span>
              </div>
              <div className="card">
                <h3>GPA</h3>
                <p className="big-number">3.78</p>
                <span className="sub">Current</span>
              </div>
            </section>

            <section className="card heatmap-card">
              <h3>Weekly Engagement</h3>
              <div className="heatmap">
                {weeks.map((w, r) => (
                  <div className="heat-row" key={w}>
                    <span className="heat-label">{w}</span>
                    {Array.from({ length: days }, (_, c) => (
                      <div key={c} className={`heat-cell l${level(r, c)}`} />
                    ))}
                  </div>
                ))}
              </div>
              <div className="legend">
                <span>Low</span>
                <div className="heat-cell l0" />
                <div className="heat-cell l1" />
                <div className="heat-cell l2" />
                <div className="heat-cell l3" />
                <span>Best</span>
              </div>
            </section>
          </>
        )}

        {activePage === "My Courses" && (
          <section className="list">
            {courses.map((c) => (
              <div className="card" key={c.code}>
                <h3>
                  {c.code}: {c.title}
                </h3>
                <span className="sub">{c.lecturer}</span>
              </div>
            ))}
          </section>
        )}

        {activePage === "Assignments" && (
          <section className="list">
            <div className="add-row">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
                placeholder="New assignment"
              />
              <button className="btn" onClick={addTask}>
                Add
              </button>
            </div>

            {tasks.length === 0 && (
              <p className="sub">No assignments yet. Add one above.</p>
            )}

            {tasks.map((t) => (
              <div className="card task" key={t.id}>
                <span className={t.done ? "done" : ""}>{t.title}</span>
                <div className="task-actions">
                  <button
                    className="btn small"
                    onClick={() => toggleTask(t.id)}
                  >
                    {t.done ? "Undo" : "Done"}
                  </button>
                  <button
                    className="btn small danger"
                    onClick={() => deleteTask(t.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {activePage === "Announcements" && (
          <section className="list">
            {announcements.map((a) => (
              <div className="card" key={a.id}>
                <h3>{a.title}</h3>
                <span className="sub">{a.date}</span>
              </div>
            ))}
          </section>
        )}

        {activePage === "Profile" && (
          <section className="card">
            <h3>Victor Alfred</h3>
            <span className="sub">Computer Science, 200 Level</span>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
