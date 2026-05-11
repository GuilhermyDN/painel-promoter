import { api } from "./api";
import type { MissionItem, MissionListResponse } from "../types/mission";

function normalizeMissionList(payload: MissionListResponse): MissionItem[] {
    if (Array.isArray(payload?.items)) return payload.items;
    if (Array.isArray(payload?.missoes)) return payload.missoes;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload)) return payload as MissionItem[];
    return [];
}

export async function listMissions(): Promise<MissionItem[]> {
    const { data } = await api.get("/missions");
    return normalizeMissionList(data);
}

export async function getMissionById(
    id: string | number
): Promise<MissionItem | null> {
    const { data } = await api.get(`/missions/${id}`);

    if (data?.item) return data.item;
    if (data?.missao) return data.missao;
    if (data?.data) return data.data;
    if (data?.id) return data;

    return null;
}

export type CreateMissionInput = {
    titulo?: string;
    textoOriginal: string;
    dataReferencia?: string;
    status?: string;
};

export async function createMission(input: CreateMissionInput) {
    const { data } = await api.post("/missions", input);
    return data;
}

export async function regenerateMissionProgress(id: string) {
    const { data } = await api.post(`/missions/${id}/regenerate-progress`);
    return data;
}

export async function reconcileMission(id: string, limit = 200) {
    const { data } = await api.post(`/missions/${id}/reconcile`, { limit });
    return data;
}