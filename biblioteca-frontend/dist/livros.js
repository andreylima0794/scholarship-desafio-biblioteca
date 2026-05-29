// livros.ts - Lógica específica para gerenciamento de livros
import { TipoMensagem } from './types.js';
import { LivrosAPI, UsuariosAPI, ApiException, Validators } from './api.js';
import { showMessage, showLoading, hideLoading } from './utils.js';
// Estado global para livros
export class LivrosState {
    static getCurrentLivroId() {
        return this.currentLivroId;
    }
    static setCurrentLivroId(id) {
        this.currentLivroId = id;
    }
    static getCurrentEmprestimoLivroId() {
        return this.currentEmprestimoLivroId;
    }
    static setCurrentEmprestimoLivroId(id) {
        this.currentEmprestimoLivroId = id;
    }
}
LivrosState.currentLivroId = null;
LivrosState.currentEmprestimoLivroId = null;
// Classe principal para gerenciar livros
export class LivrosManager {
    constructor() {
        this.tbody = document.getElementById('livros-tbody');
        this.formLivro = document.getElementById('form-livro');
        this.inicializarEventListeners();
    }
    inicializarEventListeners() {
        // Botões principais
        document.getElementById('btn-novo-livro')?.addEventListener('click', () => this.abrirModalNovoLivro());
        document.getElementById('btn-todos-livros')?.addEventListener('click', () => this.carregarLivros());
        document.getElementById('btn-livros-disponiveis')?.addEventListener('click', () => this.carregarLivros('disponiveis'));
        document.getElementById('btn-livros-emprestados')?.addEventListener('click', () => this.carregarLivros('emprestados'));
        // Busca
        document.getElementById('btn-buscar-livro')?.addEventListener('click', () => this.buscarLivros());
        document.getElementById('buscar-livro')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter')
                this.buscarLivros();
        });
        // Formulário
        this.formLivro?.addEventListener('submit', (e) => this.salvarLivro(e));
        // Empréstimo
        document.getElementById('confirmar-emprestimo')?.addEventListener('click', () => this.confirmarEmprestimo());
    }
    // Carregar e renderizar livros
    async carregarLivros(filtro = 'todos') {
        try {
            showLoading();
            let livros;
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
        }
        catch (error) {
            this.handleError(error, 'Erro ao carregar livros');
        }
        finally {
            hideLoading();
        }
    }
    renderizarLivros(livros) {
        this.tbody.innerHTML = '';
        if (livros.length === 0) {
            this.tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 30px; color: #718096;">
                        Nenhum livro encontrado
                    </td>
                </tr>
            `;
            return;
        }
        livros.forEach(livro => {
            const row = this.criarLinhaLivro(livro);
            this.tbody.appendChild(row);
        });
    }
    criarLinhaLivro(livro) {
        const row = document.createElement('tr');
        const statusBadge = livro.disponivel
            ? '<span class="status-badge status-disponivel">✅ Disponível</span>'
            : '<span class="status-badge status-emprestado">📋 Emprestado</span>';
        const usuarioInfo = livro.usuarioEmprestimo
            ? `${livro.usuarioEmprestimo.nome} (ID: ${livro.usuarioEmprestimo.usuarioId})`
            : '-';
        const acoes = this.criarBotoesAcao(livro);
        row.innerHTML = `
            <td>${livro.id}</td>
            <td><strong>${this.escapeHtml(livro.titulo)}</strong></td>
            <td>${this.escapeHtml(livro.autor)}</td>
            <td>${livro.anoPublicacao}</td>
            <td>${statusBadge}</td>
            <td>${usuarioInfo}</td>
            <td>${acoes}</td>
        `;
        return row;
    }
    criarBotoesAcao(livro) {
        if (livro.disponivel) {
            return `
                <button class="action-btn btn-success" onclick="livrosManager.abrirModalEmprestimo(${livro.id}, '${this.escapeHtml(livro.titulo)}')">
                    📋 Emprestar
                </button>
                <button class="action-btn btn-info" onclick="livrosManager.editarLivro(${livro.id})">
                    ✏️ Editar
                </button>
                <button class="action-btn btn-danger" onclick="livrosManager.excluirLivro(${livro.id})">
                    🗑️ Excluir
                </button>
            `;
        }
        else {
            return `
                <button class="action-btn btn-warning" onclick="livrosManager.devolverLivro(${livro.id})">
                    ↩️ Devolver
                </button>
                <button class="action-btn btn-info" onclick="livrosManager.editarLivro(${livro.id})">
                    ✏️ Editar
                </button>
            `;
        }
    }
    // Buscar livros
    async buscarLivros() {
        const input = document.getElementById('buscar-livro');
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
        }
        catch (error) {
            this.handleError(error, 'Erro na busca de livros');
        }
        finally {
            hideLoading();
        }
    }
    // Modal e formulário para novo/editar livro
    abrirModalNovoLivro() {
        this.limparFormularioLivro();
        LivrosState.setCurrentLivroId(null);
        document.getElementById('modal-livro-title').textContent = 'Novo Livro';
        this.abrirModal('modal-livro');
    }
    async editarLivro(id) {
        try {
            showLoading();
            const livro = await LivrosAPI.buscarPorId(id);
            LivrosState.setCurrentLivroId(id);
            document.getElementById('modal-livro-title').textContent = 'Editar Livro';
            document.getElementById('livro-titulo').value = livro.titulo;
            document.getElementById('livro-autor').value = livro.autor;
            document.getElementById('livro-ano').value = livro.anoPublicacao.toString();
            this.abrirModal('modal-livro');
        }
        catch (error) {
            this.handleError(error, 'Erro ao carregar dados do livro');
        }
        finally {
            hideLoading();
        }
    }
    async salvarLivro(event) {
        event.preventDefault();
        const titulo = document.getElementById('livro-titulo').value.trim();
        const autor = document.getElementById('livro-autor').value.trim();
        const anoPublicacao = parseInt(document.getElementById('livro-ano').value);
        const livroRequest = { titulo, autor, anoPublicacao };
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
            }
            else {
                await LivrosAPI.cadastrar(livroRequest);
                showMessage('Livro cadastrado com sucesso!', TipoMensagem.SUCCESS);
            }
            this.fecharModal('modal-livro');
            await this.carregarLivros();
            this.limparFormularioLivro();
        }
        catch (error) {
            this.handleError(error, 'Erro ao salvar livro');
        }
        finally {
            hideLoading();
        }
    }
    // Excluir livro
    async excluirLivro(id) {
        if (!confirm('Tem certeza que deseja excluir este livro?')) {
            return;
        }
        try {
            showLoading();
            await LivrosAPI.excluir(id);
            showMessage('Livro excluído com sucesso!', TipoMensagem.SUCCESS);
            await this.carregarLivros();
        }
        catch (error) {
            this.handleError(error, 'Erro ao excluir livro');
        }
        finally {
            hideLoading();
        }
    }
    // Empréstimo de livros
    async abrirModalEmprestimo(livroId, tituloLivro) {
        LivrosState.setCurrentEmprestimoLivroId(livroId);
        document.getElementById('emprestimo-info').textContent = `Emprestar: ${tituloLivro}`;
        try {
            showLoading();
            const usuarios = await UsuariosAPI.listarTodos();
            const select = document.getElementById('select-usuario');
            select.innerHTML = '<option value="">Selecione um usuário...</option>';
            usuarios.forEach(usuario => {
                const option = document.createElement('option');
                option.value = usuario.id.toString();
                option.textContent = `${usuario.nome} (ID: ${usuario.usuarioId})`;
                select.appendChild(option);
            });
            this.abrirModal('modal-emprestimo');
        }
        catch (error) {
            this.handleError(error, 'Erro ao carregar usuários para empréstimo');
        }
        finally {
            hideLoading();
        }
    }
    async confirmarEmprestimo() {
        const select = document.getElementById('select-usuario');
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
        }
        catch (error) {
            this.handleError(error, 'Erro ao emprestar livro');
        }
        finally {
            hideLoading();
        }
    }
    // Devolução de livros
    async devolverLivro(id) {
        if (!confirm('Confirmar devolução do livro?')) {
            return;
        }
        try {
            showLoading();
            await LivrosAPI.devolver(id);
            showMessage('Livro devolvido com sucesso!', TipoMensagem.SUCCESS);
            await this.carregarLivros();
        }
        catch (error) {
            this.handleError(error, 'Erro ao devolver livro');
        }
        finally {
            hideLoading();
        }
    }
    // Utilitários
    limparFormularioLivro() {
        this.formLivro.reset();
        LivrosState.setCurrentLivroId(null);
    }
    abrirModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }
    fecharModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    handleError(error, defaultMessage) {
        if (error instanceof ApiException) {
            // Erro específico da API
            if (error.apiError.errors) {
                // Erros de validação
                const validationErrors = Object.values(error.apiError.errors).join(', ');
                showMessage(`${error.message}: ${validationErrors}`, TipoMensagem.ERROR);
            }
            else {
                showMessage(error.message, TipoMensagem.ERROR);
            }
        }
        else if (error instanceof Error) {
            showMessage(`${defaultMessage}: ${error.message}`, TipoMensagem.ERROR);
        }
        else {
            showMessage(defaultMessage, TipoMensagem.ERROR);
        }
        console.error('Erro detalhado:', error);
    }
}
// Exportar para uso global
export function initializeLivrosManager() {
    window.livrosManager = new LivrosManager();
}
//# sourceMappingURL=livros.js.map