import { z } from 'zod';

export const AntiVisionSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('anti-vision'),
});

export const VisionSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('vision'),
});

export const ConstraintSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('constraints'),
});

export const GoalHierarchySchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('goal-hierarchy'),
});

export const MentorSchema = z.object({
  created: z.string().date(),
  updated: z.string().date(),
  module: z.literal('mentors'),
});

export const FOUNDATION_MODULES = [
  'anti-vision',
  'vision',
  'constraints',
  'goal-hierarchy',
  'mentors',
] as const;

export type FoundationModule = (typeof FOUNDATION_MODULES)[number];

export type AntiVisionFrontmatter = z.infer<typeof AntiVisionSchema>;
export type VisionFrontmatter = z.infer<typeof VisionSchema>;
export type ConstraintFrontmatter = z.infer<typeof ConstraintSchema>;
export type GoalHierarchyFrontmatter = z.infer<typeof GoalHierarchySchema>;
export type MentorFrontmatter = z.infer<typeof MentorSchema>;

const schemaMap: Record<FoundationModule, z.ZodType> = {
  'anti-vision': AntiVisionSchema,
  vision: VisionSchema,
  constraints: ConstraintSchema,
  'goal-hierarchy': GoalHierarchySchema,
  mentors: MentorSchema,
};

export function getFoundationSchema(module: FoundationModule): z.ZodType {
  return schemaMap[module];
}
