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
        <Title>Claude API key</Title>
        <Muted>R2GO uses Claude to read resumes and job ads. The key is kept in this phone's secure storage.</Muted>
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
