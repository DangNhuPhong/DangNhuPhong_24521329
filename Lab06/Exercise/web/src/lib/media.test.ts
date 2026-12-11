import { expect, it } from 'vitest';
import { validImage } from './media';

it.each([
  ['image/png', 1, true], ['image/webp', 5 * 1024 * 1024, true],
  ['image/jpeg', 5 * 1024 * 1024 + 1, false], ['image/gif', 100, false], ['image/png', 0, false],
])('checks %s with %s bytes', (type, size, expected) => {
  expect(validImage({ type, size })).toBe(expected);
});
