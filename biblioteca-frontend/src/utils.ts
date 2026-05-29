// utils.ts - Funções utilitárias para o sistema

import { TipoMensagem } from './types.js';

// ==================== LOADING ====================

export function showLoading(): void {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'flex';
    }
}

export function hideLoading(): void {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

// ==================== MESSAGES ====================

export function showMessage(message: string, type: TipoMensagem = TipoMensagem.INFO): void {
    const messagesArea = document.getElementById('messages-area');
    if (!messagesArea) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;

    // Adicionar ícone baseado no tipo (agora Lucide Icons)
    const iconHtml = getMessageIcon(type);
    messageDiv.innerHTML = `${iconHtml} ${message}`;

    messagesArea.appendChild(messageDiv);

    // Auto remover mensagem após 5 segundos
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 5000);

    // Scroll suave para a mensagem
    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Rerenderiza ícones Lucide para garantir que o ícone na mensagem apareça
    if (typeof (window as any).lucide !== 'undefined') {
        (window as any).lucide.createIcons();
    }
}

function getMessageIcon(type: TipoMensagem): string {
    switch (type) {
        case TipoMensagem.SUCCESS:
            return '<i data-lucide="check-circle"></i>';
        case TipoMensagem.ERROR:
            return '<i data-lucide="x-circle"></i>';
        case TipoMensagem.WARNING:
            return '<i data-lucide="alert-triangle"></i>';
        case TipoMensagem.INFO:
        default:
            return '<i data-lucide="info"></i>';
    }
}

export function clearMessages(): void {
    const messagesArea = document.getElementById('messages-area');
    if (messagesArea) {
        messagesArea.innerHTML = '';
    }
}

// ==================== MODAL MANAGEMENT ====================

export function openModal(modalId: string): void {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

export function closeModal(modalId: string): void {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

export function setupModalEvents(): void {
    // Fechar modal ao clicar fora dele
    window.addEventListener('click', (event: Event) => {
        const target = event.target as HTMLElement;
        if (target.classList.contains('modal') && target.id.startsWith('modal-')) {
            closeModal(target.id);
        }
    });

    // Fechar modal com ESC
    document.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if ((modal as HTMLElement).style.display === 'block') {
                    closeModal(modal.id);
                }
            });
        }
    });
}

// ==================== NAVIGATION ====================

export function switchSection(targetSection: 'livros' | 'usuarios' | 'dashboard'): void {
    // Limpar mensagens ao trocar de seção
    clearMessages();

    // Remover 'active' de todas as seções e botões de navegação
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Adicionar 'active' à seção e botão de navegação alvo
    const targetSectionEl = document.getElementById(`${targetSection}-section`);
    const targetBtnEl = document.getElementById(`btn-${targetSection}`);

    if (targetSectionEl && targetBtnEl) {
        targetSectionEl.classList.add('active');
        targetBtnEl.classList.add('active');
    } else {
        console.error(`Elementos para a seção ${targetSection} não encontrados.`);
    }

    // Rerenderiza os ícones Lucide para a nova seção
    if (typeof (window as any).lucide !== 'undefined') {
        (window as any).lucide.createIcons();
    }
}

// ==================== FORM VALIDATION ====================

export function validateForm(formId: string): boolean {
    const form = document.getElementById(formId) as HTMLFormElement;
    if (!form) return false;

    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;

    inputs.forEach(input => {
        const element = input as HTMLInputElement | HTMLSelectElement;

        if (!element.value.trim()) {
            element.classList.add('error');
            isValid = false;
        } else {
            element.classList.remove('error');
        }
    });

    return isValid;
}

// ==================== STRING UTILITIES ====================

export function escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

export function capitalizeFirstLetter(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('pt-BR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

// ==================== LOCAL STORAGE UTILITIES ====================
// Implementação em memória (para Claude.ai)

export interface StorageService {
    save(key: string, data: any): void;
    load<T>(key: string): T | null;
    remove(key: string): void;
    clear(): void;
}

class InMemoryStorage implements StorageService {
    private storage = new Map<string, string>();

    save(key: string, data: any): void {
        this.storage.set(key, JSON.stringify(data));
    }

    load<T>(key: string): T | null {
        const data = this.storage.get(key);
        return data ? JSON.parse(data) : null;
    }

    remove(key: string): void {
        this.storage.delete(key);
    }

    clear(): void {
        this.storage.clear();
    }
}

export const storage: StorageService = new InMemoryStorage();

// ==================== DEBOUNCE UTILITY ====================

export function debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout>;

    return (...args: Parameters<T>) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
}

// ==================== PERFORMANCE UTILITIES ====================

export function measurePerformance<T>(
    name: string,
    fn: () => T | Promise<T>
): T | Promise<T> {
    const start = performance.now();
    const result = fn();

    if (result instanceof Promise) {
        return result.finally(() => {
            const end = performance.now();
            console.log(`${name} executado em ${(end - start).toFixed(2)}ms`);
        });
    } else {
        const end = performance.now();
        console.log(`${name} executado em ${(end - start).toFixed(2)}ms`);
        return result;
    }
}

// ==================== ACCESSIBILITY UTILITIES ====================

export function announceToScreenReader(message: string): void {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    announcement.style.width = '1px';
    announcement.style.height = '1px';
    announcement.style.overflow = 'hidden';

    document.body.appendChild(announcement);
    announcement.textContent = message;

    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// ==================== ERROR HANDLING ====================

export function handleGlobalErrors(): void {
    window.addEventListener('error', (event) => {
        console.error('Erro global capturado:', event.error);
        showMessage('Ocorreu um erro inesperado. Verifique o console para mais detalhes.', TipoMensagem.ERROR);
    });

    window.addEventListener('unhandledrejection', (event) => {
        console.error('Promise rejeitada não tratada:', event.reason);
        showMessage('Erro de comunicação. Verifique sua conexão.', TipoMensagem.ERROR);
    });
}

// ==================== INITIALIZATION ====================

export function initializeUtilities(): void {
    setupModalEvents();
    handleGlobalErrors();

    // Adicionar classes CSS para validação de formulários
    const style = document.createElement('style');
    style.textContent = `
        .form-group input.error,
        .form-group select.error {
            border-color: var(--btn-danger-bg) !important;
            box-shadow: 0 0 0 3px rgba(245, 101, 101, 0.1) !important;
        }

        .form-group input.error:focus,
        .form-group select.error:focus {
            box-shadow: 0 0 0 3px rgba(245, 101, 101, 0.2) !important;
        }
    `;
    document.head.appendChild(style);
}