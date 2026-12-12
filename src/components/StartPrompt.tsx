import { useEffect, useId, useRef, useState } from 'react';
import type React from 'react';
import { ArrowRight } from 'lucide-react';
import { EXAMPLE_PROJECTS, MAX_START_PROMPT } from '../catalog/exampleProjects';

export interface StartPromptProps {
  /** Sends the description to the Design chat. */
  onStart: (prompt: string) => void;
  /** Closes the card to work on the empty bench directly. */
  onDismiss: () => void;
}

/**
 * The first thing an empty workspace shows: a description box and example projects. What is sent goes to the
 * Design chat, which plans the parts, wiring and starter sketch.
 */
export function StartPrompt({ onStart, onDismiss }: StartPromptProps): React.ReactElement {
  const [text, setText] = useState('');
  const field = useRef<HTMLTextAreaElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    // focus the box on wide screens only: on a phone it would open the keyboard over the examples
    if (window.matchMedia('(min-width: 768px)').matches) field.current?.focus({ preventScroll: true });
  }, []);

  const submit = (value: string) => {
    const prompt = value.trim();
    if (prompt) onStart(prompt.slice(0, MAX_START_PROMPT));
  };

  return (
    <section className="start-prompt" aria-labelledby={titleId}>
      <div className="start-card">
        <p className="start-kicker">New project</p>
        <h2 id={titleId} className="start-title">What do you want to build?</h2>
        <p className="start-sub">
          Describe what it should do and any parts you already have. The planner picks the parts, wires them and writes a
          starter sketch you can run here. Parts it cannot wire yet are placed on the bench for you to connect.
        </p>

        <form
          className="start-form"
          onSubmit={(event) => {
            event.preventDefault();
            submit(text);
          }}
        >
          <label className="sr-only" htmlFor={`${titleId}-field`}>Project description</label>
          <textarea
            id={`${titleId}-field`}
            ref={field}
            rows={3}
            maxLength={MAX_START_PROMPT}
            value={text}
            placeholder="For example: a desk gadget that shows the distance to the wall on an OLED"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit(text);
              }
            }}
          />
          <div className="start-form-row">
            <span className="start-hint">Enter to send · Shift+Enter for a new line</span>
            <button type="submit" className="btn btn-accent start-submit" disabled={!text.trim()}>
              Plan the build <ArrowRight size={14} />
            </button>
          </div>
        </form>

        <div className="start-examples">
          <h3 className="start-examples-title">Or start from an example</h3>
          <ul>
            {EXAMPLE_PROJECTS.map((example) => (
              <li key={example.id}>
                <button type="button" className="start-example" onClick={() => submit(example.prompt)}>
                  <span className="start-example-area">{example.area}</span>
                  <span className="start-example-title">{example.title}</span>
                  <span className="start-example-parts">{example.parts.join(' · ')}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="start-foot">
          <button type="button" className="start-link" onClick={onDismiss}>
            Add parts myself
          </button>
          <span>or open a ready-made project from the Starter Preset menu.</span>
        </div>
      </div>
    </section>
  );
}
