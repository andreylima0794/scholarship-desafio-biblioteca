import { FiltroUsuarios } from './types.js';
export declare class UsuariosState {
    private static currentUsuarioId;
    static getCurrentUsuarioId(): number | null;
    static setCurrentUsuarioId(id: number | null): void;
}
export declare class UsuariosManager {
    private tbody;
    private formUsuario;
    constructor();
    private inicializarEventListeners;
    carregarUsuarios(filtro?: FiltroUsuarios): Promise<void>;
    private renderizarUsuarios;
    private criarLinhaUsuario;
    private criarBotoesAcao;
    buscarUsuarios(): Promise<void>;
    abrirModalNovoUsuario(): void;
    editarUsuario(id: number): Promise<void>;
    salvarUsuario(event: Event): Promise<void>;
    excluirUsuario(id: number): Promise<void>;
    verLivrosEmprestados(usuarioId: number, nomeUsuario: string): Promise<void>;
    private criarLinhaLivroEmprestado;
    obterEstatisticas(): Promise<void>;
    private limparFormularioUsuario;
    private abrirModal;
    private fecharModal;
    private escapeHtml;
    private handleError;
}
declare global {
    interface Window {
        usuariosManager: UsuariosManager;
    }
}
export declare function initializeUsuariosManager(): void;
//# sourceMappingURL=usuarios.d.ts.map