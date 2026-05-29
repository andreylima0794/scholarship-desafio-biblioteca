import { Livro, Usuario, LivroRequest, UsuarioRequest, LivroResumo, EmprestimoResponse, OperationResponse, ApiError } from './types.js';
export declare class ApiException extends Error {
    status: number;
    apiError: ApiError;
    constructor(apiError: ApiError);
}
export declare class LivrosAPI {
    static listarTodos(): Promise<Livro[]>;
    static buscarPorId(id: number): Promise<Livro>;
    static cadastrar(livro: LivroRequest): Promise<Livro>;
    static atualizar(id: number, livro: LivroRequest): Promise<Livro>;
    static excluir(id: number): Promise<OperationResponse>;
    static emprestar(livroId: number, usuarioId: number): Promise<EmprestimoResponse>;
    static devolver(livroId: number): Promise<EmprestimoResponse>;
    static buscarPorTitulo(titulo: string): Promise<Livro[]>;
    static listarDisponiveis(): Promise<Livro[]>;
    static listarEmprestados(): Promise<Livro[]>;
    static obterEstatisticas(): Promise<{
        totalLivros: number;
        livrosDisponiveis: number;
        livrosEmprestados: number;
    }>;
}
export declare class UsuariosAPI {
    static listarTodos(): Promise<Usuario[]>;
    static buscarPorId(id: number): Promise<Usuario>;
    static cadastrar(usuario: UsuarioRequest): Promise<Usuario>;
    static atualizar(id: number, usuario: UsuarioRequest): Promise<Usuario>;
    static excluir(id: number): Promise<OperationResponse>;
    static listarLivrosEmprestados(usuarioId: number): Promise<LivroResumo[]>;
    static buscarPorUsuarioId(usuarioId: number): Promise<Usuario>;
    static buscarPorNome(nome: string): Promise<Usuario[]>;
    static listarComLivros(): Promise<Usuario[]>;
    static listarSemLivros(): Promise<Usuario[]>;
    static obterEstatisticas(): Promise<{
        totalUsuarios: number;
        usuariosComLivrosEmprestados: number;
        usuariosSemLivrosEmprestados: number;
    }>;
}
export declare class Validators {
    static validarLivro(livro: LivroRequest): string[];
    static validarUsuario(usuario: UsuarioRequest): string[];
}
//# sourceMappingURL=api.d.ts.map