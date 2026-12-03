import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiDownload, FiGithub, FiLinkedin, FiMail, FiMapPin, FiMenu, FiSend, FiX } from 'react-icons/fi';
import * as api from '../api.js';
import fallback from '../data/fallback.json';
import Hero3D from '../components/Hero3D.jsx';
import Tilt from '../components/Tilt.jsx';
import { useActiveSection, useReveal, useTyping } from '../hooks.js';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

// Groups skills by their "group" field, keeping the order they arrive in.
const groupSkills = (skills) => {
  const groups = new Map();
  skills.forEach((skill) => {
    const key = skill.group || 'Other';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(skill.name);
  });
  return [...groups.entries()];
};

const initials = (title) =>
  String(title)
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

function SectionHead({ number, title, children }) {
  return (
    <header className="section-head" data-reveal>
      <span className="section-number">{number}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'sending', text: '' });
    try {
      await api.sendMessage(form);
      setForm({ name: '', email: '', message: '', website: '' });
      setStatus({ type: 'success', text: 'Thank you. Your message is sent and I will reply soon.' });
    } catch (err) {
      // No backend reachable (for example a static deployment): fall back to the visitor's email app.
      if (!err?.response || err.response.status === 404) {
        const body = `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`;
        window.location.href = `mailto:aarn69870@gmail.com?subject=${encodeURIComponent('Portfolio message from ' + form.name)}&body=${encodeURIComponent(body)}`;
        setStatus({ type: 'success', text: 'Your email app should open now. Press send there to deliver the message.' });
        return;
      }
      setStatus({ type: 'error', text: api.errorMessage(err) });
    }
  };

  return (
    <form className="contact-form" onSubmit={submit} data-reveal>
      <label>
        Your name
        <input name="name" value={form.name} onChange={onChange} required maxLength="100" autoComplete="name" />
      </label>
      <label>
        Your email
        <input name="email" type="email" value={form.email} onChange={onChange} required autoComplete="email" />
      </label>
      {/* Hidden from people; bots that fill it in are ignored by the server. */}
      <input className="hp-field" name="website" value={form.website} onChange={onChange} tabIndex="-1" autoComplete="off" aria-hidden="true" />
      <label>
        Message
        <textarea name="message" rows="5" value={form.message} onChange={onChange} required minLength="10" maxLength="3000" />
      </label>
      <button className="btn btn-primary" disabled={status.type === 'sending'}>
        <FiSend /> {status.type === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      {status.text && (
        <p className={`form-status ${status.type}`} role="status">
          {status.text}
        </p>
      )}
    </form>
  );
}

