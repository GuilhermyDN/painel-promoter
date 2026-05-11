import { api } from "./api";
import type { EventLogItem, EventLogListResponse } from "../types/eventLog";

function normalizeEventLogs(payload: EventLogListResponse | EventLogItem[]): EventLogItem[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.logs)) return payload.logs;
  return [];
}

export async function listEventLogs(): Promise<EventLogItem[]> {
  const { data } = await api.get("/event-logs");
  return normalizeEventLogs(data);
}