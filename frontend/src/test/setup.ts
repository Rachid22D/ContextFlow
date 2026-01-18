import '@testing-library/jest-dom';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Automatically cleanup after each test to prevent memory leaks or state leakage
afterEach(() => {
    cleanup();
});
