import { BookHeart, Bot, ChevronDown, LifeBuoy, ShieldCheck, Smile } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeader, Panel } from "../components/Primitives";

const faqs = [
  {
    q: "How do I write a new diary entry?",
    a: "Open My Diary from the sidebar and choose “New entry”. You can add a title, mood, tags and your thoughts, then save.",
  },
  {
    q: "How are AI Insights generated?",
    a: "Insights are produced from your own entries, moods and tasks. Save a weekly snapshot on the AI Insights page to keep a record over time.",
  },
  {
    q: "Can I change the theme?",
    a: "Yes — use the sun / moon toggle in the top bar, or update your preference in Settings.",
  },
  {
    q: "Is my diary private?",
    a: "Your entries are tied to your account and are only visible after you sign in.",
  },
];

const quickLinks = [
  { to: "/diary", label: "Start writing", icon: BookHeart },
  { to: "/mood", label: "Log a mood", icon: Smile },
  { to: "/assistant", label: "Ask the AI Assistant", icon: Bot },
  { to: "/settings", label: "Privacy & settings", icon: ShieldCheck },
];

export function HelpPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="HELP & SUPPORT"
        title="How can we help?"
        description="Answers to common questions and quick shortcuts to get you going."
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-ink">
            <LifeBuoy size={18} className="text-forest" /> Frequently asked questions
          </h2>
          <div className="divide-y divide-line">
            {faqs.map(({ q, a }) => (
              <details key={q} className="group py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink">
                  {q}
                  <ChevronDown
                    size={16}
                    className="shrink-0 text-muted transition group-open:rotate-180"
                  />
                </summary>
                <p className="mt-2 text-sm leading-6 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </Panel>

        <Panel>
          <h2 className="mb-4 text-lg font-bold text-ink">Quick links</h2>
          <ul className="space-y-2">
            {quickLinks.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-sage"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-sage text-forest">
                    <Icon size={16} />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
