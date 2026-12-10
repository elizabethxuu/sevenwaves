import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

const contact = process.env.CONTACT_EMAIL;

const PAGES: Record<string, { title: string; updated: string; body: React.ReactNode }> = {
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    body: (
      <>
        <h2>What Seven Waves stores</h2>
        <p>
          When Claude runs a ritual through Seven Waves, it saves the name and year you give, your seven wishes,
          the composed board, and any reflections and small steps you log. That is all. There are no accounts and no
          passwords.
        </p>
        <h2>Who can see it</h2>
        <p>
          Each board lives at its own link. Anyone who has the link can view the board, so treat it like a shared
          document and keep private or sensitive details out of your wishes.
        </p>
        <h2>Where it lives</h2>
        <ul>
          <li>Boards are stored in a hosted database (Upstash Redis) and served from Vercel.</li>
          <li>
            If the Ask box is set up to use Claude, your question and that board&apos;s data are sent to Anthropic to
            write the answer.
          </li>
          <li>Seven Waves does not sell data, show ads, or use tracking cookies.</li>
        </ul>
        <h2>Removing a board</h2>
        <p>
          {contact ? (
            <>
              To have a board removed, email <a href={`mailto:${contact}`}>{contact}</a> with its link.
            </>
          ) : (
            "To have a board removed, contact Seven Waves with its link."
          )}
        </p>
      </>
    ),
  },
  terms: {
    title: "Terms of Use",
    updated: "December 2026",
    body: (
      <>
        <h2>Using Seven Waves</h2>
        <p>
          Seven Waves is a free, personal project offered as is, without warranties. Features may change or stop
          working, and boards are not guaranteed to be kept forever.
        </p>
        <h2>Your content</h2>
        <p>
          Your wishes and reflections are yours. By creating a board you allow Seven Waves to store and display it at
          its link. Please don&apos;t use it for anything unlawful, hateful, or that shares someone else&apos;s private
          information.
        </p>
        <h2>AI-generated content</h2>
        <p>
          Boards and Ask answers are generated with AI for reflection and inspiration. They can be imperfect and are
          not professional, medical, financial or legal advice.
        </p>
        <h2>Independence</h2>
        <p>
          Seven Waves is not made, endorsed or sponsored by Anthropic. Claude is a trademark of Anthropic.
        </p>
      </>
    ),
  },
  accessibility: {
    title: "Accessibility",
    updated: "December 2026",
    body: (
      <>
        <p>Seven Waves aims to be readable and usable for everyone.</p>
        <ul>
          <li>Pages use semantic headings and landmarks, and decorative art is hidden from screen readers.</li>
          <li>Text keeps readable contrast against its background.</li>
          <li>Motion is reduced automatically when your device asks for it.</li>
          <li>Every link and button can be reached with a keyboard.</li>
        </ul>
        <p style={{ marginTop: 16 }}>
          {contact ? (
            <>
              If something is hard to use, email <a href={`mailto:${contact}`}>{contact}</a>.
            </>
          ) : (
            "If something is hard to use, please let Seven Waves know."
          )}
        </p>
      </>
    ),
  },
  "release-notes": {
    title: "Release Notes",
    updated: "December 2026",
    body: (
      <>
        <h2>1.1 · December 2026</h2>
        <ul>
          <li>New sea-glass charm mark with the spiral wave.</li>
          <li>Docs page with setup for Claude, Claude Code, Cursor and VS Code.</li>
          <li>Tool annotations, input limits and server instructions for MCP clients.</li>
          <li>Ask: a lookup that answers questions about any board.</li>
          <li>Disclaimer, Privacy Policy, Terms of Use and Accessibility pages.</li>
        </ul>
        <h2>1.0 · December 2026</h2>
        <ul>
          <li>Seven Waves MCP for Claude: start a ritual, cast seven wishes, compose and share a board.</li>
          <li>All-year tools: reflect, wave check, next tide and evolve board.</li>
          <li>The guided New Year&apos;s ritual prompt, plus board and wishes resources.</li>
        </ul>
      </>
    ),
  },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: PAGES[slug] ? `${PAGES[slug].title} · Seven Waves` : "Seven Waves" };
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) notFound();
  return (
    <main className="legal">
      <p className="eyebrow">Seven Waves</p>
      <h1>{page.title}</h1>
      <p className="updated">Last updated {page.updated}</p>
      {page.body}
    </main>
  );
}
