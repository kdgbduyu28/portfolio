// What counts as a sendable message. Shared by the form (src/components/ContactForm.astro) and the
// endpoint (functions/api/contact.ts), so both agree. No Cloudflare APIs here: tests/contact.test.ts
// runs it under plain Node.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE = 10;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export type Contact = {
  name: string;
  email: string;
  topic: string;
  message: string;
  /** Honeypot: people never see this field. */
  website: string;
  /** Milliseconds between page load and submit; NaN when missing. */
  elapsed: number;
  /** Turnstile token. */
  token: string;
};

/** Trims and truncates a request body. Null for anything that isn't a JSON object. */
export function readContact(body: unknown): Contact | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  return {
    // No line breaks in anything that ends up in the subject line.
    name: str(b.name, 100).replace(/\s+/g, ' '),
    email: str(b.email, 200),
    topic: str(b.topic, 100).replace(/\s+/g, ' ') || 'General',
    message: str(b.message, 5000),
    website: str(b.website, 200),
    elapsed: Number(b.elapsed ?? NaN),
    token: str(b['cf-turnstile-response'], 2048),
  };
}

export type ContactProblem = { field: 'name' | 'email' | 'message'; text: string };

/** What the visitor still has to fix, in the order of the form. */
export function contactProblems({ name, email, message }: Pick<Contact, 'name' | 'email' | 'message'>): ContactProblem[] {
  const problems: ContactProblem[] = [];
  if (!name) problems.push({ field: 'name', text: 'Please fill in your name.' });
  if (!EMAIL.test(email)) problems.push({ field: 'email', text: 'Please enter a valid email address.' });
  if (!message) problems.push({ field: 'message', text: 'Please write a message.' });
  else if (message.length < MIN_MESSAGE) {
    problems.push({ field: 'message', text: `Please write a longer message (at least ${MIN_MESSAGE} characters).` });
  }
  return problems;
}
