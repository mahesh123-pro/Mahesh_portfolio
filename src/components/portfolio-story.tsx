import {
  Code,
  Stack,
  Cloud,
  ChatCircle,
  PencilSimple,
  BracketsCurly,
} from "@phosphor-icons/react/ssr";
import { type Entry, text } from "@/lib/entry-data";
import { Reveal } from "./motion-system";
import { WordReveal } from "./word-reveal";

export function PortfolioStatement() {
  return (
    <section
      className="portfolio-statement section shell"
      aria-label="My approach to building"
    >
      <p className="caption-3 statement-eyebrow">
        Good software starts with people
      </p>
      <WordReveal lines={["Built with care.", "Made to be useful."]} />
      <div className="statement-aside">
        <span className="statement-symbol" aria-hidden="true">
          ✳
        </span>
        <p className="body-3">
          A thoughtful interface is only the beginning. I care about how the
          whole experience comes together.
        </p>
      </div>
    </section>
  );
}
export function PortfolioProcess() {
  const steps = [
    {
      Icon: ChatCircle,
      title: "Understand the idea",
      copy: "Start with the people, the problem, and what a useful outcome looks like.",
    },
    {
      Icon: PencilSimple,
      title: "Shape the experience",
      copy: "Turn the direction into clear flows, thoughtful screens, and a focused first version.",
    },
    {
      Icon: BracketsCurly,
      title: "Build, review, refine",
      copy: "Connect the parts, test across devices, and improve the details with feedback.",
    },
  ];
  return (
    <section className="section shell process-section" id="approach">
      <Reveal>
        <div className="section-heading">
          <div>
            <span className="eyebrow">The way I work</span>
            <h2 className="heading-2">
              From a conversation
              <br />
              to something useful.
            </h2>
          </div>
          <p className="body-3">
            A clear direction. Room for feedback. Care in the details.
          </p>
        </div>
        <div className="process-steps">
          {steps.map(({ Icon, title, copy }) => (
            <article key={title}>
              <span className="process-icon">
                <Icon size={28} weight="duotone" />
              </span>
              <h3 className="heading-6">{title}</h3>
              <p className="body-3">{copy}</p>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
export function PortfolioCapabilities() {
  return (
    <div className="capability-strip shell">
      {[
        {
          Icon: Code,
          title: "Thoughtful interfaces",
          copy: "Clear, responsive experiences",
        },
        {
          Icon: Stack,
          title: "Practical software",
          copy: "Connected from front to back",
        },
        {
          Icon: Cloud,
          title: "A curiosity for cloud",
          copy: "Learning through building",
        },
      ].map(({ Icon, title, copy }) => (
        <div key={title}>
          <Icon size={24} weight="duotone" />
          <span className="title-4">
            {title}
            <span className="caption-2">{copy}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
export function PortfolioQuestions({
  entries,
  resume,
}: {
  entries: Entry[];
  resume: boolean;
}) {
  const profile = entries.find((entry) => entry.kind === "profile")?.data;
  const availability =
    text(profile, "availabilityStatus") || text(profile, "availability");
  const questions = [
    {
      title: "What kind of work do you build?",
      answer: (
        <>
          My work brings together web interfaces, practical software, and cloud
          learning. Explore the <a href="/projects">project archive</a> for the
          context and technology behind each project.
        </>
      ),
    },
    {
      title: "Are you open to opportunities?",
      answer: (
        <>
          {availability || "Get in touch to discuss current availability."}{" "}
          Share the role, project scope, and timing through the{" "}
          <a href="/start-project">enquiry form</a>.
        </>
      ),
    },
    {
      title: "Where can I see your technical skills?",
      answer: (
        <>
          The <a href="/stack">technology stack</a> connects tools with relevant
          project examples. Select a skill above to explore where I use it.
        </>
      ),
    },
    {
      title: "Can I read your résumé?",
      answer: (
        <>
          You can{" "}
          <a href={resume ? "/api/resume" : "/overview"}>
            {resume
              ? "download my published résumé"
              : "read my professional overview"}
          </a>{" "}
          and explore my background on the <a href="/learning">learning page</a>
          .
        </>
      ),
    },
    {
      title: "How do we start a conversation?",
      answer: (
        <>
          Tell me what you have in mind using the contact form below. A short
          description of your goals is a useful place to start. A project
          enquiry does not reserve a meeting or commit you to a project.
        </>
      ),
    },
    {
      title: "Can I revisit the projects I like?",
      answer: (
        <>
          Use the save control on a project, then return to your{" "}
          <a href="/saved">saved collection</a>. You can also{" "}
          <a href="/compare">compare projects</a> side by side.
        </>
      ),
    },
  ];
  return (
    <section
      className="section shell portfolio-questions"
      aria-labelledby="portfolio-faq-title"
    >
      <Reveal>
        <div className="section-heading">
          <div>
            <span className="eyebrow">A little more context</span>
            <h2 className="heading-2" id="portfolio-faq-title">
              Before we say hello.
            </h2>
          </div>
          <a className="section-link" href="/faq">
            All questions
          </a>
        </div>
        <div className="question-grid">
          {questions.map((question) => (
            <article key={question.title}>
              <h3 className="title-2">{question.title}</h3>
              <p className="body-3">{question.answer}</p>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
