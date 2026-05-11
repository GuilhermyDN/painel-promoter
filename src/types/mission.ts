export type MissionStatus = string;

export type MissionPost = {
  id: string;
  missionId?: string;
  postUrl?: string | null;
  shortcode?: string | null;
  contaAlvo?: string | null;
  comentarioObrigatorio?: string | null;
  semEmoji?: boolean | null;
  monitoravel?: boolean | null;
  status?: string | null;
  criadoEm?: string;
};

export type MissionProgress = {
  id: string;
  promoterId?: string;
  missionPostId?: string;
  status: string;
  validacaoModo?: string | null;
  commentOk?: boolean | null;
  commentTexto?: string | null;
  commentEmojiValido?: boolean | null;
  observacao?: string | null;
  validadoEm?: string | null;
  promoter?: {
    id?: string;
    nome?: string | null;
    username?: string | null;
    instagramUsername?: string | null;
  } | null;
  missionPost?: MissionPost | null;
};

export type MissionSummary = {
  totalPosts: number;
  totalProgress: number;
  pendentes: number;
  validados: number;
  invalidos: number;
  automaticos: number;
  manuais: number;
  percentualConclusao: number;
};

export type GroupedByPromoter = {
  promoter: {
    id?: string;
    nome?: string | null;
    username?: string | null;
    instagramUsername?: string | null;
  } | null;
  items: MissionProgress[];
};

export type MissionItem = {
  id: string;
  titulo: string;
  textoOriginal?: string | null;
  dataReferencia?: string | null;
  descricao?: string | null;
  status: MissionStatus;
  criadoEm?: string;
  inicioEm?: string | null;
  fimEm?: string | null;
  posts?: MissionPost[];
  progresses?: MissionProgress[];
  summary?: MissionSummary;
  groupedByPromoter?: GroupedByPromoter[];
};

export type MissionListResponse = {
  ok?: boolean;
  data?: MissionItem[];
  items?: MissionItem[];
  missoes?: MissionItem[];
};