import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { userKey } from "./auth";
import type { StoredResume, TailoredRecord } from "./schemas";

// All data stays on the phone. The API key is kept in secure storage;
// resume data and history are kept in app storage, per account.

export async function getApiKey(email: string): Promise<string | null> {
  return SecureStore.getItemAsync("r2go.apikey." + (await userKey(email)));
}

export async function setApiKey(email: string, key: string): Promise<void> {
  const k = "r2go.apikey." + (await userKey(email));
  if (key.trim()) await SecureStore.setItemAsync(k, key.trim());
  else await SecureStore.deleteItemAsync(k);
}

async function prefix(email: string) {
  return "r2go:" + (await userKey(email)) + ":";
}

export async function getResume(email: string): Promise<StoredResume | null> {
  const raw = await AsyncStorage.getItem((await prefix(email)) + "resume");
  return raw ? (JSON.parse(raw) as StoredResume) : null;
}

export async function saveResume(email: string, resume: StoredResume): Promise<void> {
  await AsyncStorage.setItem((await prefix(email)) + "resume", JSON.stringify(resume));
}

export async function getHistory(email: string): Promise<TailoredRecord[]> {
  const raw = await AsyncStorage.getItem((await prefix(email)) + "history");
  return raw ? (JSON.parse(raw) as TailoredRecord[]) : [];
}

export async function addHistory(email: string, rec: TailoredRecord): Promise<void> {
  const list = await getHistory(email);
  list.unshift(rec);
  await AsyncStorage.setItem((await prefix(email)) + "history", JSON.stringify(list.slice(0, 50)));
}

export async function deleteHistory(email: string, id: string): Promise<void> {
  const list = (await getHistory(email)).filter((r) => r.id !== id);
  await AsyncStorage.setItem((await prefix(email)) + "history", JSON.stringify(list));
}

export async function clearUserData(email: string): Promise<void> {
  const p = await prefix(email);
  await AsyncStorage.multiRemove([p + "resume", p + "history"]);
}
