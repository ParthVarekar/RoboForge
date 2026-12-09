import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight, Bot, Github, Linkedin } from 'lucide-react';
import './developers.css';

const developers = [
  {
    name: 'Parth Varekar',
    initials: 'PV',
    github: 'https://github.com/parthvarekar',
    linkedin: 'https://www.linkedin.com/in/parth-varekar-601432344/',
  },
  {
    name: 'Om Tawde',
    initials: 'OT',
    github: 'https://github.com/omtawde09',
    linkedin: 'https://www.linkedin.com/in/omtawde/',
  },
  {
    name: 'Jimeet Trivedi',
    initials: 'JT',
    github: 'https://github.com/JimeetCoder',
    linkedin: 'https://www.linkedin.com/in/jimeet-trivedi-129108357/',
  },
];

export function DevelopersPage() {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Developers | RoboForge Studio';
    title.current?.focus({ preventScroll: true });
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <div className="developers-page">
      <header className="developers-header">
        <div className="developers-container developers-bar">
          <a className="developers-brand" href="#top">
            <span className="developers-brand-icon"><Bot size={19} aria-hidden="true" /></span>
            RoboForge
          </a>
          <a className="developers-home" href="#app">Open Studio <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </header>

      <main className="developers-main">
        <section className="developers-hero" aria-labelledby="developers-heading">
          <div className="developers-container">
            <h1 id="developers-heading" ref={title} tabIndex={-1}>Meet the developers</h1>
            <p>The team behind RoboForge Studio, a 3D workspace for building, wiring, and testing robots.</p>
          </div>
        </section>

        <ul className="developers-container developers-grid" aria-label="RoboForge developers">
          {developers.map(({ name, initials, github, linkedin }) => (
            <li key={name} className="developer-card">
              <div className="developer-portrait" aria-hidden="true"><span>{initials}</span></div>
              <h2>{name}</h2>
              <div className="developer-links">
                <a href={github} aria-label={`${name} on GitHub`}>
                  <Github size={17} aria-hidden="true" /> GitHub <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a href={linkedin} aria-label={`${name} on LinkedIn`}>
                  <Linkedin size={17} aria-hidden="true" /> LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </main>

      <footer className="developers-footer">
        <div className="developers-container developers-bar">
          <a className="developers-home" href="#top"><ArrowLeft size={16} aria-hidden="true" /> Back to RoboForge</a>
          <span>RoboForge Studio</span>
        </div>
      </footer>
    </div>
  );
}
