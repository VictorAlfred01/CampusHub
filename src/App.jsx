
import { useState } from 'react';
import './App.css';

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

    const menuItems = [
        "Dashboard",
            "My Courses",
                "Assignments",
                    "Announcements",
                        "Profile"
                          ];

                            return (
                                <div className="dashboard">

                                      <aside className="sidebar">
                                              <h2>CampusHub</h2>
                                                      <nav>
                                                                {menuItems.map((item) => (
                                                                            <button
                                                                                          key={item}
                                                                                                        className={activePage === item ? "active" : ""}
                                                                                                                      onClick={() => setActivePage(item)}
                                                                                                                                  >
                                                                                                                                                {item}
                                                                                                                                                            </button>
                                                                                                                                                                      ))}
                                                                                                                                                                              </nav>
                                                                                                                                                                                    </aside>

                                                                                                                                                                                          <main className="main-content">
                                                                                                                                                                                                  <h1>{activePage}</h1>

                                                                                                                                                                                                          <p>
                                                                                                                                                                                                                    {activePage === "Dashboard"
                                                                                                                                                                                                                                ? "Your campus, all in one place."
                                                                                                                                                                                                                                            : `Welcome to ${activePage}.`}
                                                                                                                                                                                                                                                    </p>

                                                                                                                                                                                                                                                            <section className="overview">
                                                                                                                                                                                                                                                                      {activePage === "Dashboard" && (
                                                                                                                                                                                                                                                                                  <>
                                                                                                                                                                                                                                                                                                <div className="card">
                                                                                                                                                                                                                                                                                                                <h3>My Courses</h3>
                                                                                                                                                                                                                                                                                                                                <p>0 Courses</p>
                                                                                                                                                                                                                                                                                                                                              </div>

                                                                                                                                                                                                                                                                                                                                                            <div className="card">
                                                                                                                                                                                                                                                                                                                                                                            <h3>Assignments</h3>
                                                                                                                                                                                                                                                                                                                                                                                            <p>0 Pending</p>
                                                                                                                                                                                                                                                                                                                                                                                                          </div>

                                                                                                                                                                                                                                                                                                                                                                                                                        <div className="card">
                                                                                                                                                                                                                                                                                                                                                                                                                                        <h3>Announcements</h3>
                                                                                                                                                                                                                                                                                                                                                                                                                                                        <p>Stay updated</p>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                      </div>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  </>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            )}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    </section>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          </main>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              </div>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                );
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                export default App;
