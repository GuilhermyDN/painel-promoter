export type EventLogItem = {
  id?: string;
  eventId: string;
  tipo?: string | null;
  recebidoEm?: string | null;
  criadoEm?: string | null;

  instagramAccountId?: string | null;
  fromUsername?: string | null;
  mediaId?: string | null;
  mediaType?: string | null;
  eventType?: string | null;
  status?: string | null;
  payloadBruto?: string | null;
};

export type EventLogListResponse = {
  ok?: boolean;
  data?: EventLogItem[];
  items?: EventLogItem[];
  logs?: EventLogItem[];
};