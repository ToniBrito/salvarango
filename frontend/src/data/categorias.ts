import {
  Milk,
  Cheese,
  Egg,
  Beef,
  Fish,
  Apple,
  Carrot,
  CupSoda,
  Wheat,
  Bean,
  Croissant,
  Package,
  Cookie,
  Coffee,
  Sparkles,
} from 'lucide-react';
import type { LocalArmazenamento } from '../types';

export interface CategoriaConfig {
  id: string;
  nome: string;
  localPadrao: LocalArmazenamento;
  icone: React.ComponentType<any>;
  corBg: string;
  corTexto: string;
  corBorda: string;
  corReal: string;       // Cor realista do alimento (stroke)
  corPreenchimento: string; // Cor suave de preenchimento (fill)
  descricao: string;
}

export const CATEGORIAS: CategoriaConfig[] = [
  // --- Geladeira ---
  {
    id: 'Leite',
    nome: 'Leite',
    localPadrao: 'GELADEIRA',
    icone: Milk,
    corBg: 'bg-blue-100',
    corTexto: 'text-blue-600',
    corBorda: 'border-blue-300',
    corReal: '#0284C7',          // Azul leiteria fresco
    corPreenchimento: '#E0F2FE', // Branco azulado leitoso
    descricao: 'Leite integral, desnatado, vegetal, fermentado',
  },
  {
    id: 'Laticínios',
    nome: 'Laticínios & Queijos',
    localPadrao: 'GELADEIRA',
    icone: Cheese,
    corBg: 'bg-amber-100',
    corTexto: 'text-amber-600',
    corBorda: 'border-amber-300',
    corReal: '#D97706',          // Dourado/queijo cheddar
    corPreenchimento: '#FEF3C7', // Amarelo queijo suave
    descricao: 'Queijos, iogurtes, manteiga, requeijão',
  },
  {
    id: 'Ovos',
    nome: 'Ovos',
    localPadrao: 'GELADEIRA',
    icone: Egg,
    corBg: 'bg-yellow-100',
    corTexto: 'text-yellow-600',
    corBorda: 'border-yellow-300',
    corReal: '#CA8A04',          // Amarelo gema ouro
    corPreenchimento: '#FEF9C3', // Casca/clara suave
    descricao: 'Ovos brancos, caipiras, codorna',
  },
  {
    id: 'Carnes',
    nome: 'Carnes & Aves',
    localPadrao: 'GELADEIRA',
    icone: Beef,
    corBg: 'bg-rose-100',
    corTexto: 'text-rose-600',
    corBorda: 'border-rose-300',
    corReal: '#E11D48',          // Vermelho carne fresca
    corPreenchimento: '#FFE4E6', // Rosado marmorizado
    descricao: 'Bife, picanha, frango, carne moída',
  },
  {
    id: 'Peixes',
    nome: 'Peixes & Frutos do Mar',
    localPadrao: 'GELADEIRA',
    icone: Fish,
    corBg: 'bg-cyan-100',
    corTexto: 'text-cyan-600',
    corBorda: 'border-cyan-300',
    corReal: '#0891B2',          // Azul oceano
    corPreenchimento: '#CFFAFE', // Prateado aquático
    descricao: 'Filés, peixes frescos, camarão',
  },
  {
    id: 'Frutas',
    nome: 'Frutas Frescas',
    localPadrao: 'GELADEIRA',
    icone: Apple,
    corBg: 'bg-emerald-100',
    corTexto: 'text-emerald-600',
    corBorda: 'border-emerald-300',
    corReal: '#DC2626',          // Vermelho maçã
    corPreenchimento: '#FEE2E2', // Polpa clara
    descricao: 'Maçã, uva, morango, laranja',
  },
  {
    id: 'Legumes',
    nome: 'Legumes & Verduras',
    localPadrao: 'GELADEIRA',
    icone: Carrot,
    corBg: 'bg-orange-100',
    corTexto: 'text-orange-600',
    corBorda: 'border-orange-300',
    corReal: '#EA580C',          // Laranja cenoura viva
    corPreenchimento: '#FFEDD5', // Laranja suave
    descricao: 'Cenoura, alface, tomate, brócolis',
  },
  {
    id: 'Bebidas',
    nome: 'Bebidas & Sucos',
    localPadrao: 'GELADEIRA',
    icone: CupSoda,
    corBg: 'bg-teal-100',
    corTexto: 'text-teal-600',
    corBorda: 'border-teal-300',
    corReal: '#0D9488',          // Verde menta/refrigerante
    corPreenchimento: '#CCFBF1', // Translúcido refrescante
    descricao: 'Sucos naturais, refrigerantes, chás gelados',
  },

  // --- Despensa ---
  {
    id: 'Grãos',
    nome: 'Grãos & Farinhas',
    localPadrao: 'DESPENSA',
    icone: Wheat,
    corBg: 'bg-amber-100',
    corTexto: 'text-amber-700',
    corBorda: 'border-amber-300',
    corReal: '#B45309',          // Dourado trigo
    corPreenchimento: '#FEF3C7', // Tom palha
    descricao: 'Arroz, aveia, farinha de trigo, cuscuz',
  },
  {
    id: 'Feijão',
    nome: 'Feijão & Leguminosas',
    localPadrao: 'DESPENSA',
    icone: Bean,
    corBg: 'bg-stone-100',
    corTexto: 'text-stone-700',
    corBorda: 'border-stone-300',
    corReal: '#78350F',          // Marrom feijão carioca/preto
    corPreenchimento: '#F5EBE1', // Bege grão
    descricao: 'Feijão preto, carioca, lentilha, grão-de-bico',
  },
  {
    id: 'Massas',
    nome: 'Massas & Pães',
    localPadrao: 'DESPENSA',
    icone: Croissant,
    corBg: 'bg-yellow-100',
    corTexto: 'text-yellow-700',
    corBorda: 'border-yellow-300',
    corReal: '#C2410C',          // Dourado crocante assado
    corPreenchimento: '#FFEDD5', // Massa macia
    descricao: 'Macarrão, pão de forma, torradas',
  },
  {
    id: 'Enlatados',
    nome: 'Enlatados & Conservas',
    localPadrao: 'DESPENSA',
    icone: Package,
    corBg: 'bg-slate-100',
    corTexto: 'text-slate-700',
    corBorda: 'border-slate-300',
    corReal: '#475569',          // Aço lata de conserva
    corPreenchimento: '#F1F5F9', // Cinza metálico
    descricao: 'Atum, milho, ervilha, extrato de tomate',
  },
  {
    id: 'Snacks',
    nome: 'Biscoitos & Snacks',
    localPadrao: 'DESPENSA',
    icone: Cookie,
    corBg: 'bg-orange-100',
    corTexto: 'text-orange-700',
    corBorda: 'border-orange-300',
    corReal: '#854D0E',          // Chocolate / biscoito assado
    corPreenchimento: '#FEF3C7', // Baunilha
    descricao: 'Bolachas, salgadinhos, chocolates, doces',
  },
  {
    id: 'Café',
    nome: 'Café & Matinais',
    localPadrao: 'DESPENSA',
    icone: Coffee,
    corBg: 'bg-amber-100',
    corTexto: 'text-amber-800',
    corBorda: 'border-amber-400',
    corReal: '#451A03',          // Marrom café torrado
    corPreenchimento: '#F5ECE5', // Café com leite
    descricao: 'Pó de café, achocolatado, chá, açúcar',
  },
  {
    id: 'Outros',
    nome: 'Outros Itens',
    localPadrao: 'GELADEIRA',
    icone: Sparkles,
    corBg: 'bg-gray-100',
    corTexto: 'text-gray-700',
    corBorda: 'border-gray-300',
    corReal: '#64748B',          // Cinza neutro
    corPreenchimento: '#F8FAFC',
    descricao: 'Itens diversos não categorizados',
  },
];

export const obterConfigCategoria = (categoriaNome?: string): CategoriaConfig => {
  if (!categoriaNome) {
    return CATEGORIAS.find((c) => c.id === 'Outros')!;
  }
  const encontrada = CATEGORIAS.find(
    (c) => c.id.toLowerCase() === categoriaNome.toLowerCase() || c.nome.toLowerCase() === categoriaNome.toLowerCase()
  );
  return (
    encontrada || {
      id: categoriaNome,
      nome: categoriaNome,
      localPadrao: 'GELADEIRA',
      icone: Package,
      corBg: 'bg-gray-100',
      corTexto: 'text-gray-700',
      corBorda: 'border-gray-300',
      corReal: '#475569',
      corPreenchimento: '#F1F5F9',
      descricao: 'Item cadastrado',
    }
  );
};
