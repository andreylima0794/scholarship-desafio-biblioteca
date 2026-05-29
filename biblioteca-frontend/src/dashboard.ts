// dashboard.ts - Lógica específica para o dashboard de estatísticas

import { LivrosAPI, UsuariosAPI } from './api.js';
import { showLoading, hideLoading, showMessage } from './utils.js';
import { TipoMensagem } from './types.js';

export class DashboardManager {
    constructor() {
        // Não há event listeners específicos aqui, a atualização será acionada pelo main.ts
    }

    async carregarEstatisticas(): Promise<void> {
        try {
            showLoading();
            const [livrosStats, usuariosStats] = await Promise.all([
                LivrosAPI.obterEstatisticas(),
                UsuariosAPI.obterEstatisticas()
            ]);

            document.getElementById('stat-total-livros')!.textContent = livrosStats.totalLivros.toString();
            document.getElementById('stat-livros-disponiveis')!.textContent = livrosStats.livrosDisponiveis.toString();
            document.getElementById('stat-livros-emprestados')!.textContent = livrosStats.livrosEmprestados.toString();
            document.getElementById('stat-total-usuarios')!.textContent = usuariosStats.totalUsuarios.toString();
            document.getElementById('stat-usuarios-com-livros')!.textContent = usuariosStats.usuariosComLivrosEmprestados.toString();
            document.getElementById('stat-usuarios-sem-livros')!.textContent = usuariosStats.usuariosSemLivrosEmprestados.toString();

        } catch (error) {
            console.error('Erro ao carregar estatísticas do dashboard:', error);
            showMessage('Erro ao carregar estatísticas do dashboard.', TipoMensagem.ERROR);
        } finally {
            hideLoading();
        }
    }
}

// Instância global para uso nos event handlers inline (se necessário, embora dashboard seja acionado pelo manager principal)
declare global {
    interface Window {
        dashboardManager: DashboardManager;
    }
}

// Exportar para uso global
export function initializeDashboardManager(): void {
    window.dashboardManager = new DashboardManager();
}