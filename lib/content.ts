// All text on the site lives here. Source: https://bikeshshankhadev.com.np/

export const person = {
  first: 'bikesh',
  last: 'shankhadev',
  name: 'Bikesh Shankhadev',
  initials: 'BS',
  role: 'Software engineer',
  company: 'Vanilla Transtechnor Pvt. Ltd.',
  skills: ['C#', 'ASP.NET', 'Web API', 'SQL Server'],
  status: 'Open to new opportunities',
  email: 'bikeshdev37@gmail.com',
  phone: '+977 986 007 0457',
  phoneHref: 'tel:+9779860070457',
  location: 'Madhyapur Thimi, Bhaktapur',
  url: 'https://bikeshshankhadev.com.np/',
  site: 'bikeshshankhadev.com.np',
}

export const meta = {
  title: 'Bikesh Shankhadev, .NET software engineer',
  description:
    'Bikesh Shankhadev, .NET software engineer in Nepal. 8 years building insurance and remittance systems with C#, ASP.NET, Web API and SQL Server.',
  social: 'Insurance and remittance systems used in Nepal, Singapore and Malaysia.',
}

export const hero = {
  badge: 'Based in Nepal · Building for Asia',
  greeting: 'Hi, I’m Bikesh',
  lead: 'A .NET software engineer who builds the systems behind insurance policies and money transfers. My code issues policies for 17 insurers in Nepal and moves remittances for companies in Singapore and Malaysia.',
}

export type SectionId = 'home' | 'works' | 'about' | 'contact'

/** Order matters: 0 is the orange cube, 1 to 3 are the squares from top to bottom. */
export const sections: { id: SectionId; number: string; label: string }[] = [
  { id: 'home', number: '01', label: 'Home' },
  { id: 'works', number: '02', label: 'Works' },
  { id: 'about', number: '03', label: 'About' },
  { id: 'contact', number: '04', label: 'Contact' },
]

export const stats = [
  { value: '8', label: 'years in the IT industry' },
  { value: '17', label: 'insurers use IEnsure' },
  { value: '6', label: 'major systems delivered' },
  { value: '3', label: 'countries served' },
]

export const countries = {
  title: 'Nepal and beyond',
  body: 'Where my software is used today.',
  items: [
    { code: 'NP', name: 'Nepal', detail: 'Home base · IEnsure, payment gateway, Micro Insurance' },
    { code: 'SG', name: 'Singapore', detail: 'Eremit SG web app and mobile API' },
    { code: 'MY', name: 'Malaysia', detail: 'ERemit web API, front office and back office' },
  ],
}

export const works = {
  title: 'Production systems',
  body: 'Real software, used by real companies.',
}

export type Category = 'Insurance' | 'Payments' | 'Remittance'
export const categories: Category[] = ['Insurance', 'Payments', 'Remittance']

export type Project = {
  id: string
  name: string
  category: Category
  label: string
  country: string
  client: string
  description: string
  tags: string[]
  team: string
  role: string
}

export const projects: Project[] = [
  {
    id: 'iensure',
    name: 'IEnsure',
    category: 'Insurance',
    label: 'Non-life insurance ERP',
    country: 'NP',
    client: 'Arhant Solutions · used by 17 insurers in Nepal',
    description:
      'Complete solution for non-life insurance companies: policy making, claims, accounts, reinsurance and reports, with role-based access.',
    tags: ['ASP.NET Web Forms', 'MS SQL Server', 'SQL Jobs', 'IIS', 'JavaScript'],
    team: '15+',
    role: 'Software developer',
  },
  {
    id: 'iensure-payment-gateway',
    name: 'IEnsure payment gateway',
    category: 'Payments',
    label: 'Payment Web API',
    country: 'NP',
    client: 'Arhant Solutions · connected to eSewa and Khalti',
    description:
      'Web API that lets customers pay insurers for policies issued in IEnsure through third-party wallets.',
    tags: ['ASP.NET', 'Entity Framework', 'MS SQL Server', 'JWT'],
    team: '4+',
    role: 'Software developer',
  },
  {
    id: 'micro-insurance',
    name: 'Micro Insurance',
    category: 'Insurance',
    label: 'Micro insurance platform',
    country: 'NP',
    client: 'Micro insurance companies',
    description:
      'Policy making, claims, accounts and reports for micro insurance companies, with user roles.',
    tags: ['ASP.NET Web Forms', 'MS SQL Server', 'Bootstrap', 'C#', 'JavaScript'],
    team: '4',
    role: 'Software developer',
  },
  {
    id: 'eremit-sg',
    name: 'Eremit SG',
    category: 'Remittance',
    label: 'Remittance web app',
    country: 'SG',
    client: 'Remittance company, Singapore',
    description:
      'Fast, secure online money transfer: users, recipients, bookings and transactions, with daily, monthly and detail reports.',
    tags: ['ASP.NET Web Forms', 'MS SQL Server', 'ADO.NET', 'Stored procedures'],
    team: '12',
    role: 'Software developer',
  },
  {
    id: 'eremit-sg-mobile-api',
    name: 'Eremit SG mobile API',
    category: 'Remittance',
    label: 'WCF mobile API',
    country: 'SG',
    client: 'Remittance company, Singapore',
    description:
      'The API behind the Eremit mobile app: sign up, login, recipients, bookings and transactions.',
    tags: ['ASP.NET', 'WCF', 'MS SQL Server', 'Stored procedures'],
    team: '12',
    role: 'Software developer',
  },
  {
    id: 'eremit',
    name: 'ERemit',
    category: 'Remittance',
    label: 'Web API, front and back office',
    country: 'MY',
    client: 'Remittance company, Malaysia',
    description:
      'Fast, secure online money transfer: a web API with front office and back office built in Vue.js. Sign up, login, recipients, bookings and transactions.',
    tags: ['ASP.NET', 'MS SQL Server', 'Stored procedures', 'Vue.js'],
    team: '12',
    role: 'Software developer',
  },
]

