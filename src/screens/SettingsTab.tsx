import React, { useState } from "react";
import { Alert, Linking, ScrollView, Text } from "react-native";
import { clearUserData, setApiKey } from "../lib/storage";
import { Button, Card, Field, Muted, Title, colors } from "../ui";

type Props = { email: string; apiKey: string | null; onKeySaved: (k: string | null) => void; onDataCleared: () => void; onLogout: () => void };

export default function SettingsTab({ email, apiKey, onKeySaved, onDataCleared, onLogout }: Props) {
  const [key, setKey] = useState(apiKey ?? "");
  const [saved, setSaved] = useState(false);

  async function save() {
    await setApiKey(email, key);
    onKeySaved(key.trim() || null);
    setSaved(true);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Card>
        <Title>Account</Title>
        <Muted>Signed in as {email}</Muted>
        <Button kind="secondary" label="Sign out" onPress={onLogout} />
      </Card>
      <Card>
        <Title>Mode: {apiKey ? "Smart (Claude)" : "Basic (free)"}</Title>
        <Muted>
          Basic mode needs no key. It reads text PDFs and job ad photos on this phone, matches the job's keywords and reorders your resume, but does not reword it.
        </Muted>
        <Muted>
          Smart mode (optional): save your own Claude API key and Claude reads your resume and the job ad and rewrites your resume for the job. Usage is billed to your Claude account. The key is kept in this phone's secure storage. Clear the key to go back to Basic mode.
        </Muted>
        <Text style={{ color: colors.primary, marginVertical: 8 }} onPress={() => Linking.openURL("https://platform.claude.com/settings/keys")}>
          Get an API key from the Claude Console
        </Text>
        <Field label="API key" value={key} onChangeText={(t) => { setKey(t); setSaved(false); }} autoCapitalize="none" autoCorrect={false} secureTextEntry placeholder="sk-ant-..." />
        <Button label={saved ? "Saved" : "Save key"} onPress={save} />
      </Card>
      <Card>
        <Title>Your data</Title>
        <Muted>Delete your saved resume and all tailored resumes from this phone.</Muted>
        <Button
          kind="danger"
          label="Delete my resume data"
          onPress={() =>
            Alert.alert("Delete all resume data?", "This cannot be undone.", [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: async () => { await clearUserData(email); onDataCleared(); } },
            ])
          }
        />
      </Card>
    </ScrollView>
  );
}
