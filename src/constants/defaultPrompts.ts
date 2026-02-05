import { Prompt } from '../types';

export const defaultPrompts: Omit<Prompt, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[] = [
  {
    question: 'What was the highlight of your day?',
    enabled: true,
    order: 0,
    placeholder: 'Describe a moment that stood out...',
  },
  {
    question: 'What challenges did you face today?',
    enabled: true,
    order: 1,
    placeholder: 'Any obstacles or difficulties...',
  },
  {
    question: 'What are you grateful for today?',
    enabled: true,
    order: 2,
    placeholder: 'Things you appreciate...',
  },
  {
    question: 'How did you take care of yourself today?',
    enabled: false,
    order: 3,
    placeholder: 'Self-care activities...',
  },
  {
    question: 'What did you learn today?',
    enabled: false,
    order: 4,
    placeholder: 'New insights or knowledge...',
  },
  {
    question: 'What are your intentions for tomorrow?',
    enabled: false,
    order: 5,
    placeholder: 'Goals or plans...',
  },
];
