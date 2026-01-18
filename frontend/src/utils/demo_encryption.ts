import { encryptData, decryptData } from './crypto';
import type { Activity } from '../types/activity';

// Example of how we would use the encryption in the real app flow
// This logic would live in the ActivityTracker service or hook

export const logActivitySecurely = async (activity: Activity, masterKey: string) => {
    // 1. Encrypt sensitive fields
    const encryptedActivity = {
        ...activity,
        name: encryptData(activity.name, masterKey),
        // timestamp is metadata, arguably could keep plain for sorting, 
        // or encrypt if strict privacy needed, user requirement said "Session Title, App Names, and File Paths"
        // simulating file path if it existed in generic Activity
    };

    console.log('Original:', activity);
    console.log('Encrypted Payload to Backend:', encryptedActivity);

    // 2. Simulate Backend Storage
    // await api.post('/activity', encryptedActivity);

    // 3. Simulate Decryption on Dashboard load
    const decryptedName = decryptData(encryptedActivity.name, masterKey);
    console.log('Decrypted Name for UI:', decryptedName);
};
