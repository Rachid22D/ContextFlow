import CryptoJS from 'crypto-js';

// Configuration constants for encryption
const PBKDF2_ITERATIONS = 10000;
const KEY_SIZE = 256 / 32; // 256-bit key
const SALT_SIZE = 128 / 8; // 128-bit salt

export const generateSalt = (): string => {
    return CryptoJS.lib.WordArray.random(SALT_SIZE).toString();
};

/**
 * Derives a 256-bit key from a password and salt using PBKDF2.
 */
export const deriveKey = (password: string, salt: string): string => {
    return CryptoJS.PBKDF2(password, salt, {
        keySize: KEY_SIZE,
        iterations: PBKDF2_ITERATIONS,
    }).toString();
};

/**
 * Encrypts an object or string using AES-256 (via crypto-js defaults).
 * Returns the ciphertext string.
 */
export const encryptData = (data: any, key: string): string => {
    try {
        const stringData = typeof data === 'string' ? data : JSON.stringify(data);
        return CryptoJS.AES.encrypt(stringData, key).toString();
    } catch (error) {
        console.error('Encryption failed:', error);
        return '';
    }
};

/**
 * Decrypts AES-256 encrypted ciphertext using the provided key.
 * Attempts to parse JSON if possible, otherwise returns string.
 */
export const decryptData = <T = any>(ciphertext: string, key: string): T | null => {
    if (!ciphertext || !key) return null;

    try {
        const bytes = CryptoJS.AES.decrypt(ciphertext, key);
        const decryptedString = bytes.toString(CryptoJS.enc.Utf8);

        if (!decryptedString) {
            // If bytes exist but string is empty, it's usually a wrong key
            console.warn('Decryption resulted in empty string. Incorrect key or corrupted data.');
            return null;
        }

        try {
            return JSON.parse(decryptedString) as T;
        } catch {
            return decryptedString as unknown as T;
        }
    } catch (error: any) {
        const maskedKey = key.substring(0, 4) + '...';
        if (error.message && error.message.includes('Malformed UTF-8 data')) {
            console.error(`Decryption failed: Key mismatch (Key: ${maskedKey}). This data was likely encrypted with a different password or salt.`);
        } else {
            console.error('Decryption failed:', error);
        }
        return null;
    }
};
