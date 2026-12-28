import {type ComponentType, createElement, lazy, type LazyExoticComponent, type ReactElement, useState} from 'react';

export type Page<P extends object = object> = (props: P) => ReactElement;

type Download = () => Promise<unknown>;

const RELOADED_KEY: string = 'streamvibe.reloaded';
/** Recarregar de novo antes disto não adiantaria: o arquivo não está mesmo lá. */
const RELOAD_INTERVAL_MS: number = 60_000;

const downloads: Map<unknown, Download> = new Map<unknown, Download>();

/**
 * Uma página num arquivo só dela, que o navegador baixa quando alguém a abre.
 * Já baixada (downloadPage), ela aparece direto, sem a tela de carregamento.
 *
 * NOTA (dez/2026): todas iam num arquivo só: quem abria o login baixava também
 * a administração, o painel do sistema e as configurações.
 */
function page<P extends object = object>(download: () => Promise<ComponentType<P>>): Page<P> {
    let downloaded: ComponentType<P> | null = null;
    const load: () => Promise<{ default: ComponentType<P> }> = async (): Promise<{ default: ComponentType<P> }> => {
        downloaded = await download();
        return {default: downloaded};
    };
    const OnDemand: LazyExoticComponent<ComponentType<P>> = lazy(async (): Promise<{ default: ComponentType<P> }> => {
        try {
            return await load();
        } catch (failure: unknown) {
            // recarregando, a página fica como está até a nova chegar; senão, a tela de erro
            if (reloadOnce()) await new Promise<never>((): void => undefined);
            throw failure;
        }
    });

    function Page(props: P): ReactElement {
        // a mesma até sair da tela: trocar de componente apagaria o que a pessoa digitou
        const [Component]: readonly [ComponentType<P>, unknown] = useState<ComponentType<P>>((): ComponentType<P> => downloaded ?? OnDemand);

        return createElement(Component, props);
    }
    downloads.set(Page, load);

    return Page;
}

/**
 * Um deploy novo troca os arquivos das páginas: a aba aberta antes dele pede
 * um que não existe mais. Recarregar traz os novos; false = acabou de fazer isso.
 */
function reloadOnce(): boolean {
    try {
        if (Date.now() - Number(sessionStorage.getItem(RELOADED_KEY)) < RELOAD_INTERVAL_MS) return false;
        sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
    } catch {
        return false; // storage indisponível: sem como saber se já recarregou
    }
    window.location.reload();

    return true;
}

/** Baixa o arquivo de uma página sem abri-la; o que não é uma daqui, ignora. */
export async function downloadPage(candidate: unknown): Promise<void> {
    try {
        await downloads.get(candidate)?.();
    } catch {
        // quem abrir a página tenta de novo
    }
}

export const ContentLayout: Page<{ withCharacters?: boolean }> = page<{ withCharacters?: boolean }>(async (): Promise<ComponentType<{ withCharacters?: boolean }>> => (await import('@layout/ContentLayout.tsx')).ContentLayout);

export const Auth: Page = page(async (): Promise<ComponentType> => (await import('@auth/login-register/pages/Auth.tsx')).default);
export const Repassword: Page = page(async (): Promise<ComponentType> => (await import('@auth/repassword/pages/Repassword.tsx')).default);
export const VerifyEmail: Page = page(async (): Promise<ComponentType> => (await import('@auth/verify-email/pages/VerifyEmail.tsx')).default);
export const Account: Page = page(async (): Promise<ComponentType> => (await import('@auth/account/pages/Account.tsx')).default);

export const Home: Page = page(async (): Promise<ComponentType> => (await import('@content/home/pages/Home.tsx')).Home);
export const MovieList: Page = page(async (): Promise<ComponentType> => (await import('@content/movies/pages/MovieList.tsx')).MovieList);
export const MovieSearch: Page = page(async (): Promise<ComponentType> => (await import('@content/movies/pages/MovieSearch.tsx')).MovieSearch);
export const MovieDetails: Page = page(async (): Promise<ComponentType> => (await import('@content/movies/pages/MovieDetails.tsx')).MovieDetails);
export const PersonDetails: Page = page(async (): Promise<ComponentType> => (await import('@content/person/pages/PersonDetails.tsx')).PersonDetails);

export const SystemPanel: Page = page(async (): Promise<ComponentType> => (await import('@system/pages/SystemPanel.tsx')).default);
export const AdminUsers: Page = page(async (): Promise<ComponentType> => (await import('@admin/pages/AdminUsers.tsx')).default);
export const AdminUserDetails: Page = page(async (): Promise<ComponentType> => (await import('@admin/pages/AdminUserDetails.tsx')).default);
export const AuditLog: Page = page(async (): Promise<ComponentType> => (await import('@admin/pages/AuditLog.tsx')).default);
export const OwnerSettings: Page = page(async (): Promise<ComponentType> => (await import('@settings/pages/OwnerSettings.tsx')).default);
