// usuarios.ts - Lógica específica para gerenciamento de usuários

import { Usuario, UsuarioRequest, LivroResumo, FiltroUsuarios, TipoMensagem } from './types.js';
import { UsuariosAPI, ApiException, Validators } from './api.js';
import { showMessage, showLoading, hideLoading } from './utils.js';

// Estado global para usuários
export class UsuariosState {
    private static currentUsuarioId: number | null = null;

    static getCurrentUsuarioId(): number | null {
        return this.currentUsuarioId;
    }

    static setCurrentUsuarioId(id: number | null): void {
        this.currentUsuarioId = id;
    }
}

// Classe principal para gerenciar usuários
export class UsuariosManager {
    private tbody: HTMLElement;
    private formUsuario: HTMLFormElement;

    constructor() {
        this.tbody = document.getElementById('usuarios-tbody')!;
        this.formUsuario = document.getElementById('form-usuario') as HTMLFormElement;

        this.inicializarEventListeners();
    }

    private setActiveFilterButton(filtro: string): void {
        // Remove active de todos os botões de filtro
        document.querySelectorAll('#usuarios-section .btn-secondary').forEach(btn => {
            btn.classList.remove('active');
        });

        // Adiciona active ao botão correto
        switch (filtro) {
            case 'com-livros':
                document.getElementById('btn-usuarios-com-livros')?.classList.add('active');
                break;
            case 'sem-livros':
                document.getElementById('btn-usuarios-sem-livros')?.classList.add('active');
                break;
            default:
                document.getElementById('btn-todos-usuarios')?.classList.add('active');
        }
    }

