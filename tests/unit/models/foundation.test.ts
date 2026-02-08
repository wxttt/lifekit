import {
  AntiVisionSchema,
  VisionSchema,
  ConstraintSchema,
  GoalHierarchySchema,
  MentorSchema,
  getFoundationSchema,
} from '../../../src/models/foundation.js';

describe('Foundation Schemas', () => {
  const today = '2025-01-15';
  const yesterday = '2025-01-14';

  describe('AntiVisionSchema', () => {
    it('should accept valid frontmatter', () => {
      const result = AntiVisionSchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'anti-vision',
      });
      expect(result.success).toBe(true);
    });

    it('should reject when created field is missing', () => {
      const result = AntiVisionSchema.safeParse({
        updated: today,
        module: 'anti-vision',
      });
      expect(result.success).toBe(false);
    });

    it('should reject an incorrect module literal', () => {
      const result = AntiVisionSchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'vision',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('VisionSchema', () => {
    it('should accept valid frontmatter', () => {
      const result = VisionSchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'vision',
      });
      expect(result.success).toBe(true);
    });

    it('should reject when updated field is missing', () => {
      const result = VisionSchema.safeParse({
        created: yesterday,
        module: 'vision',
      });
      expect(result.success).toBe(false);
    });

    it('should reject an incorrect module literal', () => {
      const result = VisionSchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'anti-vision',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('ConstraintSchema', () => {
    it('should accept valid frontmatter', () => {
      const result = ConstraintSchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'constraints',
      });
      expect(result.success).toBe(true);
    });

    it('should reject when module field is missing', () => {
      const result = ConstraintSchema.safeParse({
        created: yesterday,
        updated: today,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('GoalHierarchySchema', () => {
    it('should accept valid frontmatter', () => {
      const result = GoalHierarchySchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'goal-hierarchy',
      });
      expect(result.success).toBe(true);
    });

    it('should reject an invalid date format', () => {
      const result = GoalHierarchySchema.safeParse({
        created: 'not-a-date',
        updated: today,
        module: 'goal-hierarchy',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('MentorSchema', () => {
    it('should accept valid frontmatter', () => {
      const result = MentorSchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'mentors',
      });
      expect(result.success).toBe(true);
    });

    it('should reject an incorrect module literal', () => {
      const result = MentorSchema.safeParse({
        created: yesterday,
        updated: today,
        module: 'goal-hierarchy',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('getFoundationSchema', () => {
    it('should return AntiVisionSchema for anti-vision', () => {
      expect(getFoundationSchema('anti-vision')).toBe(AntiVisionSchema);
    });

    it('should return VisionSchema for vision', () => {
      expect(getFoundationSchema('vision')).toBe(VisionSchema);
    });

    it('should return ConstraintSchema for constraints', () => {
      expect(getFoundationSchema('constraints')).toBe(ConstraintSchema);
    });

    it('should return GoalHierarchySchema for goal-hierarchy', () => {
      expect(getFoundationSchema('goal-hierarchy')).toBe(GoalHierarchySchema);
    });

    it('should return MentorSchema for mentors', () => {
      expect(getFoundationSchema('mentors')).toBe(MentorSchema);
    });
  });
});
