import { FiltroLivros } from './types.js';
export declare class LivrosState {
    private static currentLivroId;
    private static currentEmprestimoLivroId;
    static getCurrentLivroId(): number | null;
    static setCurrentLivroId(id: number | null): void;
    static getCurrentEmprestimoLivroId(): number | null;
    static setCurrentEmprestimoLivroId(id: number | null): void;
}
export declare class LivrosManager {
    private tbody;
    private formLivro;
    constructor();
    private inicializarEventListeners;
    carregarLivros(filtro?: FiltroLivros): Promise<void>;
    private renderizarLivros;
    private criarLinhaLivro;
    private criarBotoesAcao;
    buscarLivros(): Promise<void>;
    abrirModalNovoLivro(): void;
    editarLivro(id: number): Promise<void>;
    salvarLivro(event: Event): Promise<void>;
    excluirLivro(id: number): Promise<void>;
    abrirModalEmprestimo(livroId: number, tituloLivro: string): Promise<void>;
    confirmarEmprestimo(): Promise<void>;
    devolverLivro(id: number): Promise<void>;
    private limparFormularioLivro;
    private abrirModal;
    private fecharModal;
    private escapeHtml;
    private handleError;
}
declare global {
    interface Window {
        livrosManager: LivrosManager;
    }
}
export declare function initializeLivrosManager(): void;
//# sourceMappingURL=livros.d.ts.map