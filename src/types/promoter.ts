export type PromoterItem = {
  id: string;
  nome: string;
  instagramUsername?: string | null;
  username?: string | null;
  telefone?: string | null;
  status?: string | null;
  ativo?: boolean | null;
  criadoEm?: string | null;
};

export type PromoterListResponse = {
  ok?: boolean;
  data?: PromoterItem[];
  items?: PromoterItem[];
  promoters?: PromoterItem[];
};

export type CreatePromoterInput = {
  nome: string;
  instagramUsername?: string;
  username?: string;
  telefone?: string;
  status?: string;
  ativo?: boolean;
};