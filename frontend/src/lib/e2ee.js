const DB_NAME = "alap-e2ee";
const DB_VERSION = 1;
const STORE_NAME = "keys";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const openDb = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const idbGet = async (key) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

const idbSet = async (key, value) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const bytesToBase64 = (bytes) => {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
};

const base64ToBytes = (value) => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

const generateKeyPair = () =>
  crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey", "deriveBits"],
  );

const importPublicKey = (jwk) =>
  crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    [],
  );

const importPrivateKey = (jwk) =>
  crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey", "deriveBits"],
  );

const deriveChatKey = (privateKey, publicKey) =>
  crypto.subtle.deriveKey(
    { name: "ECDH", public: publicKey },
    privateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );

const encryptBytes = async (key, bytes) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    bytes,
  );
  return {
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    iv: bytesToBase64(iv),
  };
};

const decryptBytes = async (key, ciphertext, iv) => {
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBytes(iv) },
    key,
    base64ToBytes(ciphertext),
  );
  return new Uint8Array(plaintext);
};

export const initializeE2EE = async (userId, serverPublicKey) => {
  if (!userId) throw new Error("Missing user id");

  let record = await idbGet(`user:${userId}`);

  if (!record) {
    const keyPair = await generateKeyPair();
    const publicJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
    const privateJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);

    record = { publicJwk, privateJwk };
    await idbSet(`user:${userId}`, record);
  }

  return record.publicJwk;
};

export const getStoredKeys = async (userId) => {
  const record = await idbGet(`user:${userId}`);
  if (!record) throw new Error("E2EE keys are not initialized");
  return {
    publicKey: await importPublicKey(record.publicJwk),
    privateKey: await importPrivateKey(record.privateJwk),
    publicJwk: record.publicJwk,
  };
};

export const encryptForUser = async (userId, recipientPublicJwk, value) => {
  const { privateKey, publicJwk } = await getStoredKeys(userId);
  const recipientPublicKey = await importPublicKey(recipientPublicJwk);
  const chatKey = await deriveChatKey(privateKey, recipientPublicKey);
  const result = await encryptBytes(chatKey, textEncoder.encode(value));

  return {
    ...result,
    senderPublicKey: publicJwk,
  };
};

export const decryptFromUser = async (
  userId,
  senderPublicJwk,
  ciphertext,
  iv,
) => {
  const { privateKey } = await getStoredKeys(userId);
  const senderPublicKey = await importPublicKey(senderPublicJwk);
  const chatKey = await deriveChatKey(privateKey, senderPublicKey);
  const plaintext = await decryptBytes(chatKey, ciphertext, iv);
  return textDecoder.decode(plaintext);
};

export const encryptImageForUser = async (userId, recipientPublicJwk, dataUrl) => {
  const comma = dataUrl.indexOf(",");
  if (comma === -1) throw new Error("Invalid image data");

  const header = dataUrl.slice(0, comma);
  const base64 = dataUrl.slice(comma + 1);
  const mime = header.match(/^data:([^;]+);/)?.[1] || "application/octet-stream";

  const { privateKey, publicJwk } = await getStoredKeys(userId);
  const recipientPublicKey = await importPublicKey(recipientPublicJwk);
  const chatKey = await deriveChatKey(privateKey, recipientPublicKey);

  const result = await encryptBytes(chatKey, base64ToBytes(base64));

  return {
    ...result,
    mime,
    senderPublicKey: publicJwk,
  };
};

export const decryptImageFromUser = async (
  userId,
  senderPublicJwk,
  ciphertext,
  iv,
  mime,
) => {
  const { privateKey } = await getStoredKeys(userId);
  const senderPublicKey = await importPublicKey(senderPublicJwk);
  const chatKey = await deriveChatKey(privateKey, senderPublicKey);
  const plaintext = await decryptBytes(chatKey, ciphertext, iv);

  return `data:${mime || "application/octet-stream"};base64,${bytesToBase64(plaintext)}`;
};


export const encryptForRecipients = async (userId, recipients, value) => {
  const result = {};
  for (const recipient of recipients) {
    if (!recipient?._id || !recipient?.e2eePublicKey) {
      throw new Error(`E2EE public key is missing for ${recipient?.name || "a chat participant"}`);
    }
    result[recipient._id] = await encryptForUser(
      userId,
      recipient.e2eePublicKey,
      value,
    );
  }
  return JSON.stringify(result);
};

export const encryptImageForRecipients = async (userId, recipients, dataUrl) => {
  const result = {};
  for (const recipient of recipients) {
    if (!recipient?._id || !recipient?.e2eePublicKey) {
      throw new Error(`E2EE public key is missing for ${recipient?.name || "a chat participant"}`);
    }
    result[recipient._id] = await encryptImageForUser(
      userId,
      recipient.e2eePublicKey,
      dataUrl,
    );
  }
  return JSON.stringify(result);
};

export const decryptEnvelopeForUser = async (userId, envelopeJson) => {
  if (!envelopeJson) return "";
  let envelope;
  try {
    envelope = JSON.parse(envelopeJson);
  } catch {
    // Backward compatibility for messages created before E2EE was enabled.
    return envelopeJson;
  }
  const item = envelope[userId];
  if (!item) throw new Error("This message was not encrypted for this device");
  return decryptFromUser(
    userId,
    item.senderPublicKey,
    item.ciphertext,
    item.iv,
  );
};

export const decryptImageEnvelopeForUser = async (userId, envelopeJson) => {
  if (!envelopeJson) return null;
  if (envelopeJson.startsWith("http://") || envelopeJson.startsWith("https://") || envelopeJson.startsWith("data:")) {
    // Backward compatibility for images sent before E2EE.
    return envelopeJson;
  }
  let envelope;
  try {
    envelope = JSON.parse(envelopeJson);
  } catch {
    return null;
  }
  const item = envelope[userId];
  if (!item) throw new Error("This image was not encrypted for this device");
  return decryptImageFromUser(
    userId,
    item.senderPublicKey,
    item.ciphertext,
    item.iv,
    item.mime,
  );
};
