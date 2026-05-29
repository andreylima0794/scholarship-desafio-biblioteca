export interface Livro {
    id: number;
    titulo: string;
    autor: string;
    anoPublicacao: number;
    disponivel: boolean;
    usuarioEmprestimo?: UsuarioResumo;
}
export interface Usuario {
    id: number;
    nome: string;
    usuarioId: number;
    livrosEmprestados: LivroResumo[];
}
export interface LivroResumo {
    id: number;
    titulo: string;
    autor: string;
    anoPublicacao: number;
}
export interface UsuarioResumo {
    id: number;
    nome: string;
    usuarioId: number;
}
export interface LivroRequest {
    titulo: string;
    autor: string;
    anoPublicacao: number;
}
export interface UsuarioRequest {
    nome: string;
    usuarioId: number;
}
export interface EmprestimoResponse {
    message: string;
    livro: LivroResumo;
    usuario?: UsuarioResumo;
}
export interface OperationResponse {
    message: string;
}
export interface ApiError {
    timestamp: string;
    status: number;
    error: string;
    message: string;
    path?: string;
    errors?: Record<string, string>;
}
export declare enum StatusLivro {
    DISPONIVEL = "disponivel",
    EMPRESTADO = "emprestado"
}
export declare enum TipoMensagem {
    SUCCESS = "success",
    ERROR = "error",
    INFO = "info",
    WARNING = "warning"
}
export type FiltroLivros = 'todos' | 'disponiveis' | 'emprestados';
export type FiltroUsuarios = 'todos' | 'com-livros' | 'sem-livros';
//# sourceMappingURL=types.d.ts.map