import React, { useState } from "react";
import { ScrollView, Text } from "react-native";
import { analyzeResume, modeOf } from "../lib/engine";
import { pickPdf } from "../lib/files";
import type { StoredResume } from "../lib/schemas";
import { saveResume } from "../lib/storage";
import { Button, Card, ErrorText, Muted, Title, colors } from "../ui";
import ResumeView from "./ResumeView";

type Props = { email: string; apiKey: string | null; resume: StoredResume | null; onSaved: (r: StoredResume) => void; goSettings: () => void };

export default function ResumeTab({ email, apiKey, resume, onSaved, goSettings }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload() {
    setError(null);
    try {
      const file = await pickPdf();
      if (!file) return;
      setBusy(true);
      const profile = await analyzeResume(apiKey, file);
      const stored: StoredResume = { profile, fileName: file.name, updatedAt: new Date().toISOString() };
      await saveResume(email, stored);
      onSaved(stored);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card>
        <Title>Step 1: Your latest resume</Title>
        <Muted>
          {resume
            ? `Saved from ${resume.fileName} on ${new Date(resume.updatedAt).toLocaleDateString()}. Upload a newer PDF any time to replace it.`
            : "Upload your current resume as a PDF. R2GO reads it and saves the details on this phone."}
        </Muted>
        {modeOf(apiKey) === "basic" && (
          <Muted>
            Basic mode (free, no API key): R2GO reads the PDF on this phone. Check what it saved below. For better reading, add a Claude API key in{" "}
            <Text style={{ color: colors.primary }} onPress={goSettings}>Settings</Text>.
          </Muted>
        )}
        <ErrorText text={error} />
        <Button label={busy ? "Reading your resume..." : resume ? "Upload newer resume (PDF)" : "Upload resume (PDF)"} onPress={upload} busy={busy} />
      </Card>
      {resume && (
        <Card>
          <Title>What R2GO saved</Title>
          <ResumeView r={resume.profile} />
        </Card>
      )}
    </ScrollView>
  );
}
