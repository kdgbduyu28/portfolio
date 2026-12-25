import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort((a, b) => a.data.order - b.data.order);
}

// Skills shown on the home page. Each one lists the projects whose `skills` include its name,
// so a skill with no project behind it simply doesn't appear.
export const SKILL_GROUPS: { title: string; skills: { name: string; blurb: string }[] }[] = [
  {
    title: 'Web & frontend',
    skills: [
      { name: 'React & TypeScript', blurb: 'React 19, React Native Web and Next.js, typed end to end from database rows to screens.' },
      { name: 'Web apps & PWAs', blurb: 'Installable web apps with service workers, Web Push and layouts that work from phone to desktop.' },
      { name: 'Dashboards & admin portals', blurb: 'Booking boards, data tables, order queues and back-office tools for staff who use them all day.' },
      { name: 'Next.js & Tailwind', blurb: 'React front ends on Next.js, styled with Tailwind.' },
      { name: 'Accessibility', blurb: 'Labels, focus and keyboard use for real people, with axe or Lighthouse checks in CI to keep it that way.' },
      { name: 'SEO & static pages', blurb: 'Plain HTML pages generated from live data, with structured data, canonical links and sitemaps, audited with Lighthouse.' },
      { name: 'Product design', blurb: 'Flows, layouts and copy that work on a phone, a tablet and a desktop.' },
    ],
  },
  {
    title: 'Mobile',
    skills: [
      { name: 'Flutter & Dart', blurb: 'Native iOS and Android apps in production, with Riverpod, Provider and BLoC.' },
      { name: 'React Native & Expo', blurb: 'One codebase for web, Android and iOS, with Expo Router.' },
      { name: 'Native Android (Kotlin)', blurb: 'Jetpack Compose, Media3 and raw network protocols, for phones and TVs.' },
      { name: 'App Store & Play releases', blurb: 'fastlane and EAS builds, TestFlight and store releases in one command.' },
      { name: 'Game development (Godot)', blurb: '3D mobile and web games in Godot 4 and GDScript, with data-driven content and unit-tested game rules.' },
    ],
  },
  {
    title: 'Backend & cloud',
    skills: [
      { name: 'AWS serverless', blurb: 'Lambda, API Gateway, AppSync, Step Functions, EventBridge and DynamoDB.' },
      { name: 'Node.js & GraphQL', blurb: 'REST and GraphQL APIs over dozens of services.' },
      { name: 'Messaging & integrations', blurb: 'RabbitMQ with an outbox, idempotent consumers, retries and dead letters; partner APIs over REST, GraphQL, webhooks and SOAP.' },
      { name: 'Python APIs (Django, FastAPI)', blurb: 'FastAPI and Django REST Framework on Postgres: typed schemas, OpenAPI docs, job queues and pytest against a real database.' },
      { name: 'Payments (Stripe Connect)', blurb: 'Split tender, payouts, deposit holds, refunds and disputes, to the cent.' },
      { name: 'PostgreSQL & database design', blurb: 'Constraints that rule out bad data, materialized views and summary tables, partitions, and queries rewritten when they outgrow their limits.' },
      { name: 'Supabase & PostgreSQL', blurb: 'Schemas, migrations, PL/pgSQL, triggers and full-text search.' },
      { name: 'Database security (RLS)', blurb: 'Many tenants on one database, kept apart by the database itself.' },
      { name: 'Cloudflare', blurb: 'Pages hosting, Functions and Turnstile bot protection.' },
    ],
  },
  {
    title: 'Data, AI & delivery',
    skills: [
      { name: 'Python data pipelines', blurb: 'Turning PDFs, CSVs and messy sites into clean, versioned data.' },
      { name: 'AI agents & LLMs', blurb: 'Copilots and agents on Claude, Gemini and local models: tool calls, read-only SQL, MCP, answers checked against the data, and evals per feature.' },
      { name: 'Search & retrieval', blurb: 'Hybrid vector and keyword search, re-ranking, measured with evals.' },
      { name: 'CI/CD & automation', blurb: 'GitHub Actions that test, fetch data, deploy on a schedule and publish Android APKs.' },
      { name: 'Testing', blurb: 'Vitest, pytest and database suites, Playwright in the browser, and Maestro and Flutter tests on an Android emulator, all in CI.' },
      { name: 'Observability', blurb: 'OpenTelemetry traces across queues, alerts that warn before a deadline passes, and app error reports.' },
    ],
  },
];

export function projectsWithSkill(projects: Project[], skill: string) {
  return projects.filter((p) => p.data.skills.includes(skill));
}
