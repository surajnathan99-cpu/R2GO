import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { login, register } from "../lib/auth";
import { Button, Card, ErrorText, Field, Muted, colors } from "../ui";

export default function AuthScreen({ onSignedIn }: { onSignedIn: (email: string) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    if (mode === "register" && password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      onSignedIn(mode === "login" ? await login(email, password) : await register(email, password));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 60 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: "center", marginBottom: 24 }}>
          <Text style={{ fontSize: 40, fontWeight: "800", color: colors.primary }}>R2GO</Text>
          <Muted>Tailor your resume to any job, ATS-ready.</Muted>
        </View>
        <Card>
          <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 12 }}>{mode === "login" ? "Sign in" : "Create account"}</Text>
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 8 characters" />
          {mode === "register" && <Field label="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry />}
          <ErrorText text={error} />
          <Button label={mode === "login" ? "Sign in" : "Create account"} onPress={submit} busy={busy} />
          <Button
            kind="secondary"
            label={mode === "login" ? "New here? Create an account" : "Have an account? Sign in"}
            onPress={() => { setMode(mode === "login" ? "register" : "login"); setError(null); }}
          />
        </Card>
        <Muted>Your account and data are stored only on this phone.</Muted>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
