import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import type { InputFile } from "./claude";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;

// uri points at the picked file on this phone (used by Basic mode for on-device text reading).
export type PickedFile = InputFile & { name: string; uri: string };

export async function pickPdf(): Promise<PickedFile | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.length) return null;
  const a = res.assets[0];
  return { name: a.name, uri: a.uri, mediaType: "application/pdf", base64: await new File(a.uri).base64() };
}

export async function pickJobDocument(): Promise<PickedFile[]> {
  const res = await DocumentPicker.getDocumentAsync({
    type: ["application/pdf", ...IMAGE_TYPES],
    copyToCacheDirectory: true,
    multiple: true,
  });
  if (res.canceled || !res.assets?.length) return [];
  const out: PickedFile[] = [];
  for (const a of res.assets) {
    const mt = (a.mimeType ?? "").toLowerCase();
    const mediaType = (mt === "application/pdf" || (IMAGE_TYPES as readonly string[]).includes(mt) ? mt : null) as PickedFile["mediaType"] | null;
    if (!mediaType) throw new Error(`${a.name}: only PDF, JPG, PNG, GIF or WEBP files are supported.`);
    out.push({ name: a.name, uri: a.uri, mediaType, base64: await new File(a.uri).base64() });
  }
  return out;
}

async function fromImagePicker(res: ImagePicker.ImagePickerResult): Promise<PickedFile[]> {
  if (res.canceled) return [];
  return res.assets
    .filter((a) => a.base64)
    .map((a, i) => ({ name: a.fileName ?? `photo-${i + 1}.jpg`, uri: a.uri, mediaType: "image/jpeg" as const, base64: a.base64 as string }));
}

export async function pickJobPhotos(): Promise<PickedFile[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error("Allow photo access to pick a job ad image.");
  return fromImagePicker(
    await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], base64: true, quality: 0.8, allowsMultipleSelection: true }),
  );
}

export async function takeJobPhoto(): Promise<PickedFile[]> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) throw new Error("Allow camera access to scan a job ad.");
  return fromImagePicker(await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], base64: true, quality: 0.8 }));
}
