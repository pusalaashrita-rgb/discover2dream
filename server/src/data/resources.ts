export interface LearningResource {
  title: string;
  provider: string;
  url: string;
  stage: 'Beginner' | 'Intermediate' | 'Advanced';
  type: 'Documentation' | 'Course' | 'Interactive' | 'Guide';
  description: string;
}

const GENERAL_RESOURCES: LearningResource[] = [
  {
    title: 'MDN Web Docs — Learn Web Development',
    provider: 'Mozilla',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development',
    stage: 'Beginner',
    type: 'Documentation',
    description: 'Structured, beginner-friendly tutorials covering HTML, CSS, JavaScript, and web standards.',
  },
  {
    title: 'freeCodeCamp Curriculum',
    provider: 'freeCodeCamp',
    url: 'https://www.freecodecamp.org/learn/',
    stage: 'Beginner',
    type: 'Interactive',
    description: 'Hands-on coding challenges and projects across web development, data analysis, and Python.',
  },
  {
    title: 'Khan Academy — Computing',
    provider: 'Khan Academy',
    url: 'https://www.khanacademy.org/computing',
    stage: 'Beginner',
    type: 'Course',
    description: 'Foundational computer science, programming, and internet concepts.',
  },
];

const CAREER_RESOURCE_MAP: Record<string, LearningResource[]> = {
  'Web Development': [
    {
      title: 'MDN: Getting Started with HTML & CSS',
      provider: 'Mozilla',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
      stage: 'Beginner',
      type: 'Documentation',
      description: 'Learn semantic HTML structure, forms, and accessibility basics.',
    },
    {
      title: 'Responsive Web Design Certification',
      provider: 'freeCodeCamp',
      url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/',
      stage: 'Beginner',
      type: 'Interactive',
      description: 'Build responsive layouts with Flexbox and CSS Grid through interactive projects.',
    },
    {
      title: 'JavaScript.info — The Modern JavaScript Tutorial',
      provider: 'JavaScript.info',
      url: 'https://javascript.info/',
      stage: 'Intermediate',
      type: 'Guide',
      description: 'Deep dive into modern JavaScript fundamentals, DOM manipulation, and async programming.',
    },
    {
      title: 'React Official Documentation — Learn React',
      provider: 'React',
      url: 'https://react.dev/learn',
      stage: 'Intermediate',
      type: 'Documentation',
      description: 'Official interactive guide to components, state, effects, and modern React patterns.',
    },
    {
      title: 'Web.dev — Learn Performance & Accessibility',
      provider: 'Google',
      url: 'https://web.dev/learn',
      stage: 'Advanced',
      type: 'Guide',
      description: 'Best practices for Core Web Vitals, accessibility, and production web apps.',
    },
  ],
  'Data Science & Analytics': [
    {
      title: 'Kaggle Learn — Python & Pandas',
      provider: 'Kaggle',
      url: 'https://www.kaggle.com/learn',
      stage: 'Beginner',
      type: 'Interactive',
      description: 'Short, practical micro-courses on Python, Pandas, SQL, and Data Visualization.',
    },
    {
      title: 'Khan Academy — Statistics & Probability',
      provider: 'Khan Academy',
      url: 'https://www.khanacademy.org/math/statistics-probability',
      stage: 'Beginner',
      type: 'Course',
      description: 'Essential statistical foundations for interpreting data accurately.',
    },
    {
      title: 'SQLBolt — Interactive SQL Tutorial',
      provider: 'SQLBolt',
      url: 'https://sqlbolt.com/',
      stage: 'Intermediate',
      type: 'Interactive',
      description: 'Practice writing SQL queries directly in the browser.',
    },
    {
      title: 'Scikit-learn User Guide',
      provider: 'Scikit-learn',
      url: 'https://scikit-learn.org/stable/user_guide.html',
      stage: 'Advanced',
      type: 'Documentation',
      description: 'Comprehensive guide to classical machine learning algorithms in Python.',
    },
  ],
  'UI/UX Design': [
    {
      title: 'Figma Learn — Design Basics',
      provider: 'Figma',
      url: 'https://help.figma.com/hc/en-us/categories/360002051613-Get-started',
      stage: 'Beginner',
      type: 'Guide',
      description: 'Learn interface design, components, and prototyping in Figma.',
    },
    {
      title: 'Laws of UX',
      provider: 'Laws of UX',
      url: 'https://lawsofux.com/',
      stage: 'Beginner',
      type: 'Guide',
      description: 'Key psychology principles that govern how users perceive and interact with interfaces.',
    },
    {
      title: 'Google Material Design 3 Guidelines',
      provider: 'Google',
      url: 'https://m3.material.io/',
      stage: 'Intermediate',
      type: 'Documentation',
      description: 'Comprehensive design system covering typography, color contrast, and components.',
    },
    {
      title: 'W3C Web Accessibility Initiative (WAI)',
      provider: 'W3C',
      url: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/',
      stage: 'Advanced',
      type: 'Documentation',
      description: 'Standards for designing inclusive, accessible digital products.',
    },
  ],
  'Digital Marketing': [
    {
      title: 'Google Skillshop — Digital Marketing & Analytics',
      provider: 'Google',
      url: 'https://skillshop.withgoogle.com/',
      stage: 'Beginner',
      type: 'Course',
      description: 'Official training on Google Analytics, Search, and digital campaign fundamentals.',
    },
    {
      title: 'HubSpot Academy — Content & Inbound Marketing',
      provider: 'HubSpot',
      url: 'https://academy.hubspot.com/',
      stage: 'Intermediate',
      type: 'Course',
      description: 'Practical courses on audience personas, content strategy, and conversion funnels.',
    },
    {
      title: 'Moz Beginner’s Guide to SEO',
      provider: 'Moz',
      url: 'https://moz.com/beginners-guide-to-seo',
      stage: 'Intermediate',
      type: 'Guide',
      description: 'Clear introduction to search engine optimization and keyword research.',
    },
  ],
  'Business & Product Analysis': [
    {
      title: 'Atlassian — Agile & Product Management Guides',
      provider: 'Atlassian',
      url: 'https://www.atlassian.com/agile',
      stage: 'Beginner',
      type: 'Guide',
      description: 'Learn user stories, sprint planning, and stakeholder communication.',
    },
    {
      title: 'SQLBolt — Data Querying for Analysts',
      provider: 'SQLBolt',
      url: 'https://sqlbolt.com/',
      stage: 'Intermediate',
      type: 'Interactive',
      description: 'Build confidence querying business databases with SQL.',
    },
    {
      title: 'Product School — Product Management Resources',
      provider: 'Product School',
      url: 'https://productschool.com/resources',
      stage: 'Advanced',
      type: 'Guide',
      description: 'Frameworks for prioritization, KPIs, and product roadmapping.',
    },
  ],
};

export function getResourcesForCareer(careerTitle: string): LearningResource[] {
  const normalized = careerTitle.toLowerCase();
  for (const [key, list] of Object.entries(CAREER_RESOURCE_MAP)) {
    if (normalized.includes(key.toLowerCase()) || key.toLowerCase().includes(normalized)) {
      return list;
    }
  }
  if (normalized.includes('software') || normalized.includes('developer') || normalized.includes('frontend')) {
    return CAREER_RESOURCE_MAP['Web Development'];
  }
  if (normalized.includes('data') || normalized.includes('ai') || normalized.includes('machine')) {
    return CAREER_RESOURCE_MAP['Data Science & Analytics'];
  }
  if (normalized.includes('design') || normalized.includes('ux') || normalized.includes('ui')) {
    return CAREER_RESOURCE_MAP['UI/UX Design'];
  }
  if (normalized.includes('market')) {
    return CAREER_RESOURCE_MAP['Digital Marketing'];
  }
  if (normalized.includes('business') || normalized.includes('product')) {
    return CAREER_RESOURCE_MAP['Business & Product Analysis'];
  }
  return GENERAL_RESOURCES;
}
