export type SocialLink = {
  id: string
  label: string
  href: string
}

export type Project = {
  id: string
  name: string
  summary: string
  href: string | null
  /** Hover preview. Null hides the preview. */
  image: string | null
}

export type PortfolioProject = {
  id: string
  name: string
  summary: string
  status: string
  href: string | null
  image: string | null
}

/**
 * Copy and links for the site.
 * Posts live in src/content/posts as Markdown files.
 */
export const site = {
  name: 'Mario C.',
  url: 'https://marioc.tech',
  description:
    'Tech and lifestyle. Mario C. builds apps and websites and writes about how he works and lives.',
  tagline:
    'Tech and lifestyle. I build apps and websites and write about how I work and live.',
  now: {
    timeZone: 'Asia/Nicosia',
    place: 'Cyprus',
    status: 'building Sitetest',
  },
  copyright: '© 2026',
  uses: 'A placeholder for the tools I keep around.',
  socials: [
    {
      id: 'youtube',
      label: 'YouTube',
      href: 'https://www.youtube.com/@marioc-tech',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/marioc.tech',
    },
    {
      id: 'x',
      label: 'X',
      href: 'https://x.com/marioc_tech',
    },
  ] satisfies SocialLink[],
  projects: [
    {
      id: 'sitetest',
      name: 'Sitetest',
      summary: 'A free website checker, coming soon.',
      href: null,
      image: '/previews/sitetest.svg',
    },
  ] satisfies Project[],
  portfolio: [
    {
      id: 'sitetest',
      name: 'Sitetest',
      summary: 'A free website checker',
      status: 'Coming soon',
      href: null,
      image: '/previews/sitetest.svg',
    },
    {
      id: 'freelancer',
      name: 'Freelancer tool',
      summary: 'A simple tool for freelancers',
      status: 'In progress',
      href: null,
      image: '/previews/freelancer.svg',
    },
  ] satisfies PortfolioProject[],
  newsletter: {
    // TODO: Connect a newsletter provider.
    // Do not tell the reader they are subscribed until a real request succeeds.
    line: 'One email when I post something new.',
    disconnected: 'This form is not connected to a newsletter yet.',
  },
} as const
