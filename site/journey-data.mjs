import { sources } from '../assets/data/content.js';

const sourceLink = key => ({
  label: sources[key].title.startsWith(sources[key].publisher) ? sources[key].title : `${sources[key].publisher} — ${sources[key].title}`,
  href: sources[key].url
});

// Reading times describe these short introductions; following the sources takes longer.
export const journeys = [
  {
    slug: 'place-and-people',
    title: 'Start with place and people',
    summary: 'Begin with Chief Drygeese Territory and find organizations whose own words can guide your learning.',
    duration: 'About 5 minutes',
    outcome: 'A starting point for learning about Yellowknife and the organizations to learn from.',
    chapters: [
      {
        title: 'Begin with the territory',
        body: 'Yellowknife is situated in Chief Drygeese Territory, the traditional territory of the Yellowknives Dene First Nation. Learning about the city begins by recognizing the enduring relationship between Indigenous peoples and this land. This short introduction is a starting point, not a comprehensive history.',
        links: [sourceLink('city')]
      },
      {
        title: 'Learn directly from Yellowknives Dene First Nation',
        body: 'The Yellowknives Dene First Nation has administration offices in Dettah and Ndilǫ. Its departments support governance, community services, education, language, culture and history. Continue with the Nation’s own website for its public information and resources.',
        links: [sourceLink('ykdfn')]
      },
      {
        title: 'Explore Métis-led sources',
        body: 'The North Slave Métis Alliance represents Indigenous Métis of the North Slave region. Its history and rights resources introduce perspectives that deserve attention in their own right. Read the organization’s own account rather than treating Indigenous peoples as a single group.',
        links: [sourceLink('nsma'), sourceLink('rights')]
      }
    ],
    next: { label: 'Explore place and history', href: 'learn.html#place' }
  },
  {
    slug: 'language-and-belonging',
    title: 'Names, language and belonging',
    summary: 'Explore language revitalization, careful terminology and the relationships behind belonging.',
    duration: 'About 5 minutes',
    outcome: 'A clearer approach to terminology and links to community-led language resources.',
    chapters: [
      {
        title: 'Follow community-led language work',
        body: 'The Yellowknives Dene First Nation Language, Culture and History Department works to revitalize, preserve and strengthen the ancestral Wıı̀lıı̀deh and Tetsǫ́t’ıné languages. Its work includes teaching, community partnerships and cultural programs. Learn from the department’s own account of that work.',
        links: [sourceLink('language')]
      },
      {
        title: 'Use a community’s own name',
        body: 'Indigenous, First Nation, Métis and Inuit are not interchangeable terms. First Nations, Métis and Inuit describe distinct peoples. Use a community’s own preferred name whenever it is known, preserve diacritics and return to community sources when you are unsure.',
        links: [sourceLink('city'), sourceLink('ykdfn')]
      },
      {
        title: 'Connect learning with relationships',
        body: 'The City of Yellowknife describes reconciliation as ongoing work through respectful partnership with Indigenous peoples. Learning is a beginning; relationships and accountable action also matter. Read the City’s account and continue learning directly from Indigenous organizations.',
        links: [sourceLink('reconciliation')]
      }
    ],
    next: { label: 'Explore language and terminology', href: 'learn.html#language' }
  },
  {
    slug: 'civic-life',
    title: 'Follow Yellowknife’s civic stories',
    summary: 'Connect the city’s mining legacy, public environmental information and archives.',
    duration: 'About 5 minutes',
    outcome: 'Public sources for understanding the city’s environmental and civic stories.',
    chapters: [
      {
        title: 'Understand a continuing mining legacy',
        body: 'Giant Mine operated as a gold mine outside Yellowknife from 1948 to 2004. Its environmental and social legacy makes remediation an important continuing public project. Use the Government of the Northwest Territories project page to continue beyond this short historical introduction.',
        links: [sourceLink('giant')]
      },
      {
        title: 'Find public environmental information',
        body: 'The Government of the Northwest Territories operates a continuous ambient air-quality monitoring station in Yellowknife as part of a territorial and national monitoring network. Its Air Quality Monitoring Program is a place to find further public information. This learning page does not provide current conditions or safety advice.',
        links: [sourceLink('air')]
      },
      {
        title: 'Explore public memory',
        body: 'The NWT Archives preserves government, organizational and private records. Its holdings include records connected with Giant Mine, labour organizations and community institutions. These records offer another route into the stories behind local civic life.',
        links: [sourceLink('archives')]
      }
    ],
    next: { label: 'Try the knowledge quiz', href: 'quiz.html' }
  }
];

export default journeys;
