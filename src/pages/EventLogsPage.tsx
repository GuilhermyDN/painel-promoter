import { useEffect, useMemo, useState } from "react";
import { listEventLogs } from "../services/eventLogs";
import type { EventLogItem } from "../types/eventLog";
import "../styles/eventLogs.css";

function formatDate(value?: string | null) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("pt-BR");
}

function getReceivedAt(log: EventLogItem) {
    return log.recebidoEm || log.criadoEm || null;
}

function getEventKind(log: EventLogItem) {
    if (log.mediaType) return log.mediaType;
    if (log.tipo) return log.tipo;
    return "—";
}

function isStoryMention(log: EventLogItem) {
    const raw = `${log.mediaType || ""} ${log.tipo || ""}`.toLowerCase();
    return raw.includes("story_mention");
}

function parsePayload(payloadBruto?: string | null) {
    if (!payloadBruto) return null;

    try {
        return JSON.parse(payloadBruto);
    } catch {
        return null;
    }
}

function matchesSearch(log: EventLogItem, term: string) {
    if (!term) return true;

    const haystack = [
        log.eventId,
        log.fromUsername,
        log.mediaId,
        log.mediaType,
        log.eventType,
        log.tipo,
        log.status,
        log.instagramAccountId,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    return haystack.includes(term.toLowerCase());
}

export default function EventLogsPage() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState<string | null>(null);
    const [logs, setLogs] = useState<EventLogItem[]>([]);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const [onlyStoryMention, setOnlyStoryMention] = useState(true);
    const [statusFilter, setStatusFilter] = useState("TODOS");
    const [search, setSearch] = useState("");

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setErr(null);

                const result = await listEventLogs();
                setLogs(result);
            } catch (error: any) {
                setErr(
                    error?.response?.data?.error ||
                    error?.message ||
                    "Erro ao carregar event logs."
                );
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const stats = useMemo(() => {
        let received = 0;
        let storyMentions = 0;
        let dmMessages = 0;

        for (const log of logs) {
            if ((log.status || "").toUpperCase() === "RECEBIDO") received += 1;
            if (isStoryMention(log)) storyMentions += 1;
            if ((log.mediaType || "").toLowerCase() === "dm_message") dmMessages += 1;
        }

        return {
            total: logs.length,
            received,
            storyMentions,
            dmMessages,
        };
    }, [logs]);

    const visibleLogs = useMemo(() => {
        return logs.filter((log) => {
            if (onlyStoryMention && !isStoryMention(log)) return false;

            if (statusFilter !== "TODOS") {
                const normalized = (log.status || "").toUpperCase();
                if (normalized !== statusFilter) return false;
            }

            if (!matchesSearch(log, search)) return false;

            return true;
        });
    }, [logs, onlyStoryMention, statusFilter, search]);

    return (
        <section className="elPage">
            <div className="elTop">
                <div>
                    <h2>Event Logs</h2>
                    <p>
                        Auditoria de entrada do webhook da Meta. Nesta fase do MVP, o foco é
                        identificar menções em story que possam validar a missão.
                    </p>
                </div>
            </div>

            <div className="elStatsGrid">
                <div className="elStatCard">
                    <span>Total de eventos</span>
                    <strong>{stats.total}</strong>
                </div>

                <div className="elStatCard">
                    <span>Recebidos</span>
                    <strong>{stats.received}</strong>
                </div>

                <div className="elStatCard">
                    <span>Story mentions</span>
                    <strong>{stats.storyMentions}</strong>
                </div>

                <div className="elStatCard">
                    <span>DM messages</span>
                    <strong>{stats.dmMessages}</strong>
                </div>
            </div>

            <div className="elFilters">
                <label className="elSearchBox">
                    <span>Buscar</span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="eventId, user, mediaId..."
                    />
                </label>

                <label className="elSelectBox">
                    <span>Status</span>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="TODOS">Todos</option>
                        <option value="RECEBIDO">Recebido</option>
                        <option value="PROCESSADO">Processado</option>
                        <option value="IGNORADO">Ignorado</option>
                        <option value="ERRO">Erro</option>
                    </select>
                </label>

                <label className="elCheckBox">
                    <input
                        type="checkbox"
                        checked={onlyStoryMention}
                        onChange={(e) => setOnlyStoryMention(e.target.checked)}
                    />
                    <span>Mostrar só story_mention</span>
                </label>

                <div className="elVisibleCounter">
                    <span>Visíveis</span>
                    <strong>{visibleLogs.length}</strong>
                </div>
            </div>

            {loading && (
                <div className="elEmptyBox">
                    <strong>Carregando...</strong>
                    <p>Buscando eventos recebidos pelo webhook.</p>
                </div>
            )}

            {!loading && err && (
                <div className="elEmptyBox elErrorBox">
                    <strong>Falha ao carregar</strong>
                    <p>{err}</p>
                </div>
            )}

            {!loading && !err && visibleLogs.length === 0 && (
                <div className="elEmptyBox">
                    <strong>Nenhum evento encontrado</strong>
                    <p>Nenhum log corresponde aos filtros atuais.</p>
                </div>
            )}

            {!loading && !err && visibleLogs.length > 0 && (
                <div className="elTableWrap">
                    <table className="elTable">
                        <thead>
                            <tr>
                                <th>Recebido em</th>
                                <th>Tipo</th>
                                <th>Status</th>
                                <th>Origem</th>
                                <th>Evento</th>
                                <th>Mídia</th>
                                <th></th>
                            </tr>
                        </thead>

                        <tbody>
                            {visibleLogs.map((log, index) => {
                                const key = log.eventId || String(index);
                                const expanded = expandedId === key;
                                const payload = parsePayload(log.payloadBruto);

                                return (
                                    <tbody key={key}>
                                        <tr>
                                            <td>{formatDate(getReceivedAt(log))}</td>

                                            <td>
                                                <span
                                                    className={`elBadge ${isStoryMention(log)
                                                            ? "elBadgeStory"
                                                            : "elBadgeDefault"
                                                        }`}
                                                >
                                                    {getEventKind(log)}
                                                </span>
                                            </td>

                                            <td>{log.status || "—"}</td>
                                            <td>{log.fromUsername || "—"}</td>
                                            <td>{log.eventId || "—"}</td>
                                            <td>{log.mediaId || "—"}</td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="elActionBtn"
                                                    onClick={() => setExpandedId(expanded ? null : key)}
                                                >
                                                    {expanded ? "Ocultar" : "Ver payload"}
                                                </button>
                                            </td>
                                        </tr>

                                        {expanded && (
                                            <tr>
                                                <td colSpan={7}>
                                                    <div className="elExpandedBox">
                                                        <div className="elExpandedMeta">
                                                            <div>
                                                                <span>Instagram Account</span>
                                                                <strong>{log.instagramAccountId || "—"}</strong>
                                                            </div>

                                                            <div>
                                                                <span>Event Type</span>
                                                                <strong>{log.eventType || "—"}</strong>
                                                            </div>

                                                            <div>
                                                                <span>Media Type</span>
                                                                <strong>{log.mediaType || "—"}</strong>
                                                            </div>
                                                        </div>

                                                        <div className="elPayloadWrap">
                                                            <span>Payload bruto</span>
                                                            <pre className="elPayload">
                                                                {payload
                                                                    ? JSON.stringify(payload, null, 2)
                                                                    : log.payloadBruto || "—"}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}