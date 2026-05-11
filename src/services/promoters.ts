import { api } from "./api";
import type {
    CreatePromoterInput,
    PromoterItem,
    PromoterListResponse,
} from "../types/promoter";

function normalizePromoters(payload: PromoterListResponse | PromoterItem[]) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.items)) return payload.items;
    if (Array.isArray(payload?.promoters)) return payload.promoters;
    return [];
}

export async function listPromoters(): Promise<PromoterItem[]> {
    const { data } = await api.get("/promoters");
    return normalizePromoters(data);
}

export async function createPromoter(input: CreatePromoterInput) {
    const payload = {
        nome: input.nome,
        instagramHandle: input.instagramUsername || input.username || undefined,
        telefone: input.telefone || undefined,
        status: input.status || "ATIVO",
        ativo: input.ativo ?? true,
    };

    const { data } = await api.post("/promoters", payload);
    return data;
}