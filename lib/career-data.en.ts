import type { StrengthId } from './gallup-strengths';

interface CareerCopy {
  name: string;
  nextStep: string;
  watchOut: string;
}

export const englishCareerCopy: Record<string, CareerCopy | undefined> = {
  'product-manager': {
    name: 'Product manager',
    nextStep: 'Pick an app you use. Describe one user problem, compare two possible fixes, and choose what you would test first.',
    watchOut: 'Look for teams that agree on who decides which problems to prioritize.',
  },
  'software-engineer': {
    name: 'Software engineer',
    nextStep: 'Automate one small, repetitive task. Test what happens when you give the program an unexpected input.',
    watchOut: 'Ask how much time the team spends maintaining existing code and helping users.',
  },
  'data-scientist': {
    name: 'Data scientist',
    nextStep: 'Find a small public dataset. Ask one question and make a chart that shows what you found.',
    watchOut: 'Find out how much of the job is cleaning data and explaining uncertainty to others.',
  },
  'business-analyst': {
    name: 'Business analyst',
    nextStep: 'Map a process you use regularly. Find one step that causes delays and sketch a way to measure an improvement.',
    watchOut: 'Check whether you would have access to the data and people needed to validate your analysis.',
  },
  'marketing-manager': {
    name: 'Marketing manager',
    nextStep: 'Write two messages for the same product and explain which audience each message would help.',
    watchOut: 'Find out how the team balances short-term campaign results with longer-term work.',
  },
  'sales-manager': {
    name: 'Sales manager',
    nextStep: 'Review a sample sales conversation. Write down what you would keep, change, and ask the seller to try next.',
    watchOut: 'Ask how much time goes into coaching, forecasting, and handling escalations.',
  },
  'ux-designer': {
    name: 'UX designer',
    nextStep: 'Choose a confusing screen, sketch a simpler version, and ask someone to try the same task on both.',
    watchOut: 'Check whether you can talk to users and see how your designs work after launch.',
  },
  'content-creator': {
    name: 'Content creator',
    nextStep: 'Explain one useful idea in a short post for a specific reader. Ask someone in that audience what they took away.',
    watchOut: 'Estimate how much time you would spend making, distributing, and maintaining content.',
  },
  consultant: {
    name: 'Consultant',
    nextStep: 'Take a narrow problem you know. Draft a one-page recommendation with the evidence that would change your mind.',
    watchOut: 'Ask how much of the job involves travel, selling projects, and working across deadlines.',
  },
  'customer-success': {
    name: 'Customer success specialist',
    nextStep: 'Write a first-week guide for a fictional customer. Pick one sign that they are getting value from the product.',
    watchOut: 'Ask how responsibilities are divided between support, renewals, and customer training.',
  },
  teacher: {
    name: 'Teacher',
    nextStep: 'Teach someone a concept in ten minutes, then ask them to explain it back or try a practice problem.',
    watchOut: 'Consider the time outside lessons for preparation, feedback, and administration.',
  },
  'corporate-trainer': {
    name: 'Corporate trainer',
    nextStep: 'Turn one work process into a ten-minute lesson with a practice exercise and a way to check understanding.',
    watchOut: 'Ask how you would measure whether people use what they learned on the job.',
  },
  doctor: {
    name: 'Physician',
    nextStep: 'Read one training program description and ask a clinician what a typical week in their specialty looks like.',
    watchOut: 'Check the training and licensing requirements along with the hours and patient-facing work.',
  },
  psychologist: {
    name: 'Psychologist',
    nextStep: 'Read about two psychology specialties and compare how their practitioners spend a typical day.',
    watchOut: 'Check local licensing and supervision requirements and consider the emotional demands of the work.',
  },
  'team-leader': {
    name: 'Team lead',
    nextStep: 'Facilitate a short planning session. Help the group choose a priority and agree on who owns each next step.',
    watchOut: 'Ask what decisions you would own and what support you would get when priorities conflict.',
  },
  entrepreneur: {
    name: 'Entrepreneur',
    nextStep: 'Ask two people how they handle the same recurring problem, then write down what they already do to solve it.',
    watchOut: 'Allow for time spent selling, supporting customers, and keeping track of cash flow.',
  },
  'project-manager': {
    name: 'Project manager',
    nextStep: 'Pick a small project. Write down the next three steps, who owns each step, and one thing that could go wrong. Notice which parts of the work feel natural to you.',
    watchOut: 'Ask how the team handles changes in scope and decisions that need an owner.',
  },
  'operations-manager': {
    name: 'Operations manager',
    nextStep: 'Pick a recurring task. Map the handoffs and test one change that could make the process easier to repeat.',
    watchOut: 'Learn how the team balances urgent issues with long-term process improvements.',
  },
};

export const englishStrengthUsage: Record<StrengthId, string> = {
  focus: 'Choose the next priority and keep work pointed toward it.',
  belief: 'Use clear principles to make trade-offs when goals conflict.',
  consistency: 'Set clear rules that people can apply to similar decisions.',
  deliberative: 'Spot risks before the team commits to a plan.',
  achiever: 'Break a goal into milestones and follow through on them.',
  restorative: 'Diagnose what broke and test a practical fix.',
  discipline: 'Create a repeatable routine or checklist for work that needs consistency.',
  arranger: 'Coordinate tasks, people, and resources as priorities change.',
  responsibility: 'Make commitments explicit and follow up on them.',
  woo: 'Start conversations and bring new people into the work.',
  maximizer: 'Identify what already works and find ways to improve it.',
  communication: 'Explain decisions and next steps in language others can use.',
  competition: 'Compare performance with a relevant benchmark and identify what could improve.',
  command: 'Name a difficult issue and help the group make a decision.',
  'self-assurance': 'Make a reasoned judgment when the available information is incomplete.',
  activator: 'Turn a discussion into a small test with a clear next action.',
  significance: 'Keep attention on work that could make a meaningful difference.',
  individualization: 'Adapt the way you work with someone to their needs and strengths.',
  relator: 'Build trust through ongoing, candid conversations.',
  developer: 'Notice someone’s progress and give specific feedback about their next step.',
  empathy: 'Pick up on how others are experiencing a situation and adapt your response.',
  connectedness: 'Show how a local decision affects people or work elsewhere.',
  include: 'Invite people who may be missing from the conversation.',
  harmony: 'Find practical areas of agreement when people start from different views.',
  positivity: 'Help others see progress and keep motivation up when work gets difficult.',
  adaptability: 'Adjust plans while keeping the immediate work moving.',
  analytical: 'Compare evidence and show what supports a conclusion.',
  futuristic: 'Describe a useful future outcome and work backward to what needs to happen.',
  context: 'Look at what happened before and use it to inform a current decision.',
  learner: 'Learn a new skill in small steps and apply it to a real problem.',
  intellection: 'Set aside time to think through a complex question before acting.',
  strategic: 'Compare plausible paths and choose the option worth testing first.',
  input: 'Collect useful examples and organize them so others can find what they need.',
  ideation: 'Generate several ways to approach a problem before choosing one to try.',
};
