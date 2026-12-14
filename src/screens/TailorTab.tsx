import React, { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { analyzeJob, tailorResume } from "../lib/claude";
import { pickJobDocument, pickJobPhotos, takeJobPhoto, type PickedFile } from "../lib/files";
import { exportResumePdf, sharePdf } from "../lib/pdf";
import type { JobRequirements, StoredResume, TailoredRecord } from "../lib/schemas";
import { addHistory } from "../lib/storage";
import { Button, Card, Chips, ErrorText, Muted, Title, colors, s } from "../ui";
import ResumeView from "./ResumeView";

type Props = { email: string; apiKey: string | null; resume: StoredResume | null; goResume: () => void; goSettings: () => void; onCreated: () => void };

export default function TailorTab({ email, apiKey, resume, goResume, goSettings, onCreated }: Props) {
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [job, setJob] = useState<JobRequirements | null>(null);
  const [record, setRecord] = useState<TailoredRecord | null>(null);
  const [busy, setBusy] = useState<null | "job" | "tailor" | "pdf">(null);
  const [error, setError] = useState<string | null>(null);

  async function add(getter: () => Promise<PickedFile[]>) {
    setError(null);
    try {
      const picked = await getter();
      if (picked.length) { setFiles((f) => [...f, ...picked]); setJob(null); setRecord(null); }
    } catch (e) { setError((e as Error).message); }
  }

  async function scan() {
    if (!apiKey) return Alert.alert("Claude API key needed", "Add your Claude API key in Settings first.", [{ text: "Open Settings", onPress: goSettings }]);
    setError(null); setBusy("job");
    try { setJob(await analyzeJob(apiKey, files)); setRecord(null); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(null); }
  }

  async function tailor() {
    if (!apiKey || !resume || !job) return;
    setError(null); setBusy("tailor");
    try {
      const tailored = await tailorResume(apiKey, resume.profile, job);
      const rec: TailoredRecord = { id: String(Date.now()), createdAt: new Date().toISOString(), job, tailored };
      await addHistory(email, rec);
      setRecord(rec);
      onCreated();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(null); }
  }

  async function exportPdf() {
    if (!record) return;
    setError(null); setBusy("pdf");
    try { await sharePdf(await exportResumePdf(record.tailored.resume)); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(null); }
  }

  if (!resume) {
    return (
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Card>
          <Title>Upload your resume first</Title>
          <Muted>R2GO needs your latest resume before it can tailor one for a job.</Muted>
          <Button label="Go to My Resume" onPress={goResume} />
        </Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card>
        <Title>Step 2: Job vacancy</Title>
        <Muted>Add the job ad as a photo, screenshot or PDF. You can add several pages.</Muted>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1 }}><Button kind="secondary" label="Camera" onPress={() => add(takeJobPhoto)} /></View>
          <View style={{ flex: 1 }}><Button kind="secondary" label="Photos" onPress={() => add(pickJobPhotos)} /></View>
          <View style={{ flex: 1 }}><Button kind="secondary" label="Files" onPress={() => add(pickJobDocument)} /></View>
        </View>
        {files.map((f, i) => (
          <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
            <Text style={s.body} numberOfLines={1}>{f.mediaType === "application/pdf" ? "PDF" : "Image"}: {f.name}</Text>
            <Pressable onPress={() => { setFiles(files.filter((_, j) => j !== i)); setJob(null); setRecord(null); }}>
              <Text style={{ color: colors.danger }}>Remove</Text>
            </Pressable>
          </View>
        ))}
        <Button label={busy === "job" ? "Scanning job ad..." : "Scan job requirements"} onPress={scan} disabled={!files.length} busy={busy === "job"} />
      </Card>

      {job && (
        <Card>
          <Title>{job.jobTitle || "Job"}{job.company ? ` at ${job.company}` : ""}</Title>
          {!!job.summary && <Text style={s.body}>{job.summary}</Text>}
          <Text style={s.h3}>Required skills</Text><Chips items={job.requiredSkills} />
          <Text style={s.h3}>ATS keywords</Text><Chips items={job.keywords} />
          <Button label={busy === "tailor" ? "Tailoring your resume..." : "Step 3: Create tailored resume"} onPress={tailor} busy={busy === "tailor"} />
        </Card>
      )}

      {record && (
        <>
          <Card>
            <Title>Keyword match</Title>
            <Text style={s.h3}>Matched</Text><Chips items={record.tailored.matchedKeywords} color={colors.success} />
            <Text style={s.h3}>Not found in your resume</Text><Chips items={record.tailored.missingKeywords} color={colors.danger} />
            {record.tailored.suggestions.length > 0 && <Text style={s.h3}>Tips</Text>}
            {record.tailored.suggestions.map((t, i) => (<Text key={i} style={s.body}>{"• "}{t}</Text>))}
            <Button label="Download ATS resume (PDF)" onPress={exportPdf} busy={busy === "pdf"} />
          </Card>
          <Card>
            <Title>Preview</Title>
            <ResumeView r={record.tailored.resume} />
          </Card>
        </>
      )}
      <ErrorText text={error} />
    </ScrollView>
  );
}
