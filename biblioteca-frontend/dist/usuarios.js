// usuarios.ts - Lógica específica para gerenciamento de usuários
import { TipoMensagem } from './types.js';
import { UsuariosAPI, ApiException, Validators } from './api.js';
import { showMessage, showLoading, hideLoading } from './utils.js';
// Estado global para usuários
export class UsuariosState {
    static getCurrentUsuarioId() {
        return this.currentUsuarioId;
    }
    static setCurrentUsuarioId(id) {
        this.currentUsuarioId = id;
    }
}
UsuariosState.currentUsuarioId = null;
// Classe principal para gerenciar usuários
export class UsuariosManager {
    constructor() {
        this.tbody = document.getElementById('usuarios-tbody');
        this.formUsuario = document.getElementById('form-usuario');
        this.inicializarEventListeners();
    }
    inicializarEventListeners() {
        // Botões principais
        document.getElementById('btn-novo-usuario')?.addEventListener('click', () => this.abrirModalNovoUsuario());
        document.getElementById('btn-todos-usuarios')?.addEventListener('click', () => this.carregarUsuarios());
        document.getElementById('btn-usuarios-com-livros')?.addEventListener('click', () => this.carregarUsuarios('com-livros'));
        document.getElementById('btn-usuarios-sem-livros')?.addEventListener('click', () => this.carregarUsuarios('sem-livros'));
        // Busca
        document.getElementById('btn-buscar-usuario')?.addEventListener('click', () => this.buscarUsuarios());
        document.getElementById('buscar-usuario')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter')
                this.buscarUsuarios();
        });
        // Formulário
        this.formUsuario?.addEventListener('submit', (e) => this.salvarUsuario(e));
    }
    // Carregar e renderizar usuários
    async carregarUsuarios(filtro = 'todos') {
        try {
            showLoading();
            let usuarios;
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
        }
        catch (error) {
            this.handleError(error, 'Erro ao carregar usuários');
        }
        finally {
            hideLoading();
        }
    }
    renderizarUsuarios(usuarios) {
        this.tbody.innerHTML = '';
        if (usuarios.length === 0) {
            this.tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 30px; color: #718096;">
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
    }
    criarLinhaUsuario(usuario) {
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
    criarBotoesAcao(usuario) {
        return `
            <button class="action-btn btn-info" onclick="usuariosManager.verLivrosEmprestados(${usuario.id}, '${this.escapeHtml(usuario.nome)}')" title="Ver livros emprestados">
                📚 Livros
            </button>
            <button class="action-btn btn-warning" onclick="usuariosManager.editarUsuario(${usuario.id})" title="Editar usuário">
                ✏️ Editar
            </button>
            <button class="action-btn btn-danger" onclick="usuariosManager.excluirUsuario(${usuario.id})" title="Excluir usuário">
                🗑️ Excluir
            </button>
        `;
    }
    // Buscar usuários
    async buscarUsuarios() {
        const input = document.getElementById('buscar-usuario');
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
        }
        catch (error) {
            this.handleError(error, 'Erro na busca de usuários');
        }
        finally {
            hideLoading();
        }
    }
    // Modal e formulário para novo/editar usuário
    abrirModalNovoUsuario() {
        this.limparFormularioUsuario();
        UsuariosState.setCurrentUsuarioId(null);
        document.getElementById('modal-usuario-title').textContent = 'Novo Usuário';
        this.abrirModal('modal-usuario');
    }
    async editarUsuario(id) {
        try {
            showLoading();
            const usuario = await UsuariosAPI.buscarPorId(id);
            UsuariosState.setCurrentUsuarioId(id);
            document.getElementById('modal-usuario-title').textContent = 'Editar Usuário';
            document.getElementById('usuario-nome').value = usuario.nome;
            document.getElementById('usuario-id').value = usuario.usuarioId.toString();
            this.abrirModal('modal-usuario');
        }
        catch (error) {
            this.handleError(error, 'Erro ao carregar dados do usuário');
        }
        finally {
            hideLoading();
        }
    }
    async salvarUsuario(event) {
        event.preventDefault();
        const nome = document.getElementById('usuario-nome').value.trim();
        const usuarioId = parseInt(document.getElementById('usuario-id').value);
        const usuarioRequest = { nome, usuarioId };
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
            }
            else {
                await UsuariosAPI.cadastrar(usuarioRequest);
                showMessage('Usuário cadastrado com sucesso!', TipoMensagem.SUCCESS);
            }
            this.fecharModal('modal-usuario');
            await this.carregarUsuarios();
            this.limparFormularioUsuario();
        }
        catch (error) {
            this.handleError(error, 'Erro ao salvar usuário');
        }
        finally {
            hideLoading();
        }
    }
    // Excluir usuário
    async excluirUsuario(id) {
        if (!confirm('Tem certeza que deseja excluir este usuário?')) {
            return;
        }
        try {
            showLoading();
            await UsuariosAPI.excluir(id);
            showMessage('Usuário excluído com sucesso!', TipoMensagem.SUCCESS);
            await this.carregarUsuarios();
        }
        catch (error) {
            this.handleError(error, 'Erro ao excluir usuário');
        }
        finally {
            hideLoading();
        }
    }
    // Ver livros emprestados por usuário
    async verLivrosEmprestados(usuarioId, nomeUsuario) {
        try {
            showLoading();
            const livros = await UsuariosAPI.listarLivrosEmprestados(usuarioId);
            document.getElementById('modal-livros-usuario-title').textContent = `Livros de ${nomeUsuario}`;
            const tbody = document.getElementById('livros-usuario-tbody');
            tbody.innerHTML = '';
            if (livros.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 30px; color: #718096;">
                            Este usuário não possui livros emprestados
                        </td>
                    </tr>
                `;
            }
            else {
                livros.forEach(livro => {
                    const row = this.criarLinhaLivroEmprestado(livro);
                    tbody.appendChild(row);
                });
            }
            this.abrirModal('modal-livros-usuario');
        }
        catch (error) {
            this.handleError(error, 'Erro ao carregar livros emprestados');
        }
        finally {
            hideLoading();
        }
    }
    criarLinhaLivroEmprestado(livro) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${livro.id}</td>
            <td><strong>${this.escapeHtml(livro.titulo)}</strong></td>
            <td>${this.escapeHtml(livro.autor)}</td>
            <td>${livro.anoPublicacao}</td>
        `;
        return row;
    }
    // Estatísticas de usuários
    async obterEstatisticas() {
        try {
            showLoading();
            const stats = await UsuariosAPI.obterEstatisticas();
            showMessage(`Total: ${stats.totalUsuarios} usuários | ` +
                `Com livros: ${stats.usuariosComLivrosEmprestados} | ` +
                `Sem livros: ${stats.usuariosSemLivrosEmprestados}`, TipoMensagem.INFO);
        }
        catch (error) {
            this.handleError(error, 'Erro ao obter estatísticas');
        }
        finally {
            hideLoading();
        }
    }
    // Utilitários
    limparFormularioUsuario() {
        this.formUsuario.reset();
        UsuariosState.setCurrentUsuarioId(null);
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
export function initializeUsuariosManager() {
    window.usuariosManager = new UsuariosManager();
}
//# sourceMappingURL=usuarios.js.map