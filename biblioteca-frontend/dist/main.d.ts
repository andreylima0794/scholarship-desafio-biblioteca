declare class BibliotecaApp {
    private isInitialized;
    constructor();
    private initialize;
    private setupNavigation;
    private setupModals;
    private loadInitialData;
    isReady(): boolean;
    restart(): Promise<void>;
}
declare function checkApiHealth(): Promise<boolean>;
declare function showApiStatus(): Promise<void>;
declare global {
    interface Window {
        bibliotecaApp: BibliotecaApp;
        checkApiHealth: () => Promise<boolean>;
        showApiStatus: () => Promise<void>;
    }
}
export { BibliotecaApp, checkApiHealth, showApiStatus };
//# sourceMappingURL=main.d.ts.map