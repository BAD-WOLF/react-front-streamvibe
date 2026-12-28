import {downloadPageOf, downloadPagesOnHover} from '@app/downloadPageOf.ts';
import {i18nReady} from '@i18n/i18n.ts';
import {loadRuntimeConfig, sentryDsn} from '@shared/config/runtimeConfig.ts';
import {holdErrorReports, startErrorReports} from '@shared/errors/errorReports.ts';
import {createRoot} from 'react-dom/client';
import App from './app/App.tsx';

/**
 * Antes da primeira tela, e ao mesmo tempo:
 * - a configuração do front (o endereço da API e a CSP, que o owner troca no
 *   painel); sem resposta da API, vale a do build (runtimeConfig.ts);
 * - os textos do idioma do endereço; sem eles, a tela mostra as chaves, em
 *   inglês: melhor que não abrir;
 * - o arquivo da página do endereço.
 *
 * NOTA (dez/2026): numa função, e não com um await solto no arquivo: no build,
 * os arquivos das páginas importam deste, que ficaria esperando por eles.
 */
async function start(): Promise<void> {
    const container: HTMLElement | null = document.getElementById('root');
    if (container === null) throw new Error('The #root element is missing from index.html');

    await Promise.allSettled([loadRuntimeConfig(), i18nReady, downloadPageOf(window.location.pathname)]);
    createRoot(container).render(<App/>);
    downloadPagesOnHover();
    void startErrorReports(sentryDsn());
}

holdErrorReports();
void start();
