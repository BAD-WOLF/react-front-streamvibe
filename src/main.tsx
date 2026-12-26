import {loadRuntimeConfig} from '@shared/config/runtimeConfig.ts';
import {createRoot, type Root} from 'react-dom/client';
import App from './app/App.tsx';

const container: HTMLElement | null = document.getElementById('root');
if (container === null) throw new Error('The #root element is missing from index.html');

// NOTA (dez/2026): a configuração do front (o endereço da API e a CSP, que o
// owner troca no painel) entra antes da primeira tela; sem resposta da API,
// vale a do build (runtimeConfig.ts).
await loadRuntimeConfig();

const root: Root = createRoot(container);
root.render(
    <App/>
);
