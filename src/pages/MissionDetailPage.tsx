import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
    getMissionById,
    reconcileMission,
    regenerateMissionProgress,
} from "../services/missions";
import type { MissionItem } from "../types/mission";
import "../styles/missionDetail.css";

function formatDate(value?: string | null) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("pt-BR");
}

function missionStatusLabel(status?: string | null) {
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

function progressStatusLabel(status?: string | null) {
    switch (status) {
        case "VALIDADO":
            return "Validado";
        case "PENDENTE":
            return "Pendente";
        case "INVALIDO":
            return "Inválido";
        default:
            return status || "—";
    }
}

function getPromoterName(
    group: MissionItem["groupedByPromoter"] extends Array<infer T> ? T : never
) {
    const nome = String(group?.promoter?.nome || "").trim();
    const handle = String(group?.promoter?.instagramHandle || "").trim();

    if (nome) return nome;
    if (handle) return `@${handle}`;

    return "Promoter não identificado";
}

export default function MissionDetailPage() {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState<string | null>(null);
    const [mission, setMission] = useState<MissionItem | null>(null);

    const [actionLoading, setActionLoading] = useState<"reconcile" | "regenerate" | null>(null);
    const [actionMessage, setActionMessage] = useState<string | null>(null);

    async function loadMission(missionId: string) {
        const result = await getMissionById(missionId);
        setMission(result);
    }

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setErr(null);

                if (!id) {
                    setErr("ID da missão ausente.");
                    return;
                }

                await loadMission(id);
            } catch (error: any) {
                setErr(
                    error?.response?.data?.error ||
                    error?.message ||
                    "Erro ao carregar detalhe da missão."
                );
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    const promotersCount = useMemo(() => {
        return mission?.groupedByPromoter?.length ?? 0;
    }, [mission]);

    async function handleRegenerate() {
        if (!id) return;

        try {
            setActionLoading("regenerate");
            setActionMessage(null);

            const result = await regenerateMissionProgress(id);
            const created = result?.data?.created ?? result?.created ?? "—";

            await loadMission(id);
            setActionMessage(`Progresso regenerado. Criados: ${created}.`);
        } catch (error: any) {
            setActionMessage(
                error?.response?.data?.error ||
                error?.message ||
                "Erro ao regenerar progresso."
            );
        } finally {
            setActionLoading(null);
        }
    }

    async function handleReconcile() {
        if (!id) return;

        try {
            setActionLoading("reconcile");
            setActionMessage(null);

            const result = await reconcileMission(id, 200);
            const data = result?.data ?? result ?? {};

            const scanned = Number(data?.scanned ?? 0);
            const matched = Number(data?.matched ?? 0);
            const validated = Number(data?.validated ?? 0);
            const invalidated = Number(data?.invalidated ?? 0);
            const ignoredCount = Array.isArray(data?.ignored) ? data.ignored.length : 0;

            console.log("RECONCILE RESULT:", result);
            console.log("RECONCILE DATA:", data);

            await loadMission(id);

            setActionMessage(
                `Reconciliação concluída. Escaneados: ${scanned}. Casados: ${matched}. Validados: ${validated}. Inválidos: ${invalidated}. Ignorados: ${ignoredCount}.`
            );
        } catch (error: any) {
            console.error("RECONCILE ERROR:", error?.response?.data || error);

            setActionMessage(
                error?.response?.data?.error ||
                error?.message ||
                "Erro ao reconciliar missão."
            );
        } finally {
            setActionLoading(null);
        }
    }

    if (loading) {
        return (
            <section className="mdPage">
                <div className="mdEmptyBox">
                    <strong>Carregando...</strong>
                    <p>Buscando detalhe da missão.</p>
                </div>
            </section>
        );
    }

    if (err) {
        return (
            <section className="mdPage">
                <div className="mdEmptyBox mdErrorBox">
                    <strong>Falha ao carregar</strong>
                    <p>{err}</p>
                </div>
            </section>
        );
    }

    if (!mission) {
        return (
            <section className="mdPage">
                <div className="mdEmptyBox">
                    <strong>Missão não encontrada</strong>
                    <p>Não foi possível localizar os dados da missão.</p>
                </div>
            </section>
        );
    }

    return (
        <section className="mdPage">
            <div className="mdHero">
                <div>
                    <p className="mdEyebrow">Missão</p>
                    <h2>{mission.titulo}</h2>
                    <p className="mdSub">
                        Nesta fase do MVP, a validação automática considera a identificação do
                        promoter e a presença de menção em story no evento recebido.
                    </p>
                </div>

                <div className="mdHeroSide">
                    <span className={`mdStatusBadge mdMissionStatus-${(mission.status || "").toLowerCase()}`}>
                        {missionStatusLabel(mission.status)}
                    </span>
                    <span className="mdIdBadge">ID: {mission.id}</span>
                </div>
            </div>

            <div className="mdActionBar">
                <button
                    type="button"
                    className="mdPrimaryBtn"
                    onClick={handleRegenerate}
                    disabled={actionLoading !== null}
                >
                    {actionLoading === "regenerate" ? "Regenerando..." : "Regenerar progresso"}
                </button>

                <button
                    type="button"
                    className="mdSecondaryBtn"
                    onClick={handleReconcile}
                    disabled={actionLoading !== null}
                >
                    {actionLoading === "reconcile" ? "Reconciliando..." : "Rodar reconciliação"}
                </button>
            </div>

            {actionMessage && (
                <div className="mdInlineMessage">
                    {actionMessage}
                </div>
            )}

            <div className="mdStatsGrid">
                <div className="mdStatCard">
                    <span>Posts monitorados</span>
                    <strong>{mission.summary?.totalPosts ?? 0}</strong>
                </div>

                <div className="mdStatCard">
                    <span>Promoters no progresso</span>
                    <strong>{promotersCount}</strong>
                </div>

                <div className="mdStatCard">
                    <span>Validados</span>
                    <strong>{mission.summary?.validados ?? 0}</strong>
                </div>

                <div className="mdStatCard">
                    <span>Conclusão</span>
                    <strong>{mission.summary?.percentualConclusao ?? 0}%</strong>
                </div>
            </div>

            <div className="mdSectionCard">
                <h3>Resumo da missão</h3>

                <div className="mdInfoGrid">
                    <div className="mdInfoItem">
                        <span>Status</span>
                        <strong>{missionStatusLabel(mission.status)}</strong>
                    </div>

                    <div className="mdInfoItem">
                        <span>Data de referência</span>
                        <strong>{formatDate(mission.dataReferencia)}</strong>
                    </div>

                    <div className="mdInfoItem">
                        <span>Criada em</span>
                        <strong>{formatDate(mission.criadoEm)}</strong>
                    </div>

                    <div className="mdInfoItem">
                        <span>Modo principal do MVP</span>
                        <strong>Story mention por promoter</strong>
                    </div>
                </div>
            </div>

            <div className="mdSectionCard">
                <h3>Posts monitorados</h3>

                {!mission.posts?.length && (
                    <div className="mdEmptyInline">Nenhum post vinculado a esta missão.</div>
                )}

                {!!mission.posts?.length && (
                    <div className="mdPostsGrid">
                        {mission.posts.map((post) => (
                            <article key={post.id} className="mdPostCard">
                                <div className="mdPostTop">
                                    <strong>{post.shortcode || "Post sem shortcode"}</strong>
                                    <span className="mdMiniBadge">{post.status || "—"}</span>
                                </div>

                                <div className="mdPostBody">
                                    <div className="mdRow">
                                        <span>Conta alvo</span>
                                        <strong>{post.contaAlvo || "—"}</strong>
                                    </div>

                                    <div className="mdRow">
                                        <span>URL</span>
                                        {post.postUrl ? (
                                            <a
                                                href={post.postUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mdLink"
                                            >
                                                Abrir publicação
                                            </a>
                                        ) : (
                                            <strong>—</strong>
                                        )}
                                    </div>

                                    <div className="mdRow">
                                        <span>Monitorável</span>
                                        <strong>{post.monitoravel ? "Sim" : "Não"}</strong>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            <div className="mdSectionCard">
                <h3>Validação por promoter</h3>
                <p className="mdSectionHint">
                    A reconciliação valida automaticamente os itens pendentes quando identifica o
                    promoter correto e um evento de menção em story.
                </p>

                {!mission.groupedByPromoter?.length && (
                    <div className="mdEmptyInline">Nenhum progresso encontrado.</div>
                )}

                {!!mission.groupedByPromoter?.length && (
                    <div className="mdPromotersGrid">
                        {mission.groupedByPromoter.map((group, groupIndex) => {
                            const totalItems = group.items?.length || 0;
                            const validatedItems =
                                group.items?.filter((item) => item.status === "VALIDADO").length || 0;
                            const pendingItems =
                                group.items?.filter((item) => item.status === "PENDENTE").length || 0;
                            const invalidItems =
                                group.items?.filter((item) => item.status === "INVALIDO").length || 0;
                            const completed = totalItems > 0 && validatedItems === totalItems;

                            return (
                                <article
                                    key={`${group.promoter?.id || "promoter"}-${groupIndex}`}
                                    className="mdPromoterCard"
                                >
                                    <div className="mdPromoterHeader">
                                        <div>
                                            <h4>{getPromoterName(group)}</h4>
                                            <p>
                                                {group.promoter?.instagramHandle
                                                    ? `@${group.promoter.instagramHandle}`
                                                    : "Handle não identificado"}
                                            </p>
                                        </div>

                                        <div className="mdPromoterHeaderSide">
                                            <span className={`mdMiniBadge ${completed ? "mdMiniBadgeSuccess" : ""}`}>
                                                {completed ? "Missão concluída" : "Missão pendente"}
                                            </span>

                                            <span className="mdMiniBadge">
                                                {validatedItems}/{totalItems} validado(s)
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mdPromoterSummaryRow">
                                        <div className="mdSummaryPill">
                                            <span>Validados</span>
                                            <strong>{validatedItems}</strong>
                                        </div>

                                        <div className="mdSummaryPill">
                                            <span>Pendentes</span>
                                            <strong>{pendingItems}</strong>
                                        </div>

                                        <div className="mdSummaryPill">
                                            <span>Inválidos</span>
                                            <strong>{invalidItems}</strong>
                                        </div>
                                    </div>

                                    <div className="mdPromoterItems">
                                        {group.items.map((item) => (
                                            <div key={item.id} className="mdProgressItem">
                                                <div className="mdProgressTop">
                                                    <span
                                                        className={`mdStatusBadge mdProgressStatus-${(item.status || "").toLowerCase()}`}
                                                    >
                                                        {progressStatusLabel(item.status)}
                                                    </span>

                                                    <span className="mdMiniText">
                                                        {item.validacaoModo || "Modo não informado"}
                                                    </span>
                                                </div>

                                                <div className="mdInfoGrid mdInfoGridCompact">
                                                    <div className="mdInfoItem">
                                                        <span>Post</span>
                                                        <strong>{item.missionPost?.shortcode || "—"}</strong>
                                                    </div>

                                                    <div className="mdInfoItem">
                                                        <span>Conta alvo</span>
                                                        <strong>{item.missionPost?.contaAlvo || "—"}</strong>
                                                    </div>

                                                    <div className="mdInfoItem">
                                                        <span>Validado em</span>
                                                        <strong>{formatDate(item.validadoEm)}</strong>
                                                    </div>

                                                    <div className="mdInfoItem">
                                                        <span>Observação</span>
                                                        <strong>{item.observacao || "—"}</strong>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}