// utils.ts - Funções utilitárias para o sistema
import { TipoMensagem } from './types.js';
// ==================== LOADING ====================
export function showLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'flex';
    }
}
export function hideLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}
// ==================== MESSAGES ====================
export function showMessage(message, type = TipoMensagem.INFO) {
    const messagesArea = document.getElementById('messages-area');
    if (!messagesArea)
        return;
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    // Adicionar ícone baseado no tipo
    const icon = getMessageIcon(type);
    messageDiv.innerHTML = `${icon} ${message}`;
    messagesArea.appendChild(messageDiv);
    // Auto remover mensagem após 5 segundos
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 5000);
    // Scroll suave para a mensagem
    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function getMessageIcon(type) {
    switch (type) {
        case TipoMensagem.SUCCESS:
            return '✅';
        case TipoMensagem.ERROR:
            return '❌';
        case TipoMensagem.WARNING:
            return '⚠️';
        case TipoMensagem.INFO:
        default:
            return 'ℹ️';
    }
}
export function clearMessages() {
    const messagesArea = document.getElementById('messages-area');
    if (messagesArea) {
        messagesArea.innerHTML = '';
    }
}
// ==================== MODAL MANAGEMENT ====================
export function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevenir scroll do body
    }
}
export function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restaurar scroll do body
    }
}
export function setupModalEvents() {
    // Fechar modal ao clicar fora dele
    window.addEventListener('click', (event) => {
        const target = event.target;
        if (target.classList.contains('modal')) {
            closeModal(target.id);
        }
    });
    // Fechar modal com ESC
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (modal.style.display === 'block') {
                    closeModal(modal.id);
                }
            });
        }
    });
}
// ==================== NAVIGATION ====================
export function switchSection(targetSection) {
    // Limpar mensagens ao trocar de seção
    clearMessages();
    // Atualizar botões de navegação
    const btnLivros = document.getElementById('btn-livros');
    const btnUsuarios = document.getElementById('btn-usuarios');
    const livrosSection = document.getElementById('livros-section');
    const usuariosSection = document.getElementById('usuarios-section');
    if (!btnLivros || !btnUsuarios || !livrosSection || !usuariosSection) {
        console.error('Elementos de navegação não encontrados');
        return;
    }
    if (targetSection === 'livros') {
        btnLivros.classList.add('active');
        btnUsuarios.classList.remove('active');
        livrosSection.classList.add('active');
        usuariosSection.classList.remove('active');
    }
    else {
        btnUsuarios.classList.add('active');
        btnLivros.classList.remove('active');
        usuariosSection.classList.add('active');
        livrosSection.classList.remove('active');
    }
}
// ==================== FORM VALIDATION ====================
export function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form)
        return false;
    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    inputs.forEach(input => {
        const element = input;
        if (!element.value.trim()) {
            element.classList.add('error');
            isValid = false;
        }
        else {
            element.classList.remove('error');
        }
    });
    return isValid;
}
// ==================== STRING UTILITIES ====================
export function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
export function capitalizeFirstLetter(text) {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}
export function formatDate(date) {
    return new Intl.DateTimeFormat('pt-BR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}
// Implementação em memória (para Claude.ai)
class InMemoryStorage {
    constructor() {
        this.storage = new Map();
    }
    save(key, data) {
        this.storage.set(key, JSON.stringify(data));
    }
    load(key) {
        const data = this.storage.get(key);
        return data ? JSON.parse(data) : null;
    }
    remove(key) {
        this.storage.delete(key);
    }
    clear() {
        this.storage.clear();
    }
}
export const storage = new InMemoryStorage();
// ==================== DEBOUNCE UTILITY ====================
export function debounce(func, delay) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
}
// ==================== PERFORMANCE UTILITIES ====================
export function measurePerformance(name, fn) {
    const start = performance.now();
    const result = fn();
    if (result instanceof Promise) {
        return result.finally(() => {
            const end = performance.now();
            console.log(`${name} executado em ${(end - start).toFixed(2)}ms`);
        });
    }
    else {
        const end = performance.now();
        console.log(`${name} executado em ${(end - start).toFixed(2)}ms`);
        return result;
    }
}
// ==================== ACCESSIBILITY UTILITIES ====================
export function announceToScreenReader(message) {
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
export function handleGlobalErrors() {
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
export function initializeUtilities() {
    setupModalEvents();
    handleGlobalErrors();
    // Adicionar classes CSS para validação de formulários
    const style = document.createElement('style');
    style.textContent = `
        .form-group input.error,
        .form-group select.error {
            border-color: #f56565 !important;
            box-shadow: 0 0 0 3px rgba(245, 101, 101, 0.1) !important;
        }
        
        .form-group input.error:focus,
        .form-group select.error:focus {
            box-shadow: 0 0 0 3px rgba(245, 101, 101, 0.2) !important;
        }
    `;
    document.head.appendChild(style);
}
//# sourceMappingURL=utils.js.map