import { useEffect, useState } from "react";
import { createPromoter, listPromoters } from "../services/promoters";
import type { PromoterItem } from "../types/promoter";
import "../styles/forms.css";
import "../styles/promoters.css";

function formatDate(value?: string | null) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("pt-BR");
}

export default function PromotersPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const [saveErr, setSaveErr] = useState<string | null>(null);
    const [promoters, setPromoters] = useState<PromoterItem[]>([]);

    const [nome, setNome] = useState("");
    const [instagramUsername, setInstagramUsername] = useState("");
    const [username, setUsername] = useState("");
    const [telefone, setTelefone] = useState("");

    async function loadPromoters() {
        try {
            setLoading(true);
            setErr(null);
            const result = await listPromoters();
            setPromoters(result);
        } catch (error: any) {
            setErr(
                error?.response?.data?.error ||
                error?.message ||
                "Erro ao carregar promoters."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPromoters();
    }, []);

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();

        if (!nome.trim()) {
            setSaveErr("Nome é obrigatório.");
            return;
        }

        try {
            setSaving(true);
            setSaveErr(null);

            await createPromoter({
                nome: nome.trim(),
                instagramUsername: instagramUsername.trim(),
                username: username.trim(),
                telefone: telefone.trim(),
                status: "ATIVO",
                ativo: true,
            });

            setNome("");
            setInstagramUsername("");
            setUsername("");
            setTelefone("");

            await loadPromoters();
        } catch (error: any) {
            setSaveErr(
                error?.response?.data?.error ||
                error?.message ||
                "Erro ao criar promoter."
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="prPage">
            <div className="prGrid">
                <form className="formCard" onSubmit={handleCreate}>
                    <div className="formPageTop">
                        <div>
                            <h2>Novo promoter</h2>
                            <p>Cadastre promoters para gerar e acompanhar validações.</p>
                        </div>
                    </div>

                    <div className="formGrid">
                        <label className="formField">
                            <span>Nome</span>
                            <input
                                type="text"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Nome do promoter"
                            />
                        </label>

                        <label className="formField">
                            <span>Instagram username</span>
                            <input
                                type="text"
                                value={instagramUsername}
                                onChange={(e) => setInstagramUsername(e.target.value)}
                                placeholder="@usuario ou usuario"
                            />
                        </label>

                        <label className="formField">
                            <span>Username interno</span>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="apelido interno"
                            />
                        </label>

                        <label className="formField">
                            <span>Telefone</span>
                            <input
                                type="text"
                                value={telefone}
                                onChange={(e) => setTelefone(e.target.value)}
                                placeholder="5511999999999"
                            />
                        </label>
                    </div>

                    {saveErr && <div className="formError">{saveErr}</div>}

                    <div className="formActions">
                        <button className="primaryBtn" type="submit" disabled={saving}>
                            {saving ? "Salvando..." : "Criar promoter"}
                        </button>
                    </div>
                </form>

                <div className="prListCard">
                    <div className="formPageTop">
                        <div>
                            <h2>Promoters cadastrados</h2>
                            <p>Lista operacional para conferência rápida.</p>
                        </div>
                    </div>

                    {loading && <div className="prEmpty">Carregando...</div>}
                    {!loading && err && <div className="prEmpty prError">{err}</div>}
                    {!loading && !err && promoters.length === 0 && (
                        <div className="prEmpty">Nenhum promoter encontrado.</div>
                    )}

                    {!loading && !err && promoters.length > 0 && (
                        <div className="prTableWrap">
                            <table className="prTable">
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Instagram</th>
                                        <th>Username</th>
                                        <th>Status</th>
                                        <th>Criado em</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {promoters.map((promoter) => (
                                        <tr key={promoter.id}>
                                            <td>{promoter.nome}</td>
                                            <td>{promoter.instagramUsername || "—"}</td>
                                            <td>{promoter.username || "—"}</td>
                                            <td>{promoter.status || (promoter.ativo ? "ATIVO" : "—")}</td>
                                            <td>{formatDate(promoter.criadoEm)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}