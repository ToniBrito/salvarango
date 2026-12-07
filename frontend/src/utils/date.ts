export function calcularDiasRestantes(dataValidade: string): number {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  // Considera o fuso horário local ao interpretar YYYY-MM-DD
  const [ano, mes, dia] = dataValidade.split('-').map(Number);
  const dataVal = new Date(ano, mes - 1, dia);
  dataVal.setHours(0, 0, 0, 0);

  const diffTime = dataVal.getTime() - hoje.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function formatarData(dataValidade: string): string {
  if (!dataValidade) return '';
  const [ano, mes, dia] = dataValidade.split('-');
  return `${dia}/${mes}/${ano}`;
}

export type StatusValidade = 'vencido' | 'urgente' | 'atencao' | 'ok';

export function obterStatusValidade(diasRestantes: number): {
  status: StatusValidade;
  label: string;
  badgeClass: string;
} {
  if (diasRestantes < 0) {
    const dias = Math.abs(diasRestantes);
    return {
      status: 'vencido',
      label: `Venceu há ${dias} ${dias === 1 ? 'dia' : 'dias'}`,
      badgeClass: 'badge-vencido',
    };
  }
  if (diasRestantes === 0) {
    return {
      status: 'urgente',
      label: 'Vence hoje!',
      badgeClass: 'badge-urgente',
    };
  }
  if (diasRestantes <= 3) {
    return {
      status: 'urgente',
      label: `Vence em ${diasRestantes} ${diasRestantes === 1 ? 'dia' : 'dias'}`,
      badgeClass: 'badge-urgente',
    };
  }
  if (diasRestantes <= 7) {
    return {
      status: 'atencao',
      label: `Vence em ${diasRestantes} dias`,
      badgeClass: 'badge-atencao',
    };
  }
  return {
    status: 'ok',
    label: `${diasRestantes} dias restantes`,
    badgeClass: 'badge-ok',
  };
}
