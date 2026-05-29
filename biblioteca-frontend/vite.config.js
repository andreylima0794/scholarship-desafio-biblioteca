import { defineConfig } from 'vite'

export default defineConfig({
    server: {
        host: true,           // Sempre habilitar --host (necessário para Docker)
        port: 3000,           // Sempre usar porta 3000
        strictPort: true,     // Falhar se a porta 3000 estiver ocupada
        open: true,           // Abrir navegador automaticamente

        // Configuração de CORS e proxy para a API
        proxy: {
            '/api': {
                target: 'http://localhost:8081',
                changeOrigin: true,
                secure: false,
                ws: true,
                configure: (proxy, _options) => {
                    proxy.on('error', (err, _req, _res) => {
                        console.log('proxy error', err);
                    });
                    proxy.on('proxyReq', (proxyReq, req, _res) => {
                        console.log('Sending Request to API:', req.method, req.url);
                    });
                }
            }
        }
    },

    build: {
        outDir: 'dist',
        sourcemap: true,

        // Otimização de chunks
        rollupOptions: {
            output: {
                manualChunks: {
                    'api': ['./src/api.ts'],
                    'utils': ['./src/utils.ts'],
                    'managers': ['./src/livros.ts', './src/usuarios.ts']
                },

                // Configuração de nomes de arquivos
                entryFileNames: 'assets/[name].[hash].js',
                chunkFileNames: 'assets/[name].[hash].js',
                assetFileNames: 'assets/[name].[hash].[ext]'
            }
        },

        // Otimizações de build
        minify: 'esbuild',
        target: 'es2020',
        cssCodeSplit: true,

        // Limpar diretório de saída antes de buildar
        emptyOutDir: true,

        // Avisos de tamanho
        chunkSizeWarningLimit: 1000
    },

    resolve: {
        alias: {
            '@': '/src'
        }
    },

    // Otimizações gerais
    optimizeDeps: {
        include: [
            // Se tiver dependências externas no futuro, liste aqui
        ],
        exclude: [
            // Dependências a excluir da otimização
        ]
    },

    // Configuração para desenvolvimento
    define: {
        // Define variáveis globais se necessário
        __DEV__: JSON.stringify(true)
    },

    // Plugin de compressão
    // plugins: [
    //     {
    //         ...compression(),
    //         apply: 'build'
    //     }
    // ]
})