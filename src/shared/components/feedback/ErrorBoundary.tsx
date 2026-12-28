import {ErrorScreen} from '@shared/components/feedback/ErrorScreen.tsx';
import {reportError} from '@shared/errors/errorReports.ts';
import {Component, type ErrorInfo, type ReactNode} from 'react';

type Props = {
    children: ReactNode;
    /** Onde a pessoa está: em outro lugar, a página é tentada de novo. */
    place?: string;
};

type State = {
    failed: boolean;
};

/**
 * Se algo dentro dela quebra, mostra a tela de erro no lugar, e o resto do
 * site continua: o cabeçalho leva a outra página.
 *
 * NOTA (dez/2026): sem ela, um erro em qualquer componente deixava a tela
 * inteira em branco. O React só tem isto em classe.
 */
export class ErrorBoundary extends Component<Props, State> {
    public override state: State = {failed: false};

    public static getDerivedStateFromError(): State {
        return {failed: true};
    }

    public override componentDidCatch(error: Error, {componentStack}: ErrorInfo): void {
        reportError(error, componentStack ?? null);
    }

    public override componentDidUpdate({place}: Props): void {
        if (this.state.failed && place !== this.props.place) this.setState({failed: false});
    }

    public override render(): ReactNode {
        return this.state.failed ? <ErrorScreen/> : this.props.children;
    }
}
