import { describe, it, expect } from 'vitest';
import { encryptData, decryptData } from '../crypto';

describe('Encryption Unit Test', () => {
  it('should encrypt and decrypt a message correctly', () => {
    const key = 'test-secret-key';
    const message = 'HeRashadllo !';

    // 1. Encrypt the message
    const encrypted = encryptData(message, key);
    console.log('Encrypted Result:', encrypted); // We will see the result in the Terminal

    // 2. Decrypt
    const decrypted = decryptData(encrypted, key);

    // 3. Verification (This is the core of the Unit Test)
    expect(decrypted).toBe(message);
  });
});