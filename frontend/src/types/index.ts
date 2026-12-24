export type LocalArmazenamento = 'GELADEIRA' | 'DESPENSA';
export type UnidadeMedida = 'UN' | 'G' | 'KG' | 'ML' | 'L';

export interface Alimento {
  id: number;
  nome: string;
  quantidade: number;
  unidadeMedida: UnidadeMedida;
  dataValidade: string; // YYYY-MM-DD
  categoria: string;
  localArmazenamento: LocalArmazenamento;
  dataCadastro?: string;
  usuarioId?: number;
}

export interface AlimentoFormData {
  nome: string;
  quantidade: number | '';
  unidadeMedida: UnidadeMedida;
  dataValidade: string;
  categoria: string;
  localArmazenamento: LocalArmazenamento;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  dataCriacao?: string;
}

export interface LoginResponse {
  token: string;
  nome: string;
  email: string;
}

export interface ApiError {
  status?: number;
  error?: string;
  message?: string;
  messages?: Record<string, string>;
}
