import React from "react";

const projects = [
  {
    number: "01",
    title: "Student Management System",
    type: "Academic project",
    description:
      "A simple application concept for organizing student details and keeping basic academic records in one place.",
    tools: ["HTML", "CSS", "JavaScript"],
  },
  {
    number: "02",
    title: "Personal Portfolio",
    type: "Web development",
    description:
      "A beginner-friendly portfolio website created to practice page structure, styling, and responsive design.",
    tools: ["React", "CSS", "JavaScript"],
  },
  {
    number: "03",
    title: "To-Do List App",
    type: "Practice project",
    description:
      "A small task-list app concept for adding everyday tasks and marking them as completed.",
    tools: ["HTML", "CSS", "JavaScript"],
  },
];

function App() {
  return (
    <div className="site-shell">
      <header className="navbar">
        <a className="brand" href="#home" aria-label="Go to home">
          <span className="brand-mark">✳</span> GREENFOLIO
        </a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a className="nav-contact" href="#contact">Contact ↗</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" /> BCA STUDENT · BEGINNER DEVELOPER</p>
            <h1>Growing my skills,<br /><span>one line at a time.</span></h1>
            <p className="hero-description">
              Hi, I’m <strong>Yogesh.MS</strong>. I’m a BCA student learning how to
              build clean, useful websites with code. This is a small collection
              of my learning journey and academic projects.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">View my projects <span>↘</span></a>
              <a className="text-link" href="#about">A little about me <span>→</span></a>
            </div>
            <div className="hero-note">
              <span className="leaf-icon">❧</span>
              <span>Curious by nature. Learning by doing.</span>
            </div>
          </div>
          <div className="hero-art" aria-label="Decorative jungle-inspired leaves">
            <div className="sun"></div>
            <div className="art-label">FIELD NOTES<br /><span>NO. 001 — MY JOURNEY</span></div>
            <div className="leaf leaf-one"></div>
            <div className="leaf leaf-two"></div>
            <div className="leaf leaf-three"></div>
            <div className="leaf leaf-four"></div>
            <div className="leaf leaf-five"></div>
            <div className="art-bottom"><span>KEEP EXPLORING</span><span>✳ 2026</span></div>
          </div>
          <div className="hero-index"><span>01</span> / 04</div>
        </section>

        <section className="intro-strip">
          <span>MY LITTLE CORNER OF THE INTERNET</span>
          <span className="strip-leaf">✳</span>
          <span>LEARNING · BUILDING · IMPROVING</span>
          <span className="strip-leaf">✳</span>
          <span>ONE PROJECT AT A TIME</span>
        </section>

        <section className="section about-section" id="about">
          <div className="section-heading">
            <p className="eyebrow">01 — ABOUT ME</p>
            <h2>Still learning.<br /><em>Already growing.</em></h2>
          </div>
          <div className="about-content">
            <p>
              I’m currently pursuing a Bachelor of Computer Applications (BCA).
              I enjoy exploring web development and understanding how websites
              work, from writing the first line of HTML to adding interactions
              with JavaScript.
            </p>
            <p>
              I’m at the beginning of my journey, so this portfolio is simple
              and honest: a place to share what I’ve learned, the projects I’ve
              tried, and the skills I’m working on next.
            </p>
            <div className="about-facts">
              <div><span>01</span><small>Current focus</small><strong>Web development</strong></div>
              <div><span>02</span><small>Education</small><strong>BCA student</strong></div>
              <div><span>03</span><small>Mindset</small><strong>Learn by doing</strong></div>
            </div>
          </div>
        </section>

        <section className="skills-section" id="skills">
          <div className="skills-title">
            <p className="eyebrow">02 — MY TOOLKIT</p>
            <h2>Tools I’m<br /><em>learning to use.</em></h2>
            <p>Building a strong foundation, one concept at a time.</p>
          </div>
          <div className="skills-grid">
            <div className="skill-card"><span className="skill-symbol">5</span><strong>HTML</strong><small>Page structure</small></div>
            <div className="skill-card"><span className="skill-symbol">✳</span><strong>CSS</strong><small>Layouts & styling</small></div>
            <div className="skill-card"><span className="skill-symbol">JS</span><strong>JavaScript</strong><small>Web interactions</small></div>
            <div className="skill-card"><span className="skill-symbol">⚛</span><strong>React</strong><small>UI components</small></div>
          </div>
        </section>

        <section className="section projects-section" id="projects">
          <div className="projects-heading">
            <div>
              <p className="eyebrow">03 — SELECTED WORK</p>
              <h2>Small projects,<br /><em>real progress.</em></h2>
            </div>
            <p>A few academic and practice projects from my learning journey.</p>
          </div>
          <div className="project-list">
            {projects.map((project) => (
              <article className="project-row" key={project.number}>
                <span className="project-number">{project.number}</span>
                <div className="project-main">
                  <span className="project-type">{project.type}</span>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="tag-list">
                    {project.tools.map((tool) => <span key={tool}>{tool}</span>)}
                  </div>
                </div>
                <span className="project-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
          <p className="project-disclaimer">Note: Replace these sample projects with your actual assignments before submitting.</p>
        </section>

        <section className="contact-section" id="contact">
          <div>
            <p className="eyebrow">04 — SAY HELLO</p>
            <h2>Every expert was<br /><em>once a beginner.</em></h2>
            <p>I’m always open to learning, feedback, and new ideas.</p>
          </div>
          <div className="contact-card">
            <span className="contact-leaf">❧</span>
            <p>Have a suggestion or want to connect?</p>
            <a href="mailto:ms.raoyogesh@gmail.com">ms.raoyogesh@gmail.com <span>↗</span></a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#home"><span className="brand-mark">✳</span> GREENFOLIO</a>
        <span>Made with curiosity & a little code.</span>
        <a href="#home">BACK TO TOP ↑</a>
      </footer>
    </div>
  );
}

export default App;
