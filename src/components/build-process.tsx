"use client";
import { useId, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Layers3,
  Rocket,
} from "@/components/icons";
import { Reveal } from "./motion-system";

export type BuildStep = { title: string; description: string };
export function BuildProcess({
  steps,
  heading,
  description,
  number,
}: {
  steps: BuildStep[];
  heading: string;
  description: string;
  number: string;
}) {
  const [active, setActive] = useState(0);
  const id = useId();
  const current = steps[active] || steps[0];
  if (!current) return null;
  const Icon = [Compass, Layers3, Rocket][active % 3];
  return (
    <section className="section shell build-process" id="approach">
      <Reveal>
        <div className="section-heading">
          <div>
            <span className="eyebrow">{number} / HOW I BUILD</span>
            <h2>{heading}</h2>
          </div>
          <p>{description}</p>
        </div>
      </Reveal>
      <Reveal>
        <div className="build-process-panel">
          <div
            className="build-process-steps"
            role="group"
            aria-label="Explore my approach"
          >
            {steps.map((step, index) => (
              <button
                type="button"
                key={index}
                aria-pressed={active === index}
                aria-controls={id}
                onClick={() => setActive(index)}
              >
                <span>
                  {active > index ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                <strong>{step.title}</strong>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div
            className="build-process-detail"
            id={id}
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="build-process-illustration" aria-hidden="true">
              <span />
              <span />
              <span />
              <Icon size={46} strokeWidth={1.2} />
            </div>
            <div key={active} className="build-process-copy">
              <span className="eyebrow">
                STEP {String(active + 1).padStart(2, "0")} /{" "}
                {String(steps.length).padStart(2, "0")}
              </span>
              <h3>{current.title}</h3>
              <p>{current.description}</p>
              <a href="#contact">
                Start with your idea{" "}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
