// main.ts - Arquivo principal para inicialização da aplicação
import { initializeUtilities, switchSection, showMessage } from './utils.js';
import { initializeLivrosManager } from './livros.js';
import { initializeUsuariosManager } from './usuarios.js';
import { TipoMensagem } from './types.js';
// Classe principal da aplicação
class BibliotecaApp {
    constructor() {
        this.isInitialized = false;
        this.initialize();
    }
    async initialize() {
        try {
            console.log('🚀 Inicializando Sistema de Biblioteca...');
            // Aguardar DOM estar completamente carregado
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }
            // Inicializar utilitários gerais
            initializeUtilities();
            console.log('✅ Utilitários inicializados');
            // Inicializar gerenciadores
            initializeLivrosManager();
            initializeUsuariosManager();
            console.log('✅ Gerenciadores inicializados');
            // Configurar navegação
            this.setupNavigation();
            console.log('✅ Navegação configurada');
            // Configurar modais
            this.setupModals();
            console.log('✅ Modais configurados');
            // Carregar dados iniciais
            await this.loadInitialData();
            console.log('✅ Dados iniciais carregados');
            // Aplicação inicializada com sucesso
            this.isInitialized = true;
            console.log('🎉 Sistema de Biblioteca inicializado com sucesso!');
            // Mostrar mensagem de boas-vindas
            setTimeout(() => {
                showMessage('Sistema carregado com sucesso! Bem-vindo à Biblioteca Digital.', TipoMensagem.SUCCESS);
            }, 500);
        }
        catch (error) {
            console.error('❌ Erro ao inicializar aplicação:', error);
            showMessage('Erro ao inicializar o sistema. Recarregue a página.', TipoMensagem.ERROR);
        }
    }
    setupNavigation() {
        const btnLivros = document.getElementById('btn-livros');
        const btnUsuarios = document.getElementById('btn-usuarios');
        if (!btnLivros || !btnUsuarios) {
            throw new Error('Botões de navegação não encontrados');
        }
        btnLivros.addEventListener('click', () => {
            switchSection('livros');
            if (window.livrosManager) {
                window.livrosManager.carregarLivros();
            }
        });
        btnUsuarios.addEventListener('click', () => {
            switchSection('usuarios');
            if (window.usuariosManager) {
                window.usuariosManager.carregarUsuarios();
            }
        });
    }
    setupModals() {
        // Configurar todos os botões de fechar modais
        const closeButtons = document.querySelectorAll('.close');
        closeButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                const modal = event.target.closest('.modal');
                if (modal) {
                    modal.style.display = 'none';
                }
            });
        });
        // Fechar modal ao clicar no botão cancelar
        const cancelButtons = document.querySelectorAll('[id*="cancel"]');
        cancelButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                const modal = event.target.closest('.modal');
                if (modal) {
                    modal.style.display = 'none';
                }
            });
        });
    }
    async loadInitialData() {
        try {
            // Iniciar com a seção de livros ativa
            switchSection('livros');
            // Carregar livros inicialmente
            if (window.livrosManager) {
                await window.livrosManager.carregarLivros();
            }
        }
        catch (error) {
            console.warn('Aviso: Não foi possível carregar dados iniciais:', error);
            showMessage('Dados iniciais não puderam ser carregados. Verifique se a API está rodando.', TipoMensagem.WARNING);
        }
    }
    // Método público para verificar se a aplicação foi inicializada
    isReady() {
        return this.isInitialized;
    }
    // Método para reinicializar a aplicação
    async restart() {
        this.isInitialized = false;
        await this.initialize();
    }
}
// Função utilitária para verificar se a API está disponível
async function checkApiHealth() {
    try {
        const response = await fetch('http://localhost:8080/api/livros', {
            method: 'GET',
            signal: AbortSignal.timeout(5000) // Timeout de 5 segundos
        });
        return response.ok;
    }
    catch (error) {
        console.warn('API não está disponível:', error);
        return false;
    }
}
// Função para mostrar status da API
async function showApiStatus() {
    const isApiAvailable = await checkApiHealth();
    if (isApiAvailable) {
        showMessage('✅ Conexão com a API estabelecida', TipoMensagem.SUCCESS);
    }
    else {
        showMessage('⚠️ API não disponível. Certifique-se de que o servidor está rodando em http://localhost:8080', TipoMensagem.WARNING);
    }
}
// Função principal de entrada
async function main() {
    try {
        console.log('📚 Iniciando Sistema de Biblioteca - Compass UOL');
        console.log('👨‍💻 Desenvolvido por: Andrey Felipe de Lima');
        console.log('🎯 Desafio 3 - Frontend com TypeScript');
        // Verificar status da API
        await showApiStatus();
        // Criar instância da aplicação
        const app = new BibliotecaApp();
        // Tornar disponível globalmente para debugging
        window.bibliotecaApp = app;
        window.checkApiHealth = checkApiHealth;
        window.showApiStatus = showApiStatus;
        // Log de sucesso na inicialização
        setTimeout(() => {
            if (app.isReady()) {
                console.log('🎉 Aplicação pronta para uso!');
                console.log('💡 Dicas:');
                console.log('   - Use window.bibliotecaApp para acessar a instância principal');
                console.log('   - Use window.checkApiHealth() para verificar a API');
                console.log('   - Use window.showApiStatus() para mostrar status da API');
            }
        }, 1000);
    }
    catch (error) {
        console.error('❌ Erro fatal na inicialização:', error);
        // Mostrar erro crítico para o usuário
        document.body.innerHTML = `
            <div style="
                display: flex; 
                justify-content: center; 
                align-items: center; 
                height: 100vh; 
                background: linear-gradient(135deg, #f56565 0%, #e53e3e 100%); 
                color: white; 
                font-family: 'Segoe UI', sans-serif;
                text-align: center;
                padding: 20px;
            ">
                <div>
                    <h1>❌ Erro Crítico</h1>
                    <p>Não foi possível inicializar o sistema.</p>
                    <p>Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}</p>
                    <button onclick="location.reload()" style="
                        margin-top: 20px;
                        padding: 12px 24px;
                        border: none;
                        border-radius: 8px;
                        background: white;
                        color: #e53e3e;
                        font-weight: bold;
                        cursor: pointer;
                    ">
                        🔄 Recarregar Página
                    </button>
                </div>
            </div>
        `;
    }
}
// Executar quando o script for carregado
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', main);
}
else {
    main();
}
// Exportar para uso em módulos
export { BibliotecaApp, checkApiHealth, showApiStatus };
//# sourceMappingURL=main.js.map