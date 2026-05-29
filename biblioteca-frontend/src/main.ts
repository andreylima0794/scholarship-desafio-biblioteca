// main.ts - Arquivo principal para inicialização da aplicação

import { initializeUtilities, switchSection, showMessage, closeModal } from './utils.js';
import { initializeLivrosManager } from './livros.js';
import { initializeUsuariosManager } from './usuarios.js';
import { initializeDashboardManager } from './dashboard.js';
import { TipoMensagem } from './types.js';
import { loadTheme, toggleTheme } from './theme.js';

// Declarar lucide globalmente para TypeScript (vem do script CDN)
declare const lucide: any;

// CORREÇÃO: Adicionar flag para prevenir dupla inicialização
declare global {
    interface Window {
        bibliotecaAppInitialized?: boolean;
        bibliotecaApp?: BibliotecaApp;
        checkApiHealth: () => Promise<boolean>;
        showApiStatus: () => Promise<void>;
        lucide: any;
    }
}

// Classe principal da aplicação
class BibliotecaApp {
    private isInitialized = false;

    constructor() {
        this.initialize();
    }

    private async initialize(): Promise<void> {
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
            loadTheme();
            console.log('✅ Utilitários e Tema inicializados');

            // Inicializar gerenciadores
            initializeLivrosManager();
            initializeUsuariosManager();
            initializeDashboardManager();
            console.log('✅ Gerenciadores inicializados');

            // Configurar navegação
            this.setupNavigation();
            console.log('✅ Navegação configurada');

            // Configurar modais
            this.setupModals();
            console.log('✅ Modais configurados');

            // Renderizar ícones Lucide
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
                console.log('✅ Ícones Lucide renderizados');
            } else {
                console.warn('Lucide Icons script não carregado ou acessível.');
            }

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

        } catch (error) {
            console.error('❌ Erro ao inicializar aplicação:', error);
            showMessage('Erro ao inicializar o sistema. Recarregue a página.', TipoMensagem.ERROR);
        }
    }

    private setupNavigation(): void {
        const btnDashboard = document.getElementById('btn-dashboard');
        const btnLivros = document.getElementById('btn-livros');
        const btnUsuarios = document.getElementById('btn-usuarios');
        const themeToggle = document.getElementById('theme-toggle');

        if (!btnLivros || !btnUsuarios || !btnDashboard) {
            throw new Error('Botões de navegação não encontrados');
        }

        btnDashboard.addEventListener('click', () => {
            switchSection('dashboard');
            if (window.dashboardManager) {
                window.dashboardManager.carregarEstatisticas();
            }
            if (typeof lucide !== 'undefined') lucide.createIcons();
        });

        btnLivros.addEventListener('click', () => {
            switchSection('livros');
            if (window.livrosManager) {
                window.livrosManager.carregarLivros();
            }
            if (typeof lucide !== 'undefined') lucide.createIcons();
        });

        btnUsuarios.addEventListener('click', () => {
            switchSection('usuarios');
            if (window.usuariosManager) {
                window.usuariosManager.carregarUsuarios();
            }
            if (typeof lucide !== 'undefined') lucide.createIcons();
        });

        if (themeToggle) {
            themeToggle.addEventListener('click', toggleTheme);
        }
    }

    private setupModals(): void {
        // Configurar todos os botões de fechar modais
        const closeButtons = document.querySelectorAll('.close');
        closeButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                const modal = (event.target as Element).closest('.modal');
                if (modal) {
                    closeModal(modal.id);
                }
            });
        });

        // Fechar modal ao clicar no botão cancelar
        const cancelButtons = document.querySelectorAll('[id*="cancel"]');
        cancelButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                const modal = (event.target as Element).closest('.modal');
                if (modal) {
                    closeModal(modal.id);
                }
            });
        });
    }

    private async loadInitialData(): Promise<void> {
        try {
            // Iniciar com a seção de livros ativa
            switchSection('livros');

            // Carregar livros inicialmente
            if (window.livrosManager) {
                await window.livrosManager.carregarLivros();
            }
        } catch (error) {
            console.warn('Aviso: Não foi possível carregar dados iniciais:', error);
            showMessage('Dados iniciais não puderam ser carregados. Verifique se a API está rodando.', TipoMensagem.WARNING);
        }
    }

    // Método público para verificar se a aplicação foi inicializada
    public isReady(): boolean {
        return this.isInitialized;
    }

    // Método para reinicializar a aplicação
    public async restart(): Promise<void> {
        this.isInitialized = false;
        await this.initialize();
    }
}

// Função utilitária para verificar se a API está disponível
async function checkApiHealth(): Promise<boolean> {
    try {
        const response = await fetch('http://localhost:8081/api/livros', {
            method: 'GET'
        });
        return response.ok;
    } catch (error) {
        console.warn('API não está disponível:', error);
        return false;
    }
}

// Função para mostrar status da API
async function showApiStatus(): Promise<void> {
    const isApiAvailable = await checkApiHealth();

    if (isApiAvailable) {
        showMessage('✅ Conexão com a API estabelecida', TipoMensagem.SUCCESS);
    } else {
        showMessage('⚠️ API não disponível. Certifique-se de que o servidor está rodando em http://localhost:8081', TipoMensagem.WARNING);
    }
}

// Função principal de entrada
async function main(): Promise<void> {
    // CORREÇÃO: Prevenir dupla inicialização
    if (window.bibliotecaAppInitialized) {
        console.log('⚠️ Aplicação já foi inicializada, pulando...');
        return;
    }
    window.bibliotecaAppInitialized = true;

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

    } catch (error) {
        console.error('❌ Erro fatal na inicialização:', error);

        // CORREÇÃO: Reset flag em caso de erro para permitir retry
        window.bibliotecaAppInitialized = false;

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
} else {
    main();
}

// Exportar para uso em módulos
export { BibliotecaApp, checkApiHealth, showApiStatus };