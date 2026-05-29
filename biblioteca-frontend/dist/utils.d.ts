import { TipoMensagem } from './types.js';
export declare function showLoading(): void;
export declare function hideLoading(): void;
export declare function showMessage(message: string, type?: TipoMensagem): void;
export declare function clearMessages(): void;
export declare function openModal(modalId: string): void;
export declare function closeModal(modalId: string): void;
export declare function setupModalEvents(): void;
export declare function switchSection(targetSection: 'livros' | 'usuarios'): void;
export declare function validateForm(formId: string): boolean;
export declare function escapeHtml(text: string): string;
export declare function capitalizeFirstLetter(text: string): string;
export declare function formatDate(date: Date): string;
export interface StorageService {
    save(key: string, data: any): void;
    load<T>(key: string): T | null;
    remove(key: string): void;
    clear(): void;
}
export declare const storage: StorageService;
export declare function debounce<T extends (...args: any[]) => any>(func: T, delay: number): (...args: Parameters<T>) => void;
export declare function measurePerformance<T>(name: string, fn: () => T | Promise<T>): T | Promise<T>;
export declare function announceToScreenReader(message: string): void;
export declare function handleGlobalErrors(): void;
export declare function initializeUtilities(): void;
//# sourceMappingURL=utils.d.ts.map