export default function Home() {
  // Starts with the built-in content so the page is never empty, then swaps in
  // the live content from the dashboard as soon as the API answers.
  const [data, setData] = useState(fallback);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    api
      .fetchPortfolio()
      .then((res) => {
        if (res.data?.profile?.name) setData(res.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { profile, projects, skills, experience, education, certifications } = data;
  const accent = profile.accent || '#c9a35d';

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
    document.title = `${profile.name} - ${profile.title}`;
  }, [accent, profile.name, profile.title]);

  useReveal(data);
  const typed = useTyping(profile.roles?.length ? profile.roles : [profile.title]);
  const active = useActiveSection(SECTIONS.map((s) => s.id));
  const skillGroups = groupSkills(skills);
  const firstName = profile.name.split(' ')[0];

  return (
    <div className="site">
      <a className="skip-link" href="#about">
        Skip to content
      </a>

      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-row">
          <a href="#top" className="brand" aria-label="Back to top">
            {firstName}
            <span>.</span>
          </a>
          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Sections">
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={active === section.id ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                {section.label}
              </a>
            ))}
          </nav>
          <a href="#contact" className="btn btn-small nav-cta">
            Hire me
          </a>
          <button className="menu-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={menuOpen}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </header>

      <main>
        {/* ---------- Hero ---------- */}
        <section className="hero" id="top">
          <Hero3D accent={accent} />
          <div className="container hero-grid">
            <div className="hero-text">
              {profile.availability && (
                <p className="availability">
                  <span className="pulse" /> {profile.availability}
                </p>
              )}
              <h1>
                Hi, I&apos;m <em>{profile.name}</em>
              </h1>
              <p className="hero-role">
                <span>{typed}</span>
                <i className="caret" aria-hidden="true" />
              </p>
              <p className="hero-tagline">{profile.tagline}</p>
              <div className="hero-actions">
                <a href="#projects" className="btn btn-primary">
                  View my work <FiArrowUpRight />
                </a>
                {profile.resumeUrl && (
                  <a href={profile.resumeUrl} className="btn btn-ghost" target="_blank" rel="noreferrer">
                    <FiDownload /> Download CV
                  </a>
                )}
                <a href="#contact" className="btn btn-ghost">
                  Contact me
                </a>
              </div>
              <div className="hero-links">
                {profile.github && (
                  <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                    <FiGithub />
                  </a>
                )}
                {profile.linkedin && (
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                    <FiLinkedin />
                  </a>
                )}
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="hero-email">
                    <FiMail /> {profile.email}
                  </a>
                )}
              </div>
            </div>

            <Tilt className="portrait" max={7}>
              <div className="portrait-frame">
                {profile.photo ? <img src={profile.photo} alt={`Portrait of ${profile.name}`} /> : <span>{initials(profile.name)}</span>}
              </div>
              <div className="portrait-badge badge-top">
                <strong>MERN</strong>
                <span>React · Node · MongoDB</span>
              </div>
              {profile.location && (
                <div className="portrait-badge badge-bottom">
                  <FiMapPin />
                  <span>{profile.location}</span>
                </div>
              )}
            </Tilt>
          </div>

          {/* Scrolling strip of skills */}
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...skills, ...skills].map((skill, i) => (
                <span key={`${skill.name}-${i}`}>{skill.name}</span>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section className="section container" id="about">
          <SectionHead number="01" title="About me" />
          <div className="about-grid">
            <div className="about-text" data-reveal>
              {profile.about.split(/\n\s*\n/).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <div className="stats">
              {(profile.stats || []).map((stat, i) => (
                <Tilt key={stat.label} className="stat" data-reveal style={{ '--delay': `${i * 90}ms` }}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </Tilt>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Skills ---------- */}
        <section className="section container" id="skills">
          <SectionHead number="02" title="Skills">
            The tools I use to build a web app from start to finish.
          </SectionHead>
          <div className="skill-grid">
            {skillGroups.map(([group, names], i) => (
              <Tilt key={group} className="skill-card" data-reveal style={{ '--delay': `${i * 90}ms` }}>
                <h3>{group}</h3>
                <ul>
                  {names.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </Tilt>
            ))}
          </div>
        </section>

        {/* ---------- Projects ---------- */}
        <section className="section container" id="projects">
          <SectionHead number="03" title="Projects">
            Things I have built. The code for each one is on GitHub.
          </SectionHead>
          <div className="project-grid">
            {projects.map((project, i) => (
              <Tilt as="article" key={project._id || project.title} className="project-card" max={5} data-reveal style={{ '--delay': `${i * 90}ms` }}>
                <div className={`project-cover cover-${i % 3}`}>
                  {project.image ? <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" /> : <span>{initials(project.title)}</span>}
                  {project.featured && <em className="chip-featured">Featured</em>}
                </div>
                <div className="project-body">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  {project.role && <p className="project-role">{project.role}</p>}
                  <ul className="tech">
                    {(project.tech || []).map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                  <div className="project-links">
                    {project.live && (
                      <a href={project.live} target="_blank" rel="noreferrer" className="btn btn-small btn-primary">
                        Live demo <FiArrowUpRight />
                      </a>
                    )}
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-small btn-ghost">
                        <FiGithub /> Code
                      </a>
                    )}
                  </div>
                </div>
              </Tilt>
            ))}
          </div>
        </section>

        {/* ---------- Journey: experience, education, certificates ---------- */}
        <section className="section container" id="journey">
          <SectionHead number="04" title="Journey">
            Experience, education and training.
          </SectionHead>
          <div className="journey-grid">
            <div>
              <h3 className="column-title">Experience</h3>
              <ol className="timeline">
                {experience.map((item) => (
                  <li key={item._id || item.role} data-reveal>
                    <span className="timeline-date">
                      {item.start}
                      {item.end && ` – ${item.end}`}
                    </span>
                    <h4>{item.role}</h4>
                    <p className="timeline-place">{[item.company, item.location].filter(Boolean).join(' · ')}</p>
                    {item.description && <p>{item.description}</p>}
                  </li>
                ))}
              </ol>

              <h3 className="column-title">Education</h3>
              <ol className="timeline">
                {education.map((item) => (
                  <li key={item._id || item.degree} data-reveal>
                    <span className="timeline-date">
                      {item.start}
                      {item.end && ` – ${item.end}`}
                    </span>
                    <h4>{item.degree}</h4>
                    <p className="timeline-place">{item.school}</p>
                    {item.description && <p>{item.description}</p>}
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="column-title">Certificates</h3>
              <ul className="cert-list">
                {certifications.map((cert, i) => {
                  const Tag = cert.url ? 'a' : 'div';
                  const linkProps = cert.url ? { href: cert.url, target: '_blank', rel: 'noreferrer' } : {};
                  return (
                    <li key={cert._id || cert.name} data-reveal style={{ '--delay': `${i * 50}ms` }}>
                      <Tag className="cert" {...linkProps}>
                        <div>
                          <strong>{cert.name}</strong>
                          <span>{cert.issuer}</span>
                        </div>
                        <time>{cert.date}</time>
                      </Tag>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <section className="section container" id="contact">
          <SectionHead number="05" title="Let's work together">
            Have a role or a project in mind? Send a message or email me directly.
          </SectionHead>
          <div className="contact-grid">
            <div className="contact-info" data-reveal>
              {profile.email && (
                <a className="contact-line" href={`mailto:${profile.email}`}>
                  <FiMail />
                  <span>
                    <small>Email</small>
                    {profile.email}
                  </span>
                </a>
              )}
              {profile.linkedin && (
                <a className="contact-line" href={profile.linkedin} target="_blank" rel="noreferrer">
                  <FiLinkedin />
                  <span>
                    <small>LinkedIn</small>
                    {profile.linkedin.replace(/^https?:\/\/(www\.)?/, '')}
                  </span>
                </a>
              )}
              {profile.github && (
                <a className="contact-line" href={profile.github} target="_blank" rel="noreferrer">
                  <FiGithub />
                  <span>
                    <small>GitHub</small>
                    {profile.github.replace(/^https?:\/\/(www\.)?/, '')}
                  </span>
                </a>
              )}
              {profile.location && (
                <div className="contact-line">
                  <FiMapPin />
                  <span>
                    <small>Location</small>
                    {profile.location}
                  </span>
                </div>
              )}
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-row">
          <span>
            © {new Date().getFullYear()} {profile.name}. Built with React, Node.js, Express and MongoDB.
          </span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
