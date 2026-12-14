export const SITE = {
  // Change this single URL (and astro.config.mjs) if your Namecheap domain uses another TLD (e.g. .xyz, .dev, .me)
  domain: 'outsmartchad.com',
  url: 'https://outsmartchad.com',
  title: 'Vincent So',
  handle: 'outsmartchad',
  tagline: 'Personal blog, projects, books, local LLM recipes, and CV of Vincent So (outsmartchad).',
  motto: 'Work on what you enjoy. Ignore advice.',
  location: 'Hong Kong',
  coordinates: '22.3193° N, 114.1694° E',
  author: {
    name: 'Vincent So',
    handle: 'outsmartchad',
    role: 'Independent Builder · Systems, Silicon & Craft',
    avatar: '/images/avatar.jpg',
  },
  social: [
    { label: 'GitHub', href: 'https://github.com/outsmartchad', handle: 'outsmartchad' },
    { label: 'X', href: 'https://x.com/svincents2', handle: '@svincents2' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vincent-so-22640b279/', handle: 'Vincent So' },
  ],
  nav: [
    { label: 'Blog', href: '/blog' },
    { label: 'About', href: '/about' },
    { label: 'Books', href: '/books' },
    { label: 'Recipes', href: '/recipes' },
    { label: 'CV', href: '/cv' },
  ],
} as const;
