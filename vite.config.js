import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
server: {
     proxy: {
        '/login': 'http://192.168.1.141:8001',
        '/api': 'http://192.168.1.141:8001',
    },
     cors: {
            origin: 'http://192.168.1.141:8001',  // Permite solicitudes desde Laravel
            methods: ['GET', 'HEAD'],
            credentials: true,
        },
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    hmr: {
        host: '192.168.1.141',   // 👈 Reemplaza con la IP real de tu Debian
        protocol: 'ws',
    },
},

plugins: [
        laravel({
            input: [
                'resources/sass/app.scss',
                'resources/js/app.jsx',
            ],
            refresh: true,
        }),
        react(),
    ],
});
