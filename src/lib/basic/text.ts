import type { PickedFile } from "../files";

// The native modules are loaded only when used, so the app still starts in Expo Go
// (which does not include them); Basic mode then asks for a development build.
const NEEDS_BUILD = "Basic mode needs the installed R2GO app (it does not run in Expo Go). Use the APK build, or add a Claude API key in Settings.";

function pdfModule(): typeof import("expo-pdf-text-extract") {
  const m = require("expo-pdf-text-extract") as typeof import("expo-pdf-text-extract");
  if (!m.isAvailable()) throw new Error(NEEDS_BUILD);
  return m;
}

function ocrModule(): typeof import("expo-text-extractor") {
  try {
    return require("expo-text-extractor") as typeof import("expo-text-extractor");
  } catch {
    throw new Error(NEEDS_BUILD);
  }
}

// Basic mode: read text on this phone, with no internet and no API key.
// PDFs: the text layer is read directly (scanned PDFs have none).
// Images: on-device OCR (ML Kit on Android, Apple Vision on iOS).

const SCAN_HINT = "It may be a scanned image. Upload a PDF made from a document (not a scan), or add a Claude API key in Settings to use Smart mode.";

export async function readPdfText(file: PickedFile): Promise<string> {
  const { extractText } = pdfModule();
  let text = "";
  try {
    text = await extractText(file.uri);
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "PASSWORD_REQUIRED" || code === "INCORRECT_PASSWORD") throw new Error(`${file.name} is password protected. Remove the password and try again.`);
    throw new Error(`Could not read ${file.name} on this phone. ${(e as Error).message ?? ""}`.trim());
  }
  if (text.replace(/\s/g, "").length < 40) throw new Error(`${file.name} has no readable text. ${SCAN_HINT}`);
  return text;
}

export async function readImageText(file: PickedFile): Promise<string> {
  const { extractTextFromImage, isSupported } = ocrModule();
  if (!isSupported) throw new Error("Reading text from photos is not supported on this phone. Add a Claude API key in Settings to use Smart mode.");
  const blocks = await extractTextFromImage(file.uri);
  return blocks.join("\n");
}

export async function readFileText(file: PickedFile): Promise<string> {
  if (file.mediaType === "application/pdf") return readPdfText(file);
  return readImageText(file);
}
