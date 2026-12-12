import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import type React from 'react';
import { ArrowRight } from 'lucide-react';
import { LoadingState } from '../components/ScreenFeedback';
import { EXAMPLE_PROJECTS, MAX_START_PROMPT } from '../catalog/exampleProjects';
import './landing.css';

const CircuitGuardDemo = lazy(() => import('./CircuitGuardDemo').then((module) => ({ default: module.CircuitGuardDemo })));

export interface LaunchStudioOptions {
  presetId?: string;
  mode?: 'workbench' | 'arena';
  /** A new, empty project rather than the last session. */
  fresh?: boolean;
  /** A project description for the Design chat. */
  prompt?: string;
}

export interface LandingPageProps {
  onLaunchStudio: (opts?: LaunchStudioOptions) => void;
}

const STEPS: Array<{ title: string; body: string }> = [
  {
    title: 'Describe it',
    body: 'Say what it should do and which parts you already have. Change it in plain words: “use an LCD instead”, “add a button”.',
  },
  {
    title: 'Review the plan',
    body: 'A parts list with prices and mass, the pin map, a top-view layout and the power budget, before anything is placed.',
  },
  {
    title: 'Build on the bench',
    body: 'Parts are placed and wired step by step in 3D, each wire on a real pin. Move, rewire or add parts yourself at any point.',
  },
  {
    title: 'Run and test',
    body: 'The starter sketch runs in the simulator with a serial monitor, a scope and live circuit checks. Vehicles drive in 3D test worlds.',
  },
];

const PART_GROUPS: Array<{ name: string; examples: string }> = [
  { name: 'Controllers', examples: 'ESP32, Arduino Uno and Nano, Raspberry Pi Pico, ATtiny85, NPG Lite' },
  { name: 'Sensors', examples: 'DHT22, BME280, MPU6050, HC-SR04, MQ-135, soil moisture, PIR' },
  { name: 'Displays', examples: 'SSD1306 OLED, 16x2 and 20x4 LCD, TM1637, WS2812B LEDs' },
  { name: 'Motors and drivers', examples: 'DRV8833, L298N, TB6612, servos, steppers, brushless with ESCs' },
  { name: 'Power', examples: 'LM2596 buck, TP4056 charger, 18650 cells, LiPo packs, regulators' },
  { name: 'Passives and ICs', examples: 'Resistors and capacitors by value, NE555, op-amps, logic, MOSFETs' },
  { name: 'Communication', examples: 'Wi-Fi and Bluetooth modules, LoRa, GSM, GPS, RFID' },
  { name: 'Wiring and mechanical', examples: 'Jumper wires, connectors, enclosures, frames and chassis' },
];

const TESTING: string[] = [
  'Serial monitor and a four-channel scope while the sketch runs',
  'Screens, LEDs, buzzers, relays and motors respond on the bench',
  'Set what the sensors read: distance, temperature and humidity',
  'Circuit checks for shorts, wrong voltages and pins that cannot do the job',
  'Seven 3D test worlds for things that move, with a live map',
  'Real-world faults to test against: a weak motor, gyro drift, sensor noise',
];

const STARTERS: Array<{ label: string; presetId: string; mode: 'workbench' | 'arena' }> = [
  { label: 'Display lab', presetId: 'display_lab', mode: 'workbench' },
  { label: 'Actuator lab', presetId: 'actuator_lab', mode: 'workbench' },
  { label: 'Circuit fault lab', presetId: 'fault_lab', mode: 'workbench' },
  { label: '2WD rover', presetId: 'roboforge_rover', mode: 'workbench' },
  { label: 'Room mapper', presetId: 'room_mapper', mode: 'arena' },
  { label: '5-inch quadcopter', presetId: 'quad_5in', mode: 'arena' },
];

