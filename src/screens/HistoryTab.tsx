import React, { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { exportResumePdf, sharePdf } from "../lib/pdf";
import type { TailoredRecord } from "../lib/schemas";
import { deleteHistory } from "../lib/storage";
import { Button, Card, ErrorText, Muted, Title } from "../ui";

export default function HistoryTab({ email, history, onChange }: { email: string; history: TailoredRecord[]; onChange: () => void }) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function download(r: TailoredRecord) {
    setError(null); setBusyId(r.id);
    try { await sharePdf(await exportResumePdf(r.tailored.resume)); }
    catch (e) { setError((e as Error).message); }
    finally { setBusyId(null); }
  }

  function remove(r: TailoredRecord) {
    Alert.alert("Delete this resume?", r.job.jobTitle, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => { await deleteHistory(email, r.id); onChange(); } },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <ErrorText text={error} />
      {history.length === 0 && (<Card><Title>No tailored resumes yet</Title><Muted>Resumes you create appear here so you can download them again.</Muted></Card>)}
      {history.map((r) => (
        <Card key={r.id}>
          <Title>{r.job.jobTitle || "Job"}{r.job.company ? ` at ${r.job.company}` : ""}</Title>
          <Muted>{new Date(r.createdAt).toLocaleString()} · {r.tailored.matchedKeywords.length} keywords matched</Muted>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <View style={{ flex: 2 }}><Button label="Download PDF" onPress={() => download(r)} busy={busyId === r.id} /></View>
            <View style={{ flex: 1 }}><Button kind="secondary" label="Delete" onPress={() => remove(r)} /></View>
          </View>
        </Card>
      ))}
      <Text />
    </ScrollView>
  );
}