export type AboutTab = 'story' | 'journey' | 'values' | 'stack' | 'education'

export const aboutTabs: { id: AboutTab; label: string }[] = [
  { id: 'story', label: 'Story' },
  { id: 'journey', label: 'Journey' },
  { id: 'values', label: 'Values' },
  { id: 'stack', label: 'Stack' },
  { id: 'education', label: 'Education' },
]

export const story = {
  title: 'Software that runs the money side of business',
  body: [
    'I started building production software in 2017 at Arhant Solutions, working on IEnsure, a complete system for non-life insurance companies. It handles policies, claims, accounts, reinsurance and reporting, and today it’s used by 17 insurers across Nepal.',
    'Since then I’ve built payment gateways that connect insurers to eSewa and Khalti, remittance platforms for Singapore and Malaysia, and the WCF and Web APIs behind their apps.',
  ],
  quote:
    'Developing software is not just about writing a piece of code and making it work. It’s about the strategic analysis, the architectural design choices and the methodologies that make software scalable, maintainable, modular and efficient.',
  closing: 'I’m passionate about what I do, and I work with the intention to deliver a world-class product.',
}

export const journey = {
  title: 'A decade of building',
  body: 'From a final-year ASP.NET project to systems that move real money.',
  items: [
    { year: '2011', title: 'Started engineering', detail: 'Began Computer Engineering at Shree Devi Institute of Technology, Mangalore (VTU).' },
    { year: '2015', title: 'Graduated with a cloud project', detail: 'Final year project: a file sharing system over the cloud, built in ASP.NET.' },
    { year: '2017', title: 'Joined Arhant Solutions', detail: 'Developer on IEnsure, a complete non-life insurance system, in a team of 15+. Also built its payment gateway for eSewa and Khalti, and the Micro Insurance web app.' },
    { year: '2021', title: 'Eight Square, then Vanilla Transtechnor', detail: 'Moved into remittance: web apps, WCF and Web APIs for money-transfer companies in Singapore and Malaysia.' },
    { year: 'Today', title: 'Software engineer at Vanilla Transtechnor', detail: 'Building ASP.NET, Web API and SQL Server systems that move money securely.' },
  ],
}

export const values = {
  title: 'What I stand for',
  items: [
    { title: 'Numbers that add up', detail: 'Insurance and remittance data has to be right. I write SQL and reports that reconcile, every time.' },
    { title: 'Secure by default', detail: 'JWT-protected APIs, careful role-based access and safe handling of payment data.' },
    { title: 'Design before code', detail: 'Analysis and architecture first, so the software is scalable, maintainable, modular and efficient.' },
    { title: 'Clear communication', detail: 'Jira, Redmine and plain language. Teams always know what’s done and what’s next.' },
    { title: 'Team player', detail: 'I’ve shipped in teams of 4 and teams of 15+, across product and client work.' },
    { title: 'Always learning', detail: 'From Web Forms to .NET Core and Web API, I keep my stack current.' },
  ],
}

export const stack = {
  title: 'Tools I use every day',
  items: [
    ['C#', 'C#'], ['NET', 'ASP.NET'], ['NC', '.NET Core'], ['API', 'Web API'], ['WCF', 'WCF'], ['EF', 'Entity Framework'],
    ['ADO', 'ADO.NET'], ['SQL', 'MS SQL Server'], ['JS', 'JavaScript'], ['VUE', 'Vue.js'], ['JWT', 'JWT'], ['IIS', 'IIS'],
    ['VS', 'Visual Studio'], ['VSC', 'VS Code'], ['PM', 'Postman'], ['JR', 'Jira'], ['RM', 'Redmine'],
  ],
}

export const education = {
  title: 'Education',
  degree: 'Computer Engineering',
  school: 'Shree Devi Institute of Technology, Mangalore, India',
  university: 'Visvesvaraya Technological University',
  years: '2011 to 2015',
  project: 'Final year project: File sharing system over the cloud, built in ASP.NET.',
}

export const contact = {
  title: 'Need a reliable .NET engineer?',
  body: 'I’m happy to talk about backend roles, insurance and fintech projects, or API work.',
}
