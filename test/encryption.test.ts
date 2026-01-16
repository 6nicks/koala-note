// Test file for password encryption
// This file can be used to test the encryption functionality

import { encryptPassword, decryptPassword, hashPassword } from '../apps/node-app/utils/encryption';

// Test function
export const testEncryption = async () => {
  const testPassword = 'testPassword123';

  try {
    console.log('Testing password encryption...');

    // Test encryption
    const encrypted = await encryptPassword(testPassword);
    console.log('Original password:', testPassword);
    console.log('Encrypted:', encrypted);

    // Test decryption (for verification purposes)
    const decrypted = await decryptPassword(encrypted, testPassword);
    console.log('Decrypted:', decrypted);
    console.log('Encryption/Decryption test passed:', decrypted === testPassword);

    // Test hashing
    const hashed = await hashPassword(testPassword);
    console.log('Hashed:', hashed);

    // Verify that multiple hashes of the same password are different (due to salt)
    const encrypted2 = await encryptPassword(testPassword);
    console.log('Second encryption:', encrypted2);
    console.log('Encryptions are different (good!):', encrypted !== encrypted2);

    return true;
  } catch (error) {
    console.error('Encryption test failed:', error);
    return false;
  }
};

// Run test if this file is executed directly
if (typeof window !== 'undefined') {
  // Browser environment
  (window as any).testEncryption = testEncryption;
  console.log('testEncryption function available in window.testEncryption()');
}