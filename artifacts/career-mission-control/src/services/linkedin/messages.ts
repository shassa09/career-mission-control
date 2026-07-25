/**
 * messages.ts
 *
 * Parses Messages.csv from a LinkedIn export — METADATA ONLY.
 *
 * Only extracts: participant name, most recent timestamp, and message count.
 * Message content is deliberately never read or stored.
 *
 * LinkedIn's Messages.csv format (as of 2024):
 * CONVERSATION ID,CONVERSATION TITLE,FROM,SENDER PROFILE URL,TO,RECIPIENT PROFILE URLS,DATE,SUBJECT,CONTENT,FOLDER
 */

import type { MessageContact } from "@/types";
export type { MessageContact };

function parseLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      fields.push(current.trim().replace(/^"|"$/g, ""));
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim().replace(/^"|"$/g, ""));
  return fields;
}

export function parseMessagesCsv(csv: string): MessageContact[] {
  const lines = csv.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z]/g, ""));

  const idx = {
    from: headers.findIndex((h) => h === "from"),
    to: headers.findIndex((h) => h === "to"),
    date: headers.findIndex((h) => h === "date"),
    conversationId: headers.findIndex((h) => h.includes("conversationid")),
  };

  // Group by conversation: track participants and timestamps only
  const conversations = new Map<string, { participants: Set<string>; dates: string[] }>();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseLine(lines[i]);
    const convoId = idx.conversationId >= 0 ? (cols[idx.conversationId] ?? `row_${i}`) : `row_${i}`;
    const from = idx.from >= 0 ? (cols[idx.from] ?? "").trim() : "";
    const to = idx.to >= 0 ? (cols[idx.to] ?? "").trim() : "";
    const date = idx.date >= 0 ? (cols[idx.date] ?? "").trim() : "";

    if (!convoId) continue;

    if (!conversations.has(convoId)) {
      conversations.set(convoId, { participants: new Set(), dates: [] });
    }

    const entry = conversations.get(convoId)!;
    if (from) entry.participants.add(from);
    if (to) {
      to.split(";").forEach((name) => {
        const trimmed = name.trim();
        if (trimmed) entry.participants.add(trimmed);
      });
    }
    if (date) entry.dates.push(date);
  }

  // Aggregate into one entry per unique participant
  const contactMap = new Map<string, { lastMessageAt: string; messageCount: number }>();

  for (const { participants, dates } of conversations.values()) {
    const latestDate = [...dates].sort().reverse()[0] ?? "";
    for (const participant of participants) {
      const existing = contactMap.get(participant);
      if (existing) {
        existing.messageCount += dates.length;
        if (latestDate > existing.lastMessageAt) existing.lastMessageAt = latestDate;
      } else {
        contactMap.set(participant, { lastMessageAt: latestDate, messageCount: dates.length });
      }
    }
  }

  return Array.from(contactMap.entries())
    .map(([participant, { lastMessageAt, messageCount }]) => ({
      participant,
      lastMessageAt,
      messageCount,
    }))
    .sort((a, b) => b.messageCount - a.messageCount);
}
