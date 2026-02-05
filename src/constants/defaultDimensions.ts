import { Dimension } from '../types';

export const defaultDimensions: Omit<Dimension, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Emotional Wellbeing',
    description: 'Overall emotional state and mental health',
    enabled: true,
    order: 0,
    interpretationRules: `Score 0-3: Significant emotional distress, negative thought patterns, or low mood
Score 4-6: Mixed emotions, some challenges but managing
Score 7-10: Positive emotional state, feeling balanced and content`,
  },
  {
    name: 'Productivity',
    description: 'Accomplishment of tasks and goals',
    enabled: true,
    order: 1,
    interpretationRules: `Score 0-3: Little to no progress on tasks, feeling stuck or overwhelmed
Score 4-6: Some tasks completed, moderate progress
Score 7-10: Highly productive, significant accomplishments`,
  },
  {
    name: 'Physical Health',
    description: 'Exercise, sleep, nutrition, and energy levels',
    enabled: true,
    order: 2,
    interpretationRules: `Score 0-3: Poor sleep, no exercise, unhealthy eating, low energy
Score 4-6: Some healthy habits, room for improvement
Score 7-10: Good sleep, regular exercise, healthy eating, high energy`,
  },
  {
    name: 'Social Connection',
    description: 'Quality of relationships and social interactions',
    enabled: false,
    order: 3,
    interpretationRules: `Score 0-3: Isolation, conflict, or lack of meaningful connections
Score 4-6: Some social interaction, neutral relationships
Score 7-10: Strong connections, supportive relationships, meaningful conversations`,
  },
  {
    name: 'Personal Growth',
    description: 'Learning, self-improvement, and development',
    enabled: false,
    order: 4,
    interpretationRules: `Score 0-3: No learning or growth activities, stagnation
Score 4-6: Some learning, minor improvements
Score 7-10: Active learning, significant personal development, new skills or insights`,
  },
  {
    name: 'Creativity',
    description: 'Creative expression and innovative thinking',
    enabled: false,
    order: 5,
    interpretationRules: `Score 0-3: No creative activities or expression
Score 4-6: Some creative thinking or activities
Score 7-10: Active creative expression, innovative ideas, artistic pursuits`,
  },
  {
    name: 'Stress Level',
    description: 'Amount of stress and ability to manage it (higher is better = less stress)',
    enabled: false,
    order: 6,
    interpretationRules: `Score 0-3: High stress, feeling overwhelmed, difficulty coping
Score 4-6: Moderate stress, some coping mechanisms working
Score 7-10: Low stress, feeling calm and in control`,
  },
  {
    name: 'Gratitude',
    description: 'Appreciation for positive aspects of life',
    enabled: false,
    order: 7,
    interpretationRules: `Score 0-3: Focus on negatives, little appreciation
Score 4-6: Some gratitude, mixed perspective
Score 7-10: Strong sense of gratitude, appreciation for many aspects of life`,
  },
];
