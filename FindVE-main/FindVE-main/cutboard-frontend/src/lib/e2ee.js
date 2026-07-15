/**
 * End-to-End Encryption (E2EE) Utility
 * Implements RSA-OAEP for asymmetric key exchange and AES-GCM for message encryption.
 * Private keys are encrypted using a PIN-derived AES key via PBKDF2 before storage.
 */

// String to ArrayBuffer
const str2ab = (str) => {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0, strLen = str.length; i < strLen; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
};

// ArrayBuffer to String
const ab2str = (buf) => {
  return String.fromCharCode.apply(null, new Uint8Array(buf));
};

// ArrayBuffer to Base64
const ab2base64 = (buf) => {
  let binary = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
};

// Base64 to ArrayBuffer
const base642ab = (base64) => {
  const binary_string = window.atob(base64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes.buffer;
};

export const e2ee = {
  /**
   * Generate an RSA-OAEP Key Pair
   * @returns {Promise<{publicKey: CryptoKey, privateKey: CryptoKey}>}
   */
  generateKeyPair: async () => {
    return await window.crypto.subtle.generateKey(
      {
        name: 'RSA-OAEP',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['encrypt', 'decrypt']
    );
  },

  /**
   * Export CryptoKey to Base64 (SPKI for Public, PKCS8 for Private)
   */
  exportKey: async (key) => {
    const format = key.type === 'public' ? 'spki' : 'pkcs8';
    const exported = await window.crypto.subtle.exportKey(format, key);
    return ab2base64(exported);
  },

  /**
   * Import Base64 back to CryptoKey
   */
  importKey: async (base64, type) => {
    const format = type === 'public' ? 'spki' : 'pkcs8';
    const usage = type === 'public' ? ['encrypt'] : ['decrypt'];
    return await window.crypto.subtle.importKey(
      format,
      base642ab(base64),
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      true,
      usage
    );
  },

  /**
   * Derive an AES-GCM key from a 4-digit PIN using PBKDF2
   */
  deriveKeyFromPin: async (pin, saltBase64) => {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(pin),
      { name: 'PBKDF2' },
      false,
      ['deriveBits', 'deriveKey']
    );

    const salt = base642ab(saltBase64);

    return await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  },

  /**
   * Encrypt the Private Key with PIN to store in localStorage safely
   */
  encryptPrivateKeyWithPin: async (privateKeyBase64, pin) => {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const aesKey = await e2ee.deriveKeyFromPin(pin, ab2base64(salt));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    
    const enc = new TextEncoder();
    const encryptedContent = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      enc.encode(privateKeyBase64)
    );

    return {
      encryptedPrivateKey: ab2base64(encryptedContent),
      salt: ab2base64(salt),
      iv: ab2base64(iv)
    };
  },

  /**
   * Decrypt the Private Key from localStorage using PIN
   */
  decryptPrivateKeyWithPin: async (encryptedPayload, pin) => {
    try {
      const { encryptedPrivateKey, salt, iv } = encryptedPayload;
      const aesKey = await e2ee.deriveKeyFromPin(pin, salt);
      
      const decryptedBuffer = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: base642ab(iv) },
        aesKey,
        base642ab(encryptedPrivateKey)
      );

      const dec = new TextDecoder();
      return dec.decode(decryptedBuffer); // returns privateKeyBase64
    } catch (e) {
      throw new Error('Invalid PIN or corrupted key');
    }
  },

  /**
   * Envelope Encryption for a Message
   * Generates a random AES key, encrypts message, encrypts AES key with Receiver + Sender Pub Keys.
   */
  encryptMessage: async (text, receiverPubKeyBase64, senderPubKeyBase64) => {
    // 1. Generate random AES-GCM key for this message
    const aesKey = await window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt']
    );

    // 2. Encrypt the text payload
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const enc = new TextEncoder();
    const ciphertextBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      enc.encode(text)
    );

    // 3. Export the AES key
    const rawAesKey = await window.crypto.subtle.exportKey('raw', aesKey);

    // 4. Encrypt the AES key with Receiver's Public Key
    const receiverPubKey = await e2ee.importKey(receiverPubKeyBase64, 'public');
    const receiverEncKeyBuf = await window.crypto.subtle.encrypt(
      { name: 'RSA-OAEP' },
      receiverPubKey,
      rawAesKey
    );

    // 5. Encrypt the AES key with Sender's Public Key (so they can read their own sent messages)
    const senderPubKey = await e2ee.importKey(senderPubKeyBase64, 'public');
    const senderEncKeyBuf = await window.crypto.subtle.encrypt(
      { name: 'RSA-OAEP' },
      senderPubKey,
      rawAesKey
    );

    return {
      ciphertext: ab2base64(ciphertextBuf),
      iv: ab2base64(iv),
      receiver_enc_key: ab2base64(receiverEncKeyBuf),
      sender_enc_key: ab2base64(senderEncKeyBuf),
    };
  },

  /**
   * Decrypt a Message Envelope
   */
  decryptMessage: async (ciphertextBase64, ivBase64, encAesKeyBase64, privateKeyBase64) => {
    try {
      // 1. Import Private Key
      const privateKey = await e2ee.importKey(privateKeyBase64, 'private');

      // 2. Decrypt the AES key
      const rawAesKey = await window.crypto.subtle.decrypt(
        { name: 'RSA-OAEP' },
        privateKey,
        base642ab(encAesKeyBase64)
      );

      // 3. Import AES key
      const aesKey = await window.crypto.subtle.importKey(
        'raw',
        rawAesKey,
        { name: 'AES-GCM' },
        false,
        ['decrypt']
      );

      // 4. Decrypt the ciphertext
      const plaintextBuf = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: base642ab(ivBase64) },
        aesKey,
        base642ab(ciphertextBase64)
      );

      const dec = new TextDecoder();
      return dec.decode(plaintextBuf);
    } catch (e) {
      console.error('Decryption failed', e);
      return '[Message cannot be decrypted]';
    }
  }
};
