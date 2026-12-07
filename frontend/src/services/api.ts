const API_BASE_URL = 'http://localhost:8080/api';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('salvarango_token');
  }

  setToken(token: string): void {
    localStorage.setItem('salvarango_token', token);
  }

  clearToken(): void {
    localStorage.removeItem('salvarango_token');
    localStorage.removeItem('salvarango_user');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 204) {
        return {} as T;
      }

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {
          errorData = { message: `Erro HTTP ${response.status}: ${response.statusText}` };
        }

        if (response.status === 401) {
          // Token expirado ou inválido
          this.clearToken();
          window.dispatchEvent(new Event('auth:unauthorized'));
        }

        const errorMessage =
          errorData.message ||
          errorData.error ||
          (errorData.messages ? Object.values(errorData.messages).join(' | ') : 'Erro ao processar solicitação');

        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (err: any) {
      throw err;
    }
  }

  // --- Auth & Usuários ---
  async login(dados: { email: string; senha: string }) {
    return this.request<{ token: string; nome: string; email: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  }

  async cadastro(dados: { nome: string; email: string; senha: string }) {
    return this.request<{ id: number; nome: string; email: string }>('/usuarios', {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  }

  async getMe() {
    return this.request<{ id: number; nome: string; email: string }>('/usuarios/me');
  }

  // --- Alimentos ---
  async getMeusAlimentos() {
    return this.request<any[]>('/alimentos/meus-alimentos');
  }

  async getAlertas() {
    return this.request<any[]>('/alimentos/alertas');
  }

  async criarAlimento(alimento: any) {
    return this.request<any>('/alimentos', {
      method: 'POST',
      body: JSON.stringify(alimento),
    });
  }

  async atualizarAlimento(id: number, alimento: any) {
    return this.request<any>(`/alimentos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(alimento),
    });
  }

  async deletarAlimento(id: number) {
    return this.request<void>(`/alimentos/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();
