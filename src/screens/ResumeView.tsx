import React from "react";
import { Text, View } from "react-native";
import type { ResumeProfile } from "../lib/schemas";
import { Chips, s } from "../ui";

// Read-only preview of structured resume data.
export default function ResumeView({ r }: { r: ResumeProfile }) {
  return (
    <View>
      <Text style={{ fontSize: 20, fontWeight: "700" }}>{r.fullName || "Unnamed"}</Text>
      {!!r.headline && <Text style={s.body}>{r.headline}</Text>}
      <Text style={[s.body, { color: "#6B7280" }]}>{[r.email, r.phone, r.location].filter(Boolean).join(" | ")}</Text>
      {!!r.summary && (<><Text style={s.h3}>Summary</Text><Text style={s.body}>{r.summary}</Text></>)}
      <Text style={s.h3}>Skills</Text>
      <Chips items={r.skills} />
      {r.experience.length > 0 && <Text style={s.h3}>Experience</Text>}
      {r.experience.map((e, i) => (
        <View key={i} style={{ marginBottom: 8 }}>
          <Text style={[s.body, { fontWeight: "600" }]}>{e.title}, {e.company}</Text>
          <Text style={[s.body, { color: "#6B7280" }]}>{[e.startDate, e.endDate].filter(Boolean).join(" - ")}</Text>
          {e.bullets.map((b, j) => (<Text key={j} style={s.body}>{"• "}{b}</Text>))}
        </View>
      ))}
      {r.education.length > 0 && <Text style={s.h3}>Education</Text>}
      {r.education.map((e, i) => (
        <Text key={i} style={s.body}>{e.degree}, {e.institution} {[e.startDate, e.endDate].filter(Boolean).join(" - ")}</Text>
      ))}
      {r.certifications.length > 0 && (<><Text style={s.h3}>Certifications</Text><Chips items={r.certifications} /></>)}
    </View>
  );
}
