import { describe, it, expect } from 'vitest';

// Sanitization function (assuming it exists in the tracking or utils file)
// If it is inside Workspace, we can test it from there or extract it as a Utility
import { sanitize } from '../helpers' // Adjust the path based on where the function is located

describe('Sanitization Logic Unit Test', () => {

  it('should remove non-printable control characters', () => {
    // Text containing a hidden character (e.g., ASCII 7 which makes a sound)
    const dirtyString = "Hello\x07 World";
    const cleanString = sanitize(dirtyString);

    expect(cleanString).toBe("Hello World");
  });

  it('should handle quotes and backslashes correctly', () => {
    const complexString = 'User said: "Hello \\ World"';
    const cleanString = sanitize(complexString);

    // Ensure the function did not remove quote marks but escaped them if necessary
    // Or at least did not break the text
    expect(cleanString).toContain('"');
    expect(cleanString).toContain('\\');
  });
});