import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

const contact = process.env.CONTACT_EMAIL;

const DESCRIPTIONS: Record<string, string> = {
  privacy: "What Seven Waves stores, who can see a board, how recovery phrases work and how to delete your data.",
  terms: "Terms of use for Seven Waves, the free vision board MCP server.",
  accessibility: "How Seven Waves supports keyboard use, screen readers, reduced motion and readable contrast.",
  security: "How the Seven Waves MCP server protects boards and how to report a vulnerability privately.",
  "release-notes": "What changed in each version of the Seven Waves MCP server.",
};

const PAGES: Record<string, { title: string; updated: string; body: React.ReactNode }> = {
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    body: (
      <>
        <h2>What Seven Waves stores</h2>
        <p>
          When your AI runs a ritual through Seven Waves, it saves the name and year you give, your seven wishes,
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
        <h2>Your recovery phrase and private id</h2>
        <p>
          Each ritual gets a private id and a recovery phrase of four words and a number. Only a hash of the phrase is
          stored, so it can&apos;t be shown again. Board links use a separate public id, so sharing a board never lets
          anyone change or delete it.
        </p>
        <h2>Photos and calendar reminders</h2>
        <p>
          When a board is composed, Seven Waves searches Openverse, a free catalog of openly licensed images, using each
          wave&apos;s short image idea (never your wish text or name), and shows the photo with its creator and license.
          Those photos load from api.openverse.org. If you give a link to your own photo, it loads from wherever you host
          it. The monthly wave-check calendar file is something you add yourself; Seven Waves never emails you.
        </p>
        <h2>Usage numbers</h2>
        <p>
          Seven Waves counts how many rituals and boards exist in total, and uses Vercel Web Analytics for anonymous page
          view counts without cookies. Neither records who you are or what you wished for.
        </p>
        <h2>Deleting your data</h2>
        <p>
          Ask your AI to delete your Seven Waves. The delete_ritual tool permanently removes your wishes, board,
          reflections and small steps, and the board link stops working.
          {contact ? (
            <>
              {" "}You can also email <a href={`mailto:${contact}`}>{contact}</a> with the board&apos;s link and it will be
              removed for you.
            </>
          ) : null}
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
  security: {
    title: "Security",
    updated: "December 2026",
    body: (
      <>
        <h2>How Seven Waves is built</h2>
        <ul>
          <li>Served only over HTTPS from Vercel. Data is stored in Upstash Redis.</li>
          <li>No accounts, passwords or payment details are ever collected.</li>
          <li>Every tool input has a length limit, and requests are rate limited per client.</li>
          <li>Each tool declares whether it only reads, writes or deletes. The one delete tool needs an explicit confirmation.</li>
          <li>Board links use a public id that can only view a board. Changing or deleting it needs the private ritual id, which is never shown on the board.</li>
        </ul>
        <h2>Reporting a vulnerability</h2>
        <p>
          Please report security issues privately through{" "}
          <a href="https://github.com/elizabethxuu/sevenwaves/security">GitHub security advisories</a>
          {contact ? (
            <>
              {" "}or by email to <a href={`mailto:${contact}`}>{contact}</a>
            </>
          ) : null}
          . Please don&apos;t open a public issue for security problems.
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
          <li>Real photos: each wave gets an openly licensed photo with credit, or your own photo link.</li>
          <li>Monthly wave checks: add one calendar file and every month brings a reminder that starts your check-in.</li>
          <li>The board inside the chat: Claude and other apps that support MCP Apps now show your board right in the conversation.</li>
        </ul>
        <h2>1.0 · December 2026</h2>
        <p>The first public release of Seven Waves.</p>
        <ul>
          <li>The ritual: start a ritual, cast seven wishes in your own words, and let your AI compose an editorial vision board at its own link.</li>
          <li>All year: log reflections, run a monthly wave check, commit one small next step for a quiet wish, and watch the board evolve.</li>
          <li>Coming back: a recovery phrase and find_my_ritual bring your ritual back in any chat.</li>
          <li>Private by design: board links use a public id, so sharing a board never lets anyone change or delete it. delete_ritual removes everything.</li>
          <li>For MCP clients: 12 tools with annotations, structured results, a guided prompt, two resources, icons and one-click install for Cursor and VS Code.</li>
          <li>Reliability: rate limiting, a public status check, automated tests and an hourly uptime check.</li>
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
  const page = PAGES[slug];
  if (!page) return { title: "Seven Waves" };
  const title = `${page.title} · Seven Waves`;
  const description = DESCRIPTIONS[slug];
  return {
    title,
    description,
    alternates: { canonical: `/legal/${slug}` },
    openGraph: { title, description, url: `/legal/${slug}` },
    twitter: { title, description },
  };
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
