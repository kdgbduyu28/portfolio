// schema.org data for search engines. Pages pass these to Base as `jsonLd`.
import type { Project } from './projects';
import { SITE } from './site';

const PERSON_ID = `${SITE.url}/#person`;
const SITE_ID = `${SITE.url}/#website`;

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: SITE.fullName,
  alternateName: SITE.name,
  jobTitle: SITE.role,
  url: `${SITE.url}/`,
  sameAs: [SITE.github, SITE.linkedin].filter(Boolean),
};

export const website = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  name: SITE.name,
  url: `${SITE.url}/`,
  description: SITE.description,
  inLanguage: 'en',
  author: { '@id': PERSON_ID },
};

/** A project page: what it is, who made it, and where it sits on the site. */
export function projectData({ id, data }: Project): object[] {
  const url = `${SITE.url}/projects/${id}/`;
  // Someone else's project: they are the author and I'm a contributor.
  const people = data.credit
    ? {
        author: { '@type': 'Person', name: data.credit.name, ...(data.credit.url && { url: data.credit.url }) },
        contributor: { '@id': PERSON_ID },
      }
    : { author: { '@id': PERSON_ID } };
  return [
    person,
    {
      '@type': data.repo ? 'SoftwareSourceCode' : 'CreativeWork',
      '@id': `${url}#project`,
      name: data.title,
      description: data.tagline,
      url,
      ...(data.repo && { codeRepository: data.repo }),
      ...(data.live && { sameAs: data.live }),
      ...people,
      keywords: data.stack.join(', '),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
        { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE.url}/projects/` },
        { '@type': 'ListItem', position: 3, name: data.title, item: url },
      ],
    },
  ];
}
