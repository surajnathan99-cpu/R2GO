import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

// Local-only email + password accounts. Passwords are never stored:
// only a random salt and an iterated SHA-256 hash, kept in the device's
// secure keystore (iOS Keychain / Android Keystore).

const SESSION_KEY = "r2go.session";
const HASH_ROUNDS = 2000;

type StoredAccount = { email: string; salt: string; hash: string };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function sha256(text: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);
}

// SecureStore keys may only contain letters, digits, ".", "-" and "_".
export async function userKey(email: string): Promise<string> {
  return (await sha256("r2go-user:" + normalizeEmail(email))).slice(0, 32);
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password: string, salt: string): Promise<string> {
  let h = await sha256(salt + ":" + password);
  for (let i = 0; i < HASH_ROUNDS; i++) h = await sha256(salt + h);
  return h;
}

export function validateCredentials(email: string, password: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))) return "Enter a valid email address.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  return null;
}

export async function register(email: string, password: string): Promise<string> {
  const err = validateCredentials(email, password);
  if (err) throw new Error(err);
  const key = "r2go.acct." + (await userKey(email));
  if (await SecureStore.getItemAsync(key)) throw new Error("An account with this email already exists on this phone.");
  const salt = toHex(await Crypto.getRandomBytesAsync(16));
  const account: StoredAccount = { email: normalizeEmail(email), salt, hash: await hashPassword(password, salt) };
  await SecureStore.setItemAsync(key, JSON.stringify(account));
  await SecureStore.setItemAsync(SESSION_KEY, account.email);
  return account.email;
}

export async function login(email: string, password: string): Promise<string> {
  const key = "r2go.acct." + (await userKey(email));
  const raw = await SecureStore.getItemAsync(key);
  if (!raw) throw new Error("Email or password is incorrect.");
  const account = JSON.parse(raw) as StoredAccount;
  if ((await hashPassword(password, account.salt)) !== account.hash) {
    throw new Error("Email or password is incorrect.");
  }
  await SecureStore.setItemAsync(SESSION_KEY, account.email);
  return account.email;
}

export async function currentSession(): Promise<string | null> {
  return SecureStore.getItemAsync(SESSION_KEY);
}

export async function logout(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
