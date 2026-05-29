// livros.ts - Lógica específica para gerenciamento de livros

import { Livro, LivroRequest, FiltroLivros, TipoMensagem } from './types.js';
import { LivrosAPI, UsuariosAPI, ApiException, Validators } from './api.js';
import { showMessage, showLoading, hideLoading } from './utils.js';

// Estado global para livros
export class LivrosState {
    private static currentLivroId: number | null = null;
    private static currentEmprestimoLivroId: number | null = null;

    static getCurrentLivroId(): number | null {
        return this.currentLivroId;
    }

    static setCurrentLivroId(id: number | null): void {
        this.currentLivroId = id;
    }

    static getCurrentEmprestimoLivroId(): number | null {
        return this.currentEmprestimoLivroId;
    }

    static setCurrentEmprestimoLivroId(id: number | null): void {
        this.currentEmprestimoLivroId = id;
    }
}

// Classe principal para gerenciar livros
export class LivrosManager {
    private cardsContainer: HTMLElement;
    private formLivro: HTMLFormElement;

    constructor() {
        this.cardsContainer = document.getElementById('livros-cards-container')!;
        this.formLivro = document.getElementById('form-livro') as HTMLFormElement;

        this.inicializarEventListeners();
    }

    private setActiveFilterButton(filtro: string): void {
        // Remove active de todos os botões de filtro
        document.querySelectorAll('#livros-section .btn-secondary').forEach(btn => {
            btn.classList.remove('active');
        });

        // Adiciona active ao botão correto
        switch (filtro) {
            case 'disponiveis':
                document.getElementById('btn-livros-disponiveis')?.classList.add('active');
                break;
            case 'emprestados':
                document.getElementById('btn-livros-emprestados')?.classList.add('active');
                break;
            default:
                document.getElementById('btn-todos-livros')?.classList.add('active');
        }
    }

