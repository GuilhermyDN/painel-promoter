import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listMissions } from "../services/missions";
import type { MissionItem } from "../types/mission";
import "../styles/missionList.css";

function formatDate(value?: string | null) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("pt-BR");
}

function statusLabel(status: string) {
    switch (status) {
        case "RASCUNHO":
            return "Rascunho";
        case "ATIVA":
            return "Ativa";
        case "FINALIZADA":
            return "Finalizada";
        case "CANCELADA":
            return "Cancelada";
        default:
            return status || "—";
    }
}

export default function MissionListPage() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState<string | null>(null);
    const [missions, setMissions] = useState<MissionItem[]>([]);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setErr(null);
                const result = await listMissions();
                setMissions(result);
            } catch (error: any) {
                setErr(
                    error?.response?.data?.error ||
                    error?.message ||
                    "Erro ao carregar missões."
                );
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const total = useMemo(() => missions.length, [missions]);

    return (
        <section className="missionPage">
            <div className="missionPageTop">
                <div>
                    <h2>Missões</h2>
                    <p>Visualize o status operacional e o progresso por missão.</p>
                </div>

                <div className="missionStatCard">
                    <span>Total</span>
                    <strong>{total}</strong>
                </div>
            </div>

            {loading && (
                <div className="missionEmptyBox">
                    <strong>Carregando...</strong>
                    <p>Buscando missões na API.</p>
                </div>
            )}

            {!loading && err && (
                <div className="missionEmptyBox error">
                    <strong>Falha ao carregar</strong>
                    <p>{err}</p>
                </div>
            )}

            {!loading && !err && missions.length === 0 && (
                <div className="missionEmptyBox">
                    <strong>Nenhuma missão encontrada</strong>
                    <p>Quando houver missões cadastradas, elas aparecerão aqui.</p>
                </div>
            )}

            {!loading && !err && missions.length > 0 && (
                <div className="missionTableWrap">
                    <table className="missionTable">
                        <thead>
                            <tr>
                                <th>Título</th>
                                <th>Status</th>
                                <th>Data referência</th>
                                <th>Posts</th>
                                <th>Progresso</th>
                                <th>Validados</th>
                                <th>Pendentes</th>
                                <th>Conclusão</th>
                                <th></th>
                            </tr>
                        </thead>

                        <tbody>
                            {missions.map((mission) => {
                                const summary = mission.summary;

                                return (
                                    <tr key={mission.id}>
                                        <td>
                                            <div className="missionTitleCell">
                                                <strong>{mission.titulo}</strong>
                                                <span>ID: {mission.id}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className={`missionStatus status-${mission.status?.toLowerCase?.() || "default"}`}
                                            >
                                                {statusLabel(mission.status)}
                                            </span>
                                        </td>

                                        <td>{formatDate(mission.dataReferencia)}</td>
                                        <td>{summary?.totalPosts ?? 0}</td>
                                        <td>{summary?.totalProgress ?? 0}</td>
                                        <td>{summary?.validados ?? 0}</td>
                                        <td>{summary?.pendentes ?? 0}</td>
                                        <td>{summary?.percentualConclusao ?? 0}%</td>

                                        <td>
                                            <Link
                                                className="missionActionLink"
                                                to={`/missions/${mission.id}`}
                                            >
                                                Ver detalhe
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}