// types.ts - Definições de tipos para o sistema de biblioteca

// Interface para Livro conforme a API
export interface Livro {
    id: number;
    titulo: string;
    autor: string;
    anoPublicacao: number;
    disponivel: boolean;
    usuarioEmprestimo?: UsuarioResumo;
}

// Interface para Usuário conforme a API
export interface Usuario {
    id: number;
    nome: string;
    usuarioId: number;
    livrosEmprestados: LivroResumo[];
}

// Interface para resumo de livro (usado em relacionamentos)
export interface LivroResumo {
    id: number;
    titulo: string;
    autor: string;
    anoPublicacao: number;
}

// Interface para resumo de usuário (usado em relacionamentos)
export interface UsuarioResumo {
    id: number;
    nome: string;
    usuarioId: number;
}

// DTOs para requisições
export interface LivroRequest {
    titulo: string;
    autor: string;
    anoPublicacao: number;
}

export interface UsuarioRequest {
    nome: string;
    usuarioId: number;
}

// Interface para resposta de empréstimo
export interface EmprestimoResponse {
    message: string;
    livro: LivroResumo;
    usuario?: UsuarioResumo;
}

// Interface para resposta de operações simples
export interface OperationResponse {
    message: string;
}

// Interface para tratamento de erros da API
export interface ApiError {
    timestamp: string;
    status: number;
    error: string;
    message: string;
    path?: string;
    errors?: Record<string, string>;
}

// Enums para status e tipos
export enum StatusLivro {
    DISPONIVEL = 'disponivel',
    EMPRESTADO = 'emprestado'
}

export enum TipoMensagem {
    SUCCESS = 'success',
    ERROR = 'error',
    INFO = 'info',
    WARNING = 'warning'
}

// Tipos para filtros de busca
export type FiltroLivros = 'todos' | 'disponiveis' | 'emprestados';
export type FiltroUsuarios = 'todos' | 'com-livros' | 'sem-livros';