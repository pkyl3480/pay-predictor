import { type Proficiency, type Criticality } from "./payBands";

export interface AssessmentAnswer {
  question: string;
  answer: string;
}

export const proficiencyQuestions = [
  {
    label: "Autonomy",
    question: "How independently does this person work?",
    options: [
      "Needs close guidance",
      "Needs some guidance",
      "Works independently",
      "Guides others",
      "Sets direction for the team",
    ],
  },
  {
    label: "Problem complexity",
    question: "What type of problems do they solve?",
    options: [
      "Routine, well-defined tasks",
      "Familiar problems with some variation",
      "Non-routine problems",
      "Complex, ambiguous problems",
      "Novel, strategic challenges",
    ],
  },
  {
    label: "Business acumen",
    question: "How well do they understand the business context?",
    options: [
      "Limited awareness",
      "Understands own team's goals",
      "Connects work to business outcomes",
      "Shapes business decisions",
      "Drives strategy across the organization",
    ],
  },
];

export const criticalityQuestions = [
  {
    question: "How important are this person's skills to the team?",
    options: [
      "Nice to have",
      "Useful but not essential",
      "Important for team performance",
    ],
  },
  {
    question: "How easy is it to find a replacement?",
    options: [
      "Readily available in the market",
      "Takes some effort to find",
      "Very difficult to replace",
    ],
  },
  {
    question: "What happens if this role is vacant for 3 months?",
    options: [
      "Business continues fine",
      "Some disruption, but manageable",
      "Major disruption to operations",
    ],
  },
];

/** Default answers matching a given proficiency level (1-5 maps to option index 0-4). */
export function defaultProficiencyAnswers(proficiency: Proficiency): AssessmentAnswer[] {
  const idx = proficiency - 1; // 1→0, 5→4
  return proficiencyQuestions.map((q) => ({
    question: q.question,
    answer: q.options[idx],
  }));
}

/** Default answers matching a given criticality level. */
export function defaultCriticalityAnswers(criticality: Criticality): AssessmentAnswer[] {
  const idx = criticality === "Low" ? 0 : criticality === "Medium" ? 1 : 2;
  return criticalityQuestions.map((q) => ({
    question: q.question,
    answer: q.options[idx],
  }));
}
