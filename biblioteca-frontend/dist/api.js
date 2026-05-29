// api.ts - Funções para comunicação com a API RESTful
// Configuração da API
const API_BASE_URL = 'http://localhost:8081/api';
// Classe para gerenciar erros da API
export class ApiException extends Error {
    constructor(apiError) {
        super(apiError.message);
        this.name = 'ApiException';
        this.status = apiError.status;
        this.apiError = apiError;
    }
}
// Função utilitária para fazer requisições HTTP
async function makeRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    };
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        if (!response.ok) {
            throw new ApiException(data);
        }
        return data;
    }
    catch (error) {
        if (error instanceof ApiException) {
            throw error;
        }
        // Erro de rede ou parsing
        throw new Error(`Erro de conexão: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
}
// ==================== LIVROS API ====================
export class LivrosAPI {
    // GET /api/livros - Listar todos os livros
    static async listarTodos() {
        return makeRequest('/livros');
    }
    // GET /api/livros/{id} - Buscar livro por ID
    static async buscarPorId(id) {
        return makeRequest(`/livros/${id}`);
    }
    // POST /api/livros - Cadastrar novo livro
    static async cadastrar(livro) {
        return makeRequest('/livros', {
            method: 'POST',
            body: JSON.stringify(livro)
        });
    }
    // PUT /api/livros/{id} - Atualizar livro existente
    static async atualizar(id, livro) {
        return makeRequest(`/livros/${id}`, {
            method: 'PUT',
            body: JSON.stringify(livro)
        });
    }
    // DELETE /api/livros/{id} - Excluir livro por ID
    static async excluir(id) {
        return makeRequest(`/livros/${id}`, {
            method: 'DELETE'
        });
    }
    // POST /api/livros/{livroId}/emprestar/{usuarioId} - Realizar empréstimo
    static async emprestar(livroId, usuarioId) {
        return makeRequest(`/livros/${livroId}/emprestar/${usuarioId}`, {
            method: 'POST'
        });
    }
    // POST /api/livros/{livroId}/devolver - Realizar devolução
    static async devolver(livroId) {
        return makeRequest(`/livros/${livroId}/devolver`, {
            method: 'POST'
        });
    }
    // GET /api/livros/buscar?titulo=... - Buscar livros por título
    static async buscarPorTitulo(titulo) {
        const encodedTitulo = encodeURIComponent(titulo);
        return makeRequest(`/livros/buscar?titulo=${encodedTitulo}`);
    }
    // GET /api/livros/disponiveis - Listar apenas livros disponíveis
    static async listarDisponiveis() {
        return makeRequest('/livros/disponiveis');
    }
    // GET /api/livros/emprestados - Listar apenas livros emprestados
    static async listarEmprestados() {
        return makeRequest('/livros/emprestados');
    }
    // GET /api/livros/estatisticas - Obter estatísticas dos livros
    static async obterEstatisticas() {
        return makeRequest('/livros/estatisticas');
    }
}
// ==================== USUÁRIOS API ====================
export class UsuariosAPI {
    // GET /api/usuarios - Listar todos os usuários
    static async listarTodos() {
        return makeRequest('/usuarios');
    }
    // GET /api/usuarios/{id} - Buscar usuário por ID
    static async buscarPorId(id) {
        return makeRequest(`/usuarios/${id}`);
    }
    // POST /api/usuarios - Cadastrar novo usuário
    static async cadastrar(usuario) {
        return makeRequest('/usuarios', {
            method: 'POST',
            body: JSON.stringify(usuario)
        });
    }
    // PUT /api/usuarios/{id} - Atualizar usuário existente
    static async atualizar(id, usuario) {
        return makeRequest(`/usuarios/${id}`, {
            method: 'PUT',
            body: JSON.stringify(usuario)
        });
    }
    // DELETE /api/usuarios/{id} - Excluir usuário por ID
    static async excluir(id) {
        return makeRequest(`/usuarios/${id}`, {
            method: 'DELETE'
        });
    }
    // GET /api/usuarios/{usuarioId}/livros-emprestados - Listar livros emprestados por usuário
    static async listarLivrosEmprestados(usuarioId) {
        return makeRequest(`/usuarios/${usuarioId}/livros-emprestados`);
    }
    // GET /api/usuarios/buscar-por-usuario-id/{usuarioId} - Buscar por usuarioId
    static async buscarPorUsuarioId(usuarioId) {
        return makeRequest(`/usuarios/buscar-por-usuario-id/${usuarioId}`);
    }
    // GET /api/usuarios/buscar?nome=... - Buscar usuários por nome
    static async buscarPorNome(nome) {
        const encodedNome = encodeURIComponent(nome);
        return makeRequest(`/usuarios/buscar?nome=${encodedNome}`);
    }
    // GET /api/usuarios/com-livros - Listar usuários que possuem livros emprestados
    static async listarComLivros() {
        return makeRequest('/usuarios/com-livros');
    }
    // GET /api/usuarios/sem-livros - Listar usuários que não possuem livros emprestados
    static async listarSemLivros() {
        return makeRequest('/usuarios/sem-livros');
    }
    // GET /api/usuarios/estatisticas - Obter estatísticas dos usuários
    static async obterEstatisticas() {
        return makeRequest('/usuarios/estatisticas');
    }
}
// ==================== VALIDAÇÕES ====================
// Funções para validar dados antes de enviar para a API
export class Validators {
    static validarLivro(livro) {
        const erros = [];
        if (!livro.titulo || livro.titulo.trim().length === 0) {
            erros.push('Título é obrigatório');
        }
        else if (livro.titulo.length > 200) {
            erros.push('Título deve ter no máximo 200 caracteres');
        }
        if (!livro.autor || livro.autor.trim().length === 0) {
            erros.push('Autor é obrigatório');
        }
        else if (livro.autor.length > 150) {
            erros.push('Autor deve ter no máximo 150 caracteres');
        }
        if (!livro.anoPublicacao || livro.anoPublicacao < 1 || livro.anoPublicacao > 2030) {
            erros.push('Ano de publicação deve estar entre 1 e 2030');
        }
        return erros;
    }
    static validarUsuario(usuario) {
        const erros = [];
        if (!usuario.nome || usuario.nome.trim().length === 0) {
            erros.push('Nome é obrigatório');
        }
        else if (usuario.nome.length > 100) {
            erros.push('Nome deve ter no máximo 100 caracteres');
        }
        if (!usuario.usuarioId || usuario.usuarioId < 1) {
            erros.push('ID do usuário deve ser um número positivo');
        }
        return erros;
    }
}
//# sourceMappingURL=api.js.map