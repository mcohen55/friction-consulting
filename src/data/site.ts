export const site = {
  name: 'Friction Consulting',
  email: 'michael@frictionconsulting.com',
  phone: '+1 (443) 377-7554',
  phoneHref: 'tel:+14433777554',
  location: 'Maryland, working locally or remotely',
  description:
    'Friction Consulting helps growing businesses put AI to work: finding where work slows down, fixing the process, and building AI into the tools your team already uses.',
  aboutUrl: 'https://www.michaelscohen.com',
};

export const steps = [
  { title: 'Find where AI fits', body: 'Interviews and walkthroughs with the people doing the work show where time, information, and revenue get stuck, and where AI can genuinely help.' },
  { title: 'Fix the process first', body: 'Missing structure gets defined: steps, owners, rules, and data. AI layered on a broken process only makes the mess move faster.' },
  { title: 'Build it into your tools', body: 'AI workflows live in the systems your team already uses: Excel, SharePoint and Microsoft Lists, Power BI, Power Automate, Microsoft Copilot, and Google Workspace.' },
  { title: 'Keep people in charge', body: 'Every AI output is checked against your own records before anyone acts on it, your data stays in systems you own, and your team is trained to run and update everything.' },
];

export const problems = [
  'Information is scattered across spreadsheets, emails, systems, and employee knowledge.',
  'Processes depend too heavily on specific individuals.',
  'Leads, quotes, and follow-ups slip through the cracks.',
  'Revenue waits on paperwork and manual steps.',
];

export const credentials = [
  'MBA, Nova Southeastern University',
  'Lean Six Sigma Green Belt (in progress), Towson University',
  'Google Data Analytics Professional Certificate',
  'U.S. Marine Corps and Maryland Army National Guard',
];

export const sections = {
  ai: { title: 'AI enablement', intro: 'Putting AI to work on a large international program, and how a practice for building reliable AI tools took shape.' },
  process: { title: 'Process improvement', intro: 'Finding the missing structure in operational work, including an interactive tracker and an interactive dashboard.' },
} as const;
