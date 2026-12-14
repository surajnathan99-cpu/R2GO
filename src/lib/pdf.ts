import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import type { ResumeProfile } from "./schemas";

// ATS-friendly layout: one column, standard section headings, real text
// (no images, tables, icons or text boxes), common font, simple bullets.

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function dates(a: string, b: string): string {
  return [a, b].filter((x) => x.trim()).map(esc).join(" - ");
}

function bullets(items: string[]): string {
  const list = items.filter((x) => x.trim());
  return list.length ? "<ul>" + list.map((b) => `<li>${esc(b)}</li>`).join("") + "</ul>" : "";
}

function section(title: string, body: string): string {
  return body.trim() ? `<h2>${title}</h2>${body}` : "";
}

export function resumeHtml(r: ResumeProfile): string {
  const contact = [r.email, r.phone, r.location, ...r.links].filter((x) => x.trim()).map(esc).join(" | ");
  const exp = r.experience
    .map(
      (e) => `<div class="item"><div class="row"><b>${esc(e.title)}</b><span>${dates(e.startDate, e.endDate)}</span></div>
      <div class="sub">${[e.company, e.location].filter((x) => x.trim()).map(esc).join(", ")}</div>${bullets(e.bullets)}</div>`,
    )
    .join("");
  const edu = r.education
    .map(
      (e) => `<div class="item"><div class="row"><b>${esc(e.degree)}</b><span>${dates(e.startDate, e.endDate)}</span></div>
      <div class="sub">${[e.institution, e.location].filter((x) => x.trim()).map(esc).join(", ")}</div>${bullets(e.details)}</div>`,
    )
    .join("");
  const proj = r.projects
    .map((p) => `<div class="item"><b>${esc(p.name)}</b>${p.description ? `<div>${esc(p.description)}</div>` : ""}${bullets(p.bullets)}</div>`)
    .join("");
  const list = (xs: string[]) => (xs.filter((x) => x.trim()).length ? `<p>${xs.filter((x) => x.trim()).map(esc).join(", ")}</p>` : "");

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    @page { margin: 0.6in; }
    body { font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; color: #000; line-height: 1.35; }
    h1 { font-size: 18pt; margin: 0; text-align: center; }
    .headline { text-align: center; font-size: 11pt; margin: 2px 0; }
    .contact { text-align: center; font-size: 9.5pt; margin-bottom: 8px; }
    h2 { font-size: 11.5pt; text-transform: uppercase; border-bottom: 1px solid #000; margin: 12px 0 4px; padding-bottom: 1px; }
    .item { margin-bottom: 6px; page-break-inside: avoid; }
    .row { display: flex; justify-content: space-between; }
    .sub { font-style: italic; }
    ul { margin: 2px 0 0 18px; padding: 0; } li { margin: 1px 0; }
    p { margin: 2px 0; }
  </style></head><body>
    <h1>${esc(r.fullName)}</h1>
    ${r.headline ? `<div class="headline">${esc(r.headline)}</div>` : ""}
    <div class="contact">${contact}</div>
    ${section("Professional Summary", r.summary ? `<p>${esc(r.summary)}</p>` : "")}
    ${section("Skills", list(r.skills))}
    ${section("Work Experience", exp)}
    ${section("Education", edu)}
    ${section("Certifications", bullets(r.certifications))}
    ${section("Projects", proj)}
    ${section("Languages", list(r.languages))}
    ${section("Awards", bullets(r.awards))}
  </body></html>`;
}

export async function exportResumePdf(r: ResumeProfile): Promise<string> {
  // US Letter at 72 PPI (expo-print default). Use 595 x 842 for A4.
  const { uri } = await Print.printToFileAsync({ html: resumeHtml(r), width: 612, height: 792 });
  return uri;
}

export async function sharePdf(uri: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Save or share your resume" });
  } else {
    throw new Error("Sharing is not available on this device.");
  }
}