    private inicializarEventListeners(): void {
        // Botões principais
        document.getElementById('btn-novo-livro')?.addEventListener('click', () => this.abrirModalNovoLivro());
        document.getElementById('btn-todos-livros')?.addEventListener('click', () => this.carregarLivros());
        document.getElementById('btn-livros-disponiveis')?.addEventListener('click', () => this.carregarLivros('disponiveis'));
        document.getElementById('btn-livros-emprestados')?.addEventListener('click', () => this.carregarLivros('emprestados'));

        // Busca
        document.getElementById('btn-buscar-livro')?.addEventListener('click', () => this.buscarLivros());
        document.getElementById('buscar-livro')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.buscarLivros();
        });

        // Formulário
        this.formLivro?.addEventListener('submit', (e) => this.salvarLivro(e));

        // Empréstimo
        document.getElementById('confirmar-emprestimo')?.addEventListener('click', () => this.confirmarEmprestimo());

        // Event delegation para botões de ação dos livros
        this.cardsContainer.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            const button = target.closest('.action-btn') as HTMLElement;

            if (!button) return;

            const action = button.dataset.action;
            const livroId = button.dataset.livroId;

            switch (action) {
                case 'emprestar':
                    const titulo = button.dataset.livroTitulo;
                    this.abrirModalEmprestimo(Number(livroId), titulo!);
                    break;
                case 'editar':
                    this.editarLivro(Number(livroId));
                    break;
                case 'excluir':
                    this.excluirLivro(Number(livroId));
                    break;
                case 'devolver':
                    this.devolverLivro(Number(livroId));
                    break;
            }
        });
    }

    // Carregar e renderizar livros
    async carregarLivros(filtro: FiltroLivros = 'todos'): Promise<void> {
        try {
            showLoading();

            this.setActiveFilterButton(filtro);
            let livros: Livro[];

            switch (filtro) {
                case 'disponiveis':
                    livros = await LivrosAPI.listarDisponiveis();
                    break;
                case 'emprestados':
                    livros = await LivrosAPI.listarEmprestados();
                    break;
                default:
                    livros = await LivrosAPI.listarTodos();
            }

            this.renderizarLivros(livros);
        } catch (error) {
            this.handleError(error, 'Erro ao carregar livros');
        } finally {
            hideLoading();
        }
    }

    private renderizarLivros(livros: Livro[]): void {
        this.cardsContainer.innerHTML = '';

        if (livros.length === 0) {
            this.cardsContainer.innerHTML = `
                <div style="text-align: center; padding: 50px; color: var(--card-text-color); font-size: 1.2em; width: 100%;">
                    Nenhum livro encontrado
                </div>
            `;
            return;
        }

        livros.forEach(livro => {
            const card = this.criarCardLivro(livro);
            this.cardsContainer.appendChild(card);
        });

        // Renderizar ícones Lucide
        if (typeof (window as any).lucide !== 'undefined') {
            (window as any).lucide.createIcons();
        }
    }

    private criarCardLivro(livro: Livro): HTMLDivElement {
        const card = document.createElement('div');
        card.className = 'book-card';

        const statusBadge = livro.disponivel
            ? '<span class="status-badge status-disponivel">✅ Disponível</span>'
            : '<span class="status-badge status-emprestado">📋 Emprestado</span>';

        const usuarioInfo = livro.usuarioEmprestimo
            ? `<p><strong>Emprestado para:</strong> ${this.escapeHtml(livro.usuarioEmprestimo.nome)} (ID: ${livro.usuarioEmprestimo.usuarioId})</p>`
            : '<p>Não emprestado</p>';

        const acoes = this.criarBotoesAcao(livro);

        card.innerHTML = `
            <h3>${this.escapeHtml(livro.titulo)}</h3>
            <p><strong>Autor:</strong> ${this.escapeHtml(livro.autor)}</p>
            <p><strong>Ano:</strong> ${livro.anoPublicacao}</p>
            <div class="card-status">${statusBadge}</div>
            ${usuarioInfo}
            <div class="card-actions">
                ${acoes}
            </div>
        `;

        return card;
    }

    private criarBotoesAcao(livro: Livro): string {
        if (livro.disponivel) {
            return `
                <button class="action-btn btn-success" data-action="emprestar" data-livro-id="${livro.id}" data-livro-titulo="${this.escapeHtml(livro.titulo)}">
                    <i data-lucide="clipboard-list"></i> Emprestar
                </button>
                <button class="action-btn btn-info" data-action="editar" data-livro-id="${livro.id}">
                    <i data-lucide="edit"></i> Editar
                </button>
                <button class="action-btn btn-danger" data-action="excluir" data-livro-id="${livro.id}">
                    <i data-lucide="trash-2"></i> Excluir
                </button>
            `;
        } else {
            return `
                <button class="action-btn btn-warning" data-action="devolver" data-livro-id="${livro.id}">
                    <i data-lucide="rotate-ccw"></i> Devolver
                </button>
                <button class="action-btn btn-info" data-action="editar" data-livro-id="${livro.id}">
                    <i data-lucide="edit"></i> Editar
                </button>
            `;
        }
    }

    // Buscar livros
    async buscarLivros(): Promise<void> {
        const input = document.getElementById('buscar-livro') as HTMLInputElement;
        const titulo = input.value.trim();

        if (!titulo) {
            await this.carregarLivros();
            return;
        }

        try {
            showLoading();
            const livros = await LivrosAPI.buscarPorTitulo(titulo);
            this.renderizarLivros(livros);

            if (livros.length === 0) {
                showMessage(`Nenhum livro encontrado com o título "${titulo}"`, TipoMensagem.INFO);
            }
        } catch (error) {
            this.handleError(error, 'Erro na busca de livros');
        } finally {
            hideLoading();
        }
    }

    // Modal e formulário para novo/editar livro
    abrirModalNovoLivro(): void {
        this.limparFormularioLivro();
        LivrosState.setCurrentLivroId(null);
        document.getElementById('modal-livro-title')!.textContent = 'Novo Livro';
        this.abrirModal('modal-livro');
        (document.getElementById('livro-titulo') as HTMLInputElement).focus();
    }

    async editarLivro(id: number): Promise<void> {
        try {
            showLoading();
            const livro = await LivrosAPI.buscarPorId(id);

            LivrosState.setCurrentLivroId(id);
            document.getElementById('modal-livro-title')!.textContent = 'Editar Livro';

            (document.getElementById('livro-titulo') as HTMLInputElement).value = livro.titulo;
            (document.getElementById('livro-autor') as HTMLInputElement).value = livro.autor;
            (document.getElementById('livro-ano') as HTMLInputElement).value = livro.anoPublicacao.toString();

            this.abrirModal('modal-livro');
            (document.getElementById('livro-titulo') as HTMLInputElement).focus();
        } catch (error) {
            this.handleError(error, 'Erro ao carregar dados do livro');
        } finally {
            hideLoading();
        }
    }

    async salvarLivro(event: Event): Promise<void> {
        event.preventDefault();

        const titulo = (document.getElementById('livro-titulo') as HTMLInputElement).value.trim();
        const autor = (document.getElementById('livro-autor') as HTMLInputElement).value.trim();
        const anoPublicacao = parseInt((document.getElementById('livro-ano') as HTMLInputElement).value);

        const livroRequest: LivroRequest = { titulo, autor, anoPublicacao };

        // Validar dados
        const erros = Validators.validarLivro(livroRequest);
        if (erros.length > 0) {
            showMessage(`Dados inválidos: ${erros.join(', ')}`, TipoMensagem.ERROR);
            return;
        }

        try {
            showLoading();
            const currentId = LivrosState.getCurrentLivroId();

            if (currentId) {
                await LivrosAPI.atualizar(currentId, livroRequest);
                showMessage('Livro atualizado com sucesso!', TipoMensagem.SUCCESS);
            } else {
                await LivrosAPI.cadastrar(livroRequest);
                showMessage('Livro cadastrado com sucesso!', TipoMensagem.SUCCESS);
            }

            this.fecharModal('modal-livro');
            await this.carregarLivros();
            this.limparFormularioLivro();
        } catch (error) {
            this.handleError(error, 'Erro ao salvar livro');
        } finally {
            hideLoading();
        }
    }

    // Excluir livro
    async excluirLivro(id: number): Promise<void> {
        if (!confirm('Tem certeza que deseja excluir este livro?')) {
            return;
        }

        try {
            showLoading();
            await LivrosAPI.excluir(id);
            showMessage('Livro excluído com sucesso!', TipoMensagem.SUCCESS);
            await this.carregarLivros();
        } catch (error) {
            this.handleError(error, 'Erro ao excluir livro');
        } finally {
            hideLoading();
        }
    }

    // Empréstimo de livros
    async abrirModalEmprestimo(livroId: number, tituloLivro: string): Promise<void> {
        LivrosState.setCurrentEmprestimoLivroId(livroId);
        document.getElementById('emprestimo-info')!.textContent = `Emprestar: ${tituloLivro}`;

        try {
            showLoading();
            const usuarios = await UsuariosAPI.listarTodos();
            const select = document.getElementById('select-usuario') as HTMLSelectElement;

            select.innerHTML = '<option value="">Selecione um usuário...</option>';

            usuarios.forEach(usuario => {
                const option = document.createElement('option');
                option.value = usuario.id.toString();
                option.textContent = `${usuario.nome} (ID: ${usuario.usuarioId})`;
                select.appendChild(option);
            });

            this.abrirModal('modal-emprestimo');
        } catch (error) {
            this.handleError(error, 'Erro ao carregar usuários para empréstimo');
        } finally {
            hideLoading();
        }
    }

    async confirmarEmprestimo(): Promise<void> {
        const select = document.getElementById('select-usuario') as HTMLSelectElement;
        const usuarioId = parseInt(select.value);

        if (!usuarioId) {
            showMessage('Selecione um usuário para o empréstimo', TipoMensagem.ERROR);
            return;
        }

        const livroId = LivrosState.getCurrentEmprestimoLivroId();
        if (!livroId) {
            showMessage('Erro: livro não identificado', TipoMensagem.ERROR);
            return;
        }

        try {
            showLoading();
            await LivrosAPI.emprestar(livroId, usuarioId);
            showMessage('Livro emprestado com sucesso!', TipoMensagem.SUCCESS);

            this.fecharModal('modal-emprestimo');
            await this.carregarLivros();
        } catch (error) {
            this.handleError(error, 'Erro ao emprestar livro');
        } finally {
            hideLoading();
        }
    }

    // Devolução de livros
    async devolverLivro(id: number): Promise<void> {
        if (!confirm('Confirmar devolução do livro?')) {
            return;
        }

        try {
            showLoading();
            await LivrosAPI.devolver(id);
            showMessage('Livro devolvido com sucesso!', TipoMensagem.SUCCESS);
            await this.carregarLivros();
        } catch (error) {
            this.handleError(error, 'Erro ao devolver livro');
        } finally {
            hideLoading();
        }
    }

    // Utilitários
    private limparFormularioLivro(): void {
        this.formLivro.reset();
        LivrosState.setCurrentLivroId(null);
        this.formLivro.querySelectorAll('input.error, select.error').forEach(el => el.classList.remove('error'));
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
        livrosManager: LivrosManager;
    }
}

// Exportar para uso global
export function initializeLivrosManager(): void {
    window.livrosManager = new LivrosManager();
}