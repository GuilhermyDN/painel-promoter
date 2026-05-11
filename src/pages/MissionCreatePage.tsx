import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createMission } from "../services/missions";
import "../styles/forms.css";

export default function MissionCreatePage() {
    const nav = useNavigate();

    const [titulo, setTitulo] = useState("");
    const [textoOriginal, setTextoOriginal] = useState("");
    const [dataReferencia, setDataReferencia] = useState("");
    const [status, setStatus] = useState("RASCUNHO");

    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!textoOriginal.trim()) {
            setErr("textoOriginal é obrigatório.");
            return;
        }

        try {
            setLoading(true);
            setErr(null);

            const result = await createMission({
                titulo: titulo.trim() || undefined,
                textoOriginal: textoOriginal.trim(),
                dataReferencia: dataReferencia || undefined,
                status,
            });

            const missionId = result?.data?.id;
            if (missionId) {
                nav(`/missions/${missionId}`);
                return;
            }

            nav("/missions");
        } catch (error: any) {
            setErr(
                error?.response?.data?.error ||
                error?.message ||
                "Erro ao criar missão."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="formPage">
            <div className="formPageTop">
                <div>
                    <h2>Nova missão</h2>
                    <p>
                        Crie a missão a partir do texto original. Nesta fase do MVP, o foco
                        continua sendo a validação de menção no story.
                    </p>
                </div>
            </div>

            <form className="formCard" onSubmit={handleSubmit}>
                <div className="formGrid">
                    <label className="formField">
                        <span>Título</span>
                        <input
                            type="text"
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                            placeholder="Ex.: Missões do dia 06/03"
                        />
                    </label>

                    <label className="formField">
                        <span>Data de referência</span>
                        <input
                            type="datetime-local"
                            value={dataReferencia}
                            onChange={(e) => setDataReferencia(e.target.value)}
                        />
                    </label>

                    <label className="formField">
                        <span>Status</span>
                        <select value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="RASCUNHO">Rascunho</option>
                            <option value="ATIVA">Ativa</option>
                            <option value="FINALIZADA">Finalizada</option>
                            <option value="CANCELADA">Cancelada</option>
                        </select>
                    </label>
                </div>

                <label className="formField">
                    <span>Texto original</span>
                    <textarea
                        rows={14}
                        value={textoOriginal}
                        onChange={(e) => setTextoOriginal(e.target.value)}
                        placeholder={`MISSÕES DO DIA\n\nhttps://www.instagram.com/p/...\nCompartilhar no story marcando @conta`}
                    />
                </label>

                {err && <div className="formError">{err}</div>}

                <div className="formActions">
                    <button className="primaryBtn" type="submit" disabled={loading}>
                        {loading ? "Criando..." : "Criar missão"}
                    </button>
                </div>
            </form>
        </section>
    );
}