function BrandMark(): React.ReactElement {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#0e141b" />
      <path d="M9 22V10h7.2a4 4 0 0 1 0 8H9m7-0.2L22.5 22" fill="none" stroke="#f4f6f8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The public homepage: describe a project (or pick an example) and open it in the studio, with what the studio does
 * around it: how a build is made, the kinds of projects, the parts library, circuit checks and testing.
 */
export function LandingPage({ onLaunchStudio }: LandingPageProps): React.ReactElement {
  const [scrolled, setScrolled] = useState(false);
  const [idea, setIdea] = useState('');
  const [showCircuitDemo, setShowCircuitDemo] = useState(false);
  const circuitSection = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const composerId = useId();

  const start = (prompt?: string) => onLaunchStudio({ fresh: true, prompt: prompt?.trim() || undefined });

  useEffect(() => {
    const target = circuitSection.current;
    if (!target || typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setShowCircuitDemo(true);
      observer.disconnect();
    }, { rootMargin: '300px 0px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const focusComposer = () => {
    document.getElementById('top')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    composer.current?.focus({ preventScroll: true });
  };

  return (
    <div className="lp-root">
      <header className={`lp-header${scrolled ? ' scrolled' : ''}`}>
        <div className="lp-header-inner">
          <a href="#top" className="lp-brand">
            <BrandMark />
            <span>RoboForge</span>
          </a>
          <nav className="lp-nav" aria-label="Primary navigation">
            <a href="#how">How it works</a>
            <a href="#projects">Projects</a>
            <a href="#parts">Parts</a>
            <a href="#wiring">Circuit checks</a>
            <a href="#testing">Testing</a>
          </nav>
          <button type="button" className="lp-btn lp-btn-primary lp-btn-nav" onClick={() => start()}>
            Open Studio
          </button>
        </div>
      </header>

      <main>
        {/* Hero: describe a project and open it in the studio */}
        <section id="top" className="lp-hero">
          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-text">
              <p className="lp-kicker">Electronics design studio in the browser</p>
              <h1 className="lp-h1">Turn a project idea into a wired circuit you can test.</h1>
              <p className="lp-lead">
                Describe what you want to build. RoboForge chooses real parts, wires the circuit pin by pin, writes starter
                firmware and runs it in a simulator, for sensor gadgets, displays, cameras, robots and drones.
              </p>

              <form
                className="lp-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (idea.trim()) start(idea);
                  else composer.current?.focus();
                }}
              >
                <label htmlFor={composerId} className="lp-composer-label">Describe your project</label>
                <textarea
                  id={composerId}
                  ref={composer}
                  rows={3}
                  maxLength={MAX_START_PROMPT}
                  value={idea}
                  placeholder="A parking distance meter with an HC-SR04, a 16x2 LCD and two LEDs"
                  onChange={(event) => setIdea(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && idea.trim()) {
                      event.preventDefault();
                      start(idea);
                    }
                  }}
                />
                <div className="lp-composer-row">
                  <button type="button" className="lp-text-btn" onClick={() => start()}>
                    Open an empty workspace
                  </button>
                  <button type="submit" className="lp-btn lp-btn-primary" disabled={!idea.trim()}>
                    Start building
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </form>

              <div className="lp-try" aria-label="Example projects">
                <span>Try</span>
                <ul>
                  {EXAMPLE_PROJECTS.slice(0, 4).map((example) => (
                    <li key={example.id}>
                      <button type="button" className="lp-chip" onClick={() => start(example.prompt)}>
                        {example.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <figure className="lp-shot lp-hero-shot">
              <img
                src="/landing/studio-parking-meter.webp"
                width={1600}
                height={1000}
                alt="The studio with a parking distance meter planned in the Design chat and wired on the 3D bench: ESP32, HC-SR04 sensor, 16x2 LCD, two LEDs and the power stage"
                fetchPriority="high"
                decoding="async"
              />
              <figcaption>The parking distance meter example: planned, wired and ready to run.</figcaption>
            </figure>
          </div>
        </section>

        {/* How a build comes together */}
        <section id="how" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <p className="lp-kicker">How it works</p>
              <h2 className="lp-h2">From a sentence to a circuit on the bench</h2>
            </div>
            <ol className="lp-steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className="lp-step">
                  <span className="lp-step-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="lp-h3">{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Kinds of projects, each a working example */}
        <section id="projects" className="lp-section lp-section-white">
          <div className="lp-container">
            <div className="lp-section-head">
              <p className="lp-kicker">Projects</p>
              <h2 className="lp-h2">Start from any kind of electronics project</h2>
              <p className="lp-body">
                Each example opens as a wired build with a starter sketch you can run, then change in plain words. The
                planner wires screens, ultrasonic and motion sensors, cameras, LEDs, buttons and motor drivers. Other parts
                you ask for, such as a DHT22 or a relay, are placed on the bench for you to wire.
              </p>
            </div>
            <ul className="lp-projects">
              {EXAMPLE_PROJECTS.map((example) => (
                <li key={example.id}>
                  <button type="button" className="lp-project" onClick={() => start(example.prompt)}>
                    <span className="lp-project-area">{example.area}</span>
                    <span className="lp-project-title">{example.title}</span>
                    <span className="lp-project-parts">{example.parts.join(' · ')}</span>
                    <span className="lp-project-go">
                      Build this <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* The parts library */}
        <section id="parts" className="lp-section">
          <div className="lp-container lp-split">
            <div>
              <p className="lp-kicker">Parts</p>
              <h2 className="lp-h2">A parts library that matches what you buy</h2>
              <p className="lp-body">
                Over 6,600 parts, from the ATtiny85 to the ESP32, every common resistor and capacitor value, and the
                modules sold in hobby shops. Search by name, value, part number or the name a shop uses, then drag it onto the bench.
              </p>
              <dl className="lp-groups">
                {PART_GROUPS.map((group) => (
                  <div key={group.name}>
                    <dt>{group.name}</dt>
                    <dd>{group.examples}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="lp-shot">
              <img
                src="/landing/studio-parts-library.webp"
                width={1200}
                height={900}
                alt="The parts library searching for sensors, with part cards showing 3D previews, prices and mass"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Search across the whole library, with price and mass where known.</figcaption>
            </figure>
          </div>
        </section>

        {/* Circuit checks (interactive, loaded near the viewport) */}
        <div id="wiring" className="lp-wiring-anchor" ref={circuitSection}>
          {showCircuitDemo ? (
            <Suspense fallback={
              <div className="lp-section lp-section-carbon">
                <LoadingState variant="circuit" label="Loading the circuit checker" />
              </div>
            }>
              <CircuitGuardDemo onOpenFaultLab={() => onLaunchStudio({ presetId: 'fault_lab', mode: 'workbench' })} />
            </Suspense>
          ) : (
            <section className="lp-section lp-section-carbon">
              <div className="lp-container">
                <h2 className="lp-h2">Catch wiring faults before power hits the board</h2>
                <button type="button" className="lp-btn lp-btn-light" onClick={() => setShowCircuitDemo(true)}>Open circuit checker</button>
              </div>
            </section>
          )}
        </div>

        {/* Testing in simulation */}
        <section id="testing" className="lp-section lp-section-white">
          <div className="lp-container lp-split lp-split-reverse">
            <figure className="lp-shot">
              <img
                src="/landing/studio-test-world.webp"
                width={1200}
                height={900}
                alt="The room mapper rover driving in the robotics lab test world, with the map it is building beside it"
                loading="lazy"
                decoding="async"
              />
              <figcaption>The room mapper in the robotics lab, one of seven test worlds, building its map.</figcaption>
            </figure>
            <div>
              <p className="lp-kicker">Testing</p>
              <h2 className="lp-h2">Run the firmware before you flash it</h2>
              <p className="lp-body">
                The Arduino-style sketch runs against the circuit you wired, so a wrong pin or a 5 V signal on a 3.3 V
                input shows up on screen instead of on the desk.
              </p>
              <ul className="lp-checks">
                {TESTING.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* Closing: start now, or from a finished build */}
        <section className="lp-closing">
          <div className="lp-container">
            <h2 className="lp-h2">Start with an idea, or with an empty bench.</h2>
            <div className="lp-closing-actions">
              <button type="button" className="lp-btn lp-btn-light" onClick={focusComposer}>
                Describe a project
              </button>
              <button type="button" className="lp-btn lp-btn-outline-light" onClick={() => start()}>
                Open an empty workspace
              </button>
            </div>
            <div className="lp-starters">
              <span>Or open a finished build:</span>
              <ul>
                {STARTERS.map((starter) => (
                  <li key={starter.presetId}>
                    <button type="button" onClick={() => onLaunchStudio({ presetId: starter.presetId, mode: starter.mode })}>
                      {starter.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer id="footer" className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div className="lp-footer-brand">
            <BrandMark />
            <span>RoboForge</span>
          </div>
          <p>
            RoboForge simulates circuits, firmware and physics. Check continuity and polarity on the real hardware before
            connecting power.
          </p>
          <nav className="lp-footer-links" aria-label="Footer">
            <a href="#projects">Projects</a>
            <a href="#parts">Parts</a>
            <a href="#developers">Developers</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
