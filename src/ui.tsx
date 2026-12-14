import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

export const colors = {
  bg: "#F5F7FB",
  card: "#FFFFFF",
  primary: "#1E5EFF",
  primaryDark: "#1546C2",
  text: "#111827",
  muted: "#6B7280",
  border: "#E5E7EB",
  danger: "#DC2626",
  success: "#059669",
};

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={s.card}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={s.title}>{children}</Text>;
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <Text style={s.muted}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  kind = "primary",
  disabled,
  busy,
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  busy?: boolean;
}) {
  const bg = kind === "primary" ? colors.primary : kind === "danger" ? colors.danger : colors.card;
  const fg = kind === "secondary" ? colors.primary : "#fff";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        kind === "secondary" && { borderWidth: 1, borderColor: colors.primary },
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, ...rest } = props;
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.muted} style={s.input} {...rest} />
    </View>
  );
}

export function ErrorText({ text }: { text: string | null }) {
  return text ? <Text style={s.error}>{text}</Text> : null;
}

export function Chips({ items, color = colors.primary }: { items: string[]; color?: string }) {
  if (!items.length) return <Muted>None</Muted>;
  return (
    <View style={s.chips}>
      {items.map((t, i) => (
        <View key={i} style={[s.chip, { borderColor: color }]}>
          <Text style={{ color, fontSize: 12 }}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

export const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 6 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  btn: { borderRadius: 10, paddingVertical: 13, alignItems: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontWeight: "600" },
  label: { fontSize: 13, color: colors.muted, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, fontSize: 16, color: colors.text, backgroundColor: "#fff" },
  error: { color: colors.danger, marginTop: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  h3: { fontWeight: "700", color: colors.text, marginTop: 10, marginBottom: 2 },
  body: { color: colors.text, fontSize: 14, lineHeight: 20 },
});
