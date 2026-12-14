import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { currentSession, logout } from "./src/lib/auth";
import type { StoredResume, TailoredRecord } from "./src/lib/schemas";
import { getApiKey, getHistory, getResume } from "./src/lib/storage";
import AuthScreen from "./src/screens/AuthScreen";
import HistoryTab from "./src/screens/HistoryTab";
import ResumeTab from "./src/screens/ResumeTab";
import SettingsTab from "./src/screens/SettingsTab";
import TailorTab from "./src/screens/TailorTab";
import { colors } from "./src/ui";

type Tab = "resume" | "tailor" | "history" | "settings";
const TABS: { id: Tab; label: string }[] = [
  { id: "resume", label: "My Resume" },
  { id: "tailor", label: "Tailor" },
  { id: "history", label: "History" },
  { id: "settings", label: "Settings" },
];

export default function App() {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("resume");
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [resume, setResume] = useState<StoredResume | null>(null);
  const [history, setHistory] = useState<TailoredRecord[]>([]);

  const load = useCallback(async (who: string) => {
    const [k, r, h] = await Promise.all([getApiKey(who), getResume(who), getHistory(who)]);
    setApiKey(k); setResume(r); setHistory(h);
    setTab(!k ? "settings" : r ? "tailor" : "resume");
  }, []);

  useEffect(() => {
    (async () => {
      const who = await currentSession();
      if (who) { setEmail(who); await load(who); }
      setReady(true);
    })();
  }, [load]);

  if (!ready) {
    return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
        {!email ? (
          <AuthScreen onSignedIn={async (who) => { setEmail(who); await load(who); }} />
        ) : (
          <>
            <View style={styles.header}><Text style={styles.brand}>R2GO</Text></View>
            <View style={{ flex: 1 }}>
              {tab === "resume" && <ResumeTab email={email} apiKey={apiKey} resume={resume} onSaved={setResume} goSettings={() => setTab("settings")} />}
              {tab === "tailor" && (
                <TailorTab email={email} apiKey={apiKey} resume={resume} goResume={() => setTab("resume")} goSettings={() => setTab("settings")}
                  onCreated={async () => setHistory(await getHistory(email))} />
              )}
              {tab === "history" && <HistoryTab email={email} history={history} onChange={async () => setHistory(await getHistory(email))} />}
              {tab === "settings" && (
                <SettingsTab email={email} apiKey={apiKey} onKeySaved={setApiKey}
                  onDataCleared={() => { setResume(null); setHistory([]); }}
                  onLogout={async () => { await logout(); setEmail(null); setResume(null); setHistory([]); setApiKey(null); }} />
              )}
            </View>
            <View style={styles.tabbar}>
              {TABS.map((t) => (
                <Pressable key={t.id} style={styles.tab} onPress={() => setTab(t.id)} accessibilityRole="tab" accessibilityState={{ selected: tab === t.id }}>
                  <Text style={[styles.tabText, tab === t.id && styles.tabActive]}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  brand: { fontSize: 22, fontWeight: "800", color: colors.primary },
  tabbar: { flexDirection: "row", borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  tab: { flex: 1, alignItems: "center", paddingVertical: 12 },
  tabText: { color: colors.muted, fontWeight: "600", fontSize: 13 },
  tabActive: { color: colors.primary },
});
