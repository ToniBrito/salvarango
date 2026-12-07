import React, { useState } from 'react';
import { Leaf, Lock, Mail, User as UserIcon, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { Button } from '../components/ui/button';

interface AuthPageProps {
  onLoginSuccess: (dados: { token: string; nome: string; email: string }) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
  const [isCadastro, setIsCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    try {
      setLoading(true);
      if (isCadastro) {
        await api.cadastro({ nome, email, senha });
        setSucesso('Conta criada com sucesso! Faça login para entrar.');
        setIsCadastro(false);
        setSenha('');
      } else {
        const resp = await api.login({ email, senha });
        api.setToken(resp.token);
        localStorage.setItem('salvarango_user', JSON.stringify(resp));
        onLoginSuccess(resp);
      }
    } catch (err: any) {
      setErro(err.message || 'Erro ao realizar a operação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Wrapper com background radial e padding
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_10%_20%,#F5EFE6_0%,var(--color-bg)_90%)] p-6">
      
      {/* Card Principal */}
      <div className="relative w-full max-w-[440px] overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface px-8 py-9 shadow-[var(--shadow-lg)]">
        
        {/* Linha colorida no topo (usando before ou uma div absoluta) */}
        <div className="absolute left-0 right-0 top-0 h-[5px] bg-gradient-to-r from-primary via-secondary to-accent" />

        {/* Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[var(--color-primary-light)] shadow-[0_8px_20px_rgba(18,55,42,0.25)]">
            <Leaf size={32} color="#FFFFFF" />
          </div>
          <h1 className="mb-1 text-[1.85rem] font-bold text-primary">SalvaRango</h1>
          <p className="text-[0.9rem] leading-[1.4] text-text-secondary">
            {isCadastro
              ? 'Crie sua conta e pare de jogar comida fora'
              : 'Gestão consciente da sua geladeira e despensa'}
          </p>
        </div>

        {/* Alertas */}
        {erro && (
          <div className="mb-5 rounded-[var(--radius-sm)] border border-[#FFCDD2] bg-danger-light px-4 py-3 text-[0.88rem] font-semibold text-danger">
            {erro}
          </div>
        )}
        {sucesso && (
          <div className="mb-5 rounded-[var(--radius-sm)] border border-[#C8E6C9] bg-secondary-light px-4 py-3 text-[0.88rem] font-semibold text-secondary-hover">
            {sucesso}
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-[1.1rem]">
          {isCadastro && (
            <div className="flex flex-col gap-[0.35rem]">
              <label htmlFor="auth-nome" className="text-[0.85rem] font-bold text-text-primary">
                Nome Completo
              </label>
              <div className="relative flex items-center">
                <UserIcon size={18} className="absolute left-[0.9rem] text-text-muted pointer-events-none" />
                <input
                  id="auth-nome"
                  type="text"
                  placeholder="Seu nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] py-[0.8rem] pl-10 pr-3.5 text-[0.95rem] text-text-primary transition-all duration-200 focus:border-primary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-primary/10"
                  required
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-[0.35rem]">
            <label htmlFor="auth-email" className="text-[0.85rem] font-bold text-text-primary">
              E-mail
            </label>
            <div className="relative flex items-center">
              <Mail size={18} className="absolute left-[0.9rem] text-text-muted pointer-events-none" />
              <input
                id="auth-email"
                type="email"
                placeholder="exemplo@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] py-[0.8rem] pl-10 pr-3.5 text-[0.95rem] text-text-primary transition-all duration-200 focus:border-primary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-primary/10"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-[0.35rem]">
            <label htmlFor="auth-senha" className="text-[0.85rem] font-bold text-text-primary">
              Senha
            </label>
            <div className="relative flex items-center">
              <Lock size={18} className="absolute left-[0.9rem] text-text-muted pointer-events-none" />
              <input
                id="auth-senha"
                type="password"
                placeholder="Sua senha secreta"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-border bg-[#FAFAFA] py-[0.8rem] pl-10 pr-3.5 text-[0.95rem] text-text-primary transition-all duration-200 focus:border-primary focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-primary/10"
                required
                minLength={6}
              />
            </div>
            {isCadastro && (
              <span className="text-[0.75rem] text-text-muted">
                Mínimo de 8 caracteres recomendados
              </span>
            )}
          </div>

          {/* Usando o componente Button com uma customização para o gradiente do Auth */}
          <Button
            type="submit"
            className="mt-2 flex w-full items-center justify-center gap-[0.6rem] rounded-[var(--radius-sm)] bg-gradient-to-br from-primary to-[var(--color-primary-light)] px-4 py-[0.9rem] text-[1rem] font-bold text-white shadow-[0_6px_16px_rgba(18,55,42,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[var(--color-primary-dark)] hover:to-primary hover:shadow-[0_8px_22px_rgba(18,55,42,0.35)] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
            disabled={loading}
            id="btn-auth-submit"
          >
            <span>{loading ? 'Processando...' : isCadastro ? 'Cadastrar' : 'Entrar no Sistema'}</span>
            <ArrowRight size={18} />
          </Button>
        </form>

        {/* Footer / Toggle */}
        <div className="mt-6 border-t border-border pt-5 text-center text-[0.9rem] text-text-secondary">
          <p>
            {isCadastro ? 'Já possui uma conta?' : 'Ainda não tem cadastro?'}
            <button
              type="button"
              className="ml-1.5 cursor-pointer border-none bg-transparent font-bold text-accent underline transition-all duration-200 hover:text-accent-hover"
              onClick={() => {
                setIsCadastro(!isCadastro);
                setErro(null);
                setSucesso(null);
              }}
              id="btn-toggle-auth-mode"
            >
              {isCadastro ? 'Entrar' : 'Criar Conta'}
            </button>
          </p>
        </div>

        {/* Badge de Segurança */}
        <div className="mt-4 flex items-center justify-center gap-[0.4rem] text-[0.78rem] text-text-muted">
          <ShieldCheck size={16} />
          <span>Autenticação segura via Tokens JWT</span>
        </div>
      </div>
    </div>
  );
};