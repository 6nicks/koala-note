/**
 * Password encryption utilities using crypto-js library
 * This provides client-side encryption before sending passwords to the server
 */

import CryptoJS from 'crypto-js';

// 生成随机盐值
const generateSalt = (): string => {
  return CryptoJS.lib.WordArray.random(16).toString();
};

// 使用 PBKDF2 从密码和盐值派生密钥
const deriveKey = (password: string, salt: string): string => {
  // crypto-js 的 PBKDF2 实现
  return CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32, // 256 bits = 8 words
    iterations: 100000
  }).toString();
};

// 使用派生密钥加密密码
const encryptWithKey = (password: string, key: string): { encrypted: string; iv: string } => {
  // 生成随机 IV
  const iv = CryptoJS.lib.WordArray.random(16);
  
  // 使用 AES 加密
  const encrypted = CryptoJS.AES.encrypt(password, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return {
    encrypted: encrypted.ciphertext.toString(CryptoJS.enc.Hex),
    iv: iv.toString(CryptoJS.enc.Hex)
  };
};

// 主加密函数
export const encryptPassword = async (password: string): Promise<string> => {
  try {
    // 生成唯一的盐值
    const salt = generateSalt();

    // 从密码和盐值派生加密密钥
    const key = deriveKey(password, salt);

    // 加密密码
    const { encrypted, iv } = encryptWithKey(password, key);

    // 组合盐值、IV 和加密数据用于传输
    // 格式: salt:iv:encrypted
    return `${salt}:${iv}:${encrypted}`;
  } catch (error: any) {
    console.error('Password encryption failed:', error);
    const errorMessage = error?.message || 'Failed to encrypt password';
    throw new Error(errorMessage);
  }
};

// 解密函数（用于开发/测试目的）
export const decryptPassword = async (encryptedData: string, password: string): Promise<string> => {
  try {
    const [salt, iv, encrypted] = encryptedData.split(':');

    if (!salt || !iv || !encrypted) {
      throw new Error('Invalid encrypted data format');
    }

    // 使用相同的密码和盐值派生密钥
    const key = deriveKey(password, salt);

    // 将十六进制字符串转换回 WordArray
    const ivWordArray = CryptoJS.enc.Hex.parse(iv);
    const encryptedWordArray = CryptoJS.enc.Hex.parse(encrypted);

    // 创建加密对象
    const cipherParams = CryptoJS.lib.CipherParams.create({
      ciphertext: encryptedWordArray
    });

    // 解密数据
    const decrypted = CryptoJS.AES.decrypt(cipherParams, key, {
      iv: ivWordArray,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });

    // 转换回字符串
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error: any) {
    console.error('Password decryption failed:', error);
    throw new Error('Failed to decrypt password');
  }
};

// 使用 SHA-256 哈希密码（更简单的替代方案）
export const hashPassword = async (password: string): Promise<string> => {
  try {
    return CryptoJS.SHA256(password).toString();
  } catch (error: any) {
    console.error('Password hashing failed:', error);
    throw new Error('Failed to hash password');
  }
};
