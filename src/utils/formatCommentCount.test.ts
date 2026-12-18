import { describe, expect, it } from 'vitest';
import { formatCommentCount } from './formatCommentCount';

describe('formatCommentCount', () => {
  it('returns singular for 1 comment', () => {
    expect(formatCommentCount(1)).toBe('1 comment');
  });

  it('returns plural for multiple comments', () => {
    expect(formatCommentCount(42)).toBe('42 comments');
  });

  it('returns discuss for 0, negative, or NaN', () => {
    expect(formatCommentCount(0)).toBe('discuss');
    expect(formatCommentCount(-3)).toBe('discuss');
    expect(formatCommentCount(Number.NaN)).toBe('discuss');
  });
});
