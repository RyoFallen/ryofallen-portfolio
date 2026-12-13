// Single source of truth for everything that isn't a project.
// One copy of the text, shown identically in the light and RyoFallen dark themes.

export const profile = {
  name: 'Burak',
  handle: 'RyoFallen',
  role: 'Software engineer · AI workflows & integrations',
  headline: ['Burak', 'Optimizes routes.'] as [string, string],
  lede: 'Final-year Software Development student in Wrocław. I build AI workflows and integrations, and benchmarked my SmartRoute thesis optimizer against brute force and Kiwi.com Nomad. Seeking a junior forward deployed or solutions role.',
  status: 'status: open to work',
  coords: 'N51.11 E17.03',
  locale: 'PL // UTC+1',
  thesisStatus: 'In progress',
  links: {
    github: 'https://github.com/RyoFallen',
    linkedin: 'https://www.linkedin.com/in/burakberkyilmaz2553',
    email: 'burak_berk1907@outlook.com',
    cv: '/Burak-Berk-Yilmaz-CV.pdf', // public copy of the FDE CV with the phone number removed
  },
  readout: [
    { k: 'Class', v: 'AI workflows + APIs' },
    { k: 'Stack', v: 'Python · TS · Kotlin' },
    { k: 'Status', v: 'Open to junior roles', accent: true },
  ] as { k: string; v: string; accent?: boolean }[],
};

export const FINGER_TOTAL = 20;
export const MIN_SLOTS = 6; // list shows sealed placeholders up to this many rows

export const techniques = [
  { kanji: '解', name: 'Optimization', desc: 'Build optimizers. Measure their results.', tags: ['Genetic algorithms', 'Simulated annealing', '2-opt', 'Benchmark design'] },
  { kanji: '捌', name: 'Machine learning', desc: 'Models, evaluated honestly.', tags: ['Python', 'scikit-learn', 'pandas', 'NumPy'] },
  { kanji: '式', name: 'Agentic systems', desc: 'Orchestrate agents. Review every result.', tags: ['Multi-agent orchestration', 'Model routing', 'Review loops', 'MCP tools'] },
];

export const arcs = [
  { year: '2026', title: 'SmartRoute thesis', text: 'Thesis project. Genetic-algorithm route optimizer, benchmarked on 20 frozen scenarios against brute force and Kiwi.com Nomad. Node backend and Kotlin Multiplatform client.' },
  { year: 'exp. 2027', title: 'WSB Merito University Wrocław', text: 'Bachelor of Software Development, expected 2027. Coursework: Machine Learning, Software Engineering, Algorithms and Optimization, Databases, Cloud Computing.' },
];

export const ticker: string[] = [
  'Status: open to work',
  'Latest: GA optimizer, median 22.6% cheaper than baseline',
  'Latest: multi-model agent workflow, 5 / 5 units passed review',
  'Stack: Python · TS · Kotlin',
  'Location: Wrocław',
  'github.com/RyoFallen',
  'Locale: PL // UTC+1',
];