    private inicializarEventListeners(): void {
        // Botões principais
        document.getElementById('btn-novo-usuario')?.addEventListener('click', () => this.abrirModalNovoUsuario());
        document.getElementById('btn-todos-usuarios')?.addEventListener('click', () => this.carregarUsuarios());
        document.getElementById('btn-usuarios-com-livros')?.addEventListener('click', () => this.carregarUsuarios('com-livros'));
        document.getElementById('btn-usuarios-sem-livros')?.addEventListener('click', () => this.carregarUsuarios('sem-livros'));

        // Busca
        document.getElementById('btn-buscar-usuario')?.addEventListener('click', () => this.buscarUsuarios());
        document.getElementById('buscar-usuario')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.buscarUsuarios();
        });

        // Formulário
        this.formUsuario?.addEventListener('submit', (e) => this.salvarUsuario(e));

        // Event delegation para botões de ação dos usuários
        this.tbody.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            const button = target.closest('.action-btn') as HTMLElement;

            if (!button) return;

            const action = button.dataset.action;
            const usuarioId = button.dataset.usuarioId;

            switch (action) {
                case 'ver-livros':
                    const nome = button.dataset.usuarioNome;
                    this.verLivrosEmprestados(Number(usuarioId), nome!);
                    break;
                case 'editar':
                    this.editarUsuario(Number(usuarioId));
                    break;
                case 'excluir':
                    this.excluirUsuario(Number(usuarioId));
                    break;
            }
        });
    }

    // Carregar e renderizar usuários
    async carregarUsuarios(filtro: FiltroUsuarios = 'todos'): Promise<void> {
        try {
            showLoading();
            this.setActiveFilterButton(filtro);
            let usuarios: Usuario[];

            switch (filtro) {
                case 'com-livros':
                    usuarios = await UsuariosAPI.listarComLivros();
                    break;
                case 'sem-livros':
                    usuarios = await UsuariosAPI.listarSemLivros();
                    break;
                default:
                    usuarios = await UsuariosAPI.listarTodos();
            }

            this.renderizarUsuarios(usuarios);
        } catch (error) {
            this.handleError(error, 'Erro ao carregar usuários');
        } finally {
            hideLoading();
        }
    }

    private renderizarUsuarios(usuarios: Usuario[]): void {
        this.tbody.innerHTML = '';

        if (usuarios.length === 0) {
            this.tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 30px; color: var(--card-text-color);">
                        Nenhum usuário encontrado
                    </td>
                </tr>
            `;
            return;
        }

        usuarios.forEach(usuario => {
            const row = this.criarLinhaUsuario(usuario);
            this.tbody.appendChild(row);
        });

        // Renderizar ícones Lucide
        if (typeof (window as any).lucide !== 'undefined') {
            (window as any).lucide.createIcons();
        }
    }

    private criarLinhaUsuario(usuario: Usuario): HTMLTableRowElement {
        const row = document.createElement('tr');

        const livrosCount = usuario.livrosEmprestados ? usuario.livrosEmprestados.length : 0;
        const livrosInfo = livrosCount > 0
            ? `<span class="status-badge status-emprestado">${livrosCount} livro(s)</span>`
            : `<span class="status-badge status-disponivel">Nenhum</span>`;

        const acoes = this.criarBotoesAcao(usuario);

        row.innerHTML = `
            <td>${usuario.id}</td>
            <td><strong>${this.escapeHtml(usuario.nome)}</strong></td>
            <td>${usuario.usuarioId}</td>
            <td>${livrosInfo}</td>
            <td>${acoes}</td>
        `;

        return row;
    }

    private criarBotoesAcao(usuario: Usuario): string {
        return `
            <div style="display: flex; gap: 5px;">
                <button class="action-btn btn-info" data-action="ver-livros" data-usuario-id="${usuario.id}" data-usuario-nome="${this.escapeHtml(usuario.nome)}" title="Ver livros emprestados">
                    <i data-lucide="book-open"></i> Livros
                </button>
                <button class="action-btn btn-warning" data-action="editar" data-usuario-id="${usuario.id}" title="Editar usuário">
                    <i data-lucide="edit"></i> Editar
                </button>
                <button class="action-btn btn-danger" data-action="excluir" data-usuario-id="${usuario.id}" title="Excluir usuário">
                    <i data-lucide="trash-2"></i> Excluir
                </button>
            </div>
        `;
    }

    // Buscar usuários
    async buscarUsuarios(): Promise<void> {
        const input = document.getElementById('buscar-usuario') as HTMLInputElement;
        const nome = input.value.trim();

        if (!nome) {
            await this.carregarUsuarios();
            return;
        }

        try {
            showLoading();
            const usuarios = await UsuariosAPI.buscarPorNome(nome);
            this.renderizarUsuarios(usuarios);

            if (usuarios.length === 0) {
                showMessage(`Nenhum usuário encontrado com o nome "${nome}"`, TipoMensagem.INFO);
            }
        } catch (error) {
            this.handleError(error, 'Erro na busca de usuários');
        } finally {
            hideLoading();
        }
    }

    // Modal e formulário para novo/editar usuário
    abrirModalNovoUsuario(): void {
        this.limparFormularioUsuario();
        UsuariosState.setCurrentUsuarioId(null);
        document.getElementById('modal-usuario-title')!.textContent = 'Novo Usuário';
        this.abrirModal('modal-usuario');
        (document.getElementById('usuario-nome') as HTMLInputElement).focus();
    }

    async editarUsuario(id: number): Promise<void> {
        try {
            showLoading();
            const usuario = await UsuariosAPI.buscarPorId(id);

            UsuariosState.setCurrentUsuarioId(id);
            document.getElementById('modal-usuario-title')!.textContent = 'Editar Usuário';

            (document.getElementById('usuario-nome') as HTMLInputElement).value = usuario.nome;
            (document.getElementById('usuario-id') as HTMLInputElement).value = usuario.usuarioId.toString();

            this.abrirModal('modal-usuario');
            (document.getElementById('usuario-nome') as HTMLInputElement).focus();
        } catch (error) {
            this.handleError(error, 'Erro ao carregar dados do usuário');
        } finally {
            hideLoading();
        }
    }

    async salvarUsuario(event: Event): Promise<void> {
        event.preventDefault();

        const nome = (document.getElementById('usuario-nome') as HTMLInputElement).value.trim();
        const usuarioId = parseInt((document.getElementById('usuario-id') as HTMLInputElement).value);

        const usuarioRequest: UsuarioRequest = { nome, usuarioId };

        // Validar dados
        const erros = Validators.validarUsuario(usuarioRequest);
        if (erros.length > 0) {
            showMessage(`Dados inválidos: ${erros.join(', ')}`, TipoMensagem.ERROR);
            return;
        }

        try {
            showLoading();
            const currentId = UsuariosState.getCurrentUsuarioId();

            if (currentId) {
                await UsuariosAPI.atualizar(currentId, usuarioRequest);
                showMessage('Usuário atualizado com sucesso!', TipoMensagem.SUCCESS);
            } else {
                await UsuariosAPI.cadastrar(usuarioRequest);
                showMessage('Usuário cadastrado com sucesso!', TipoMensagem.SUCCESS);
            }

            this.fecharModal('modal-usuario');
            await this.carregarUsuarios();
            this.limparFormularioUsuario();
        } catch (error) {
            this.handleError(error, 'Erro ao salvar usuário');
        } finally {
            hideLoading();
        }
    }

    // Excluir usuário
    async excluirUsuario(id: number): Promise<void> {
        if (!confirm('Tem certeza que deseja excluir este usuário?')) {
            return;
        }

        try {
            showLoading();
            await UsuariosAPI.excluir(id);
            showMessage('Usuário excluído com sucesso!', TipoMensagem.SUCCESS);
            await this.carregarUsuarios();
        } catch (error) {
            this.handleError(error, 'Erro ao excluir usuário');
        } finally {
            hideLoading();
        }
    }

    // Ver livros emprestados por usuário
    async verLivrosEmprestados(usuarioId: number, nomeUsuario: string): Promise<void> {
        try {
            showLoading();
            const livros = await UsuariosAPI.listarLivrosEmprestados(usuarioId);

            document.getElementById('modal-livros-usuario-title')!.textContent = `Livros de ${nomeUsuario}`;

            const tbody = document.getElementById('livros-usuario-tbody')!;
            tbody.innerHTML = '';

            if (livros.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 30px; color: var(--card-text-color);">
                            Este usuário não possui livros emprestados
                        </td>
                    </tr>
                `;
            } else {
                livros.forEach(livro => {
                    const row = this.criarLinhaLivroEmprestado(livro);
                    tbody.appendChild(row);
                });
            }

            this.abrirModal('modal-livros-usuario');
        } catch (error) {
            this.handleError(error, 'Erro ao carregar livros emprestados');
        } finally {
            hideLoading();
        }
    }

    private criarLinhaLivroEmprestado(livro: LivroResumo): HTMLTableRowElement {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${livro.id}</td>
            <td><strong>${this.escapeHtml(livro.titulo)}</strong></td>
            <td>${this.escapeHtml(livro.autor)}</td>
            <td>${livro.anoPublicacao}</td>
        `;

        return row;
    }

    // Utilitários
    private limparFormularioUsuario(): void {
        this.formUsuario.reset();
        UsuariosState.setCurrentUsuarioId(null);
        this.formUsuario.querySelectorAll('input.error, select.error').forEach(el => el.classList.remove('error'));
    }

    private abrirModal(modalId: string): void {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    private fecharModal(modalId: string): void {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    private handleError(error: unknown, defaultMessage: string): void {
        if (error instanceof ApiException) {
            if (error.apiError.errors) {
                const validationErrors = Object.values(error.apiError.errors).join(', ');
                showMessage(`${error.message}: ${validationErrors}`, TipoMensagem.ERROR);
            } else {
                showMessage(error.message, TipoMensagem.ERROR);
            }
        } else if (error instanceof Error) {
            showMessage(`${defaultMessage}: ${error.message}`, TipoMensagem.ERROR);
        } else {
            showMessage(defaultMessage, TipoMensagem.ERROR);
        }
        console.error('Erro detalhado:', error);
    }
}

// Instância global para uso nos event handlers inline
declare global {
    interface Window {
        usuariosManager: UsuariosManager;
    }
}

// Exportar para uso global
export function initializeUsuariosManager(): void {
    window.usuariosManager = new UsuariosManager();
}