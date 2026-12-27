import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {EmptyState} from '@shared/components/feedback/EmptyState.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {systemClasses} from '@shared/styles/ts/system/SystemStyles.ts';
import type {ProcessInfo, ProcessList} from '@shared/types/system/index.ts';
import {formatBytes, formatDateTime} from '@shared/utils/format.ts';
import {LongText, Missing, PanelPending, ReadAt, StatusFlag} from '@system/components/PanelParts.tsx';
import {type PanelData, type PanelTabProps, usePanelData} from '@system/hooks/usePanelData.ts';
import {listProcesses} from '@system/services/system.service.ts';
import {formatPercent, formatSeconds, ratioOf} from '@system/utils/systemFormat.ts';
import {processStateLabel, processStateTone} from '@system/utils/systemLabels.ts';
import {processCpuUsage} from '@system/utils/systemUsage.ts';
import {type ChangeEvent, type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

const REFRESH_MS: number = 5_000;

/** O começo de uma linha de comando, antes do "mostrar tudo". */
const COMMAND_LENGTH: number = 60;

type ProcessOrder = 'memory' | 'cpu' | 'cpu-time' | 'pid';

const ORDERS: readonly ProcessOrder[] = ['memory', 'cpu', 'cpu-time', 'pid'];

function isProcessOrder(value: string): value is ProcessOrder {
    return (ORDERS as readonly string[]).includes(value);
}

function sortProcesses(processes: ProcessInfo[], order: ProcessOrder, usage: Map<number, number>): ProcessInfo[] {
    const sorted: ProcessInfo[] = [...processes];
    const usageOf: (process: ProcessInfo) => number = (process: ProcessInfo): number => usage.get(process.pid) ?? 0;
    switch (order) {
        case 'memory':
            return sorted.sort((a: ProcessInfo, b: ProcessInfo): number => b.memory_bytes - a.memory_bytes);
        case 'cpu':
            // o desempate (e a ordem até a segunda leitura) é o tempo de CPU
            return sorted.sort((a: ProcessInfo, b: ProcessInfo): number => {
                const difference: number = usageOf(b) - usageOf(a);

                return difference !== 0 ? difference : b.cpu_seconds - a.cpu_seconds;
            });
        case 'cpu-time':
            return sorted.sort((a: ProcessInfo, b: ProcessInfo): number => b.cpu_seconds - a.cpu_seconds);
        case 'pid':
            return sorted;
    }
}

/** O texto está no PID, no nome, no usuário ou na linha de comando? */
function matches(process: ProcessInfo, search: string): boolean {
    const text: string = search.trim().toLowerCase();

    return text === ''
        || String(process.pid) === text
        || [process.name, process.user, process.command].some((value: string): boolean => value.toLowerCase().includes(text));
}

/**
 * A aba Processos (GET /system/processes): os processos da máquina (ou só os
 * do contêiner da API, quando o Docker não deixa ver os outros), dos que
 * mais usam memória ou CPU, com o quanto da máquina cada um usa. Lida de
 * novo a cada 5 s com a atualização automática; o uso de CPU é medido entre
 * duas leituras.
 *
 * NOTA (nov/2026): criado com o painel do sistema (ROLE_DEV).
 *
 * NOTA (dez/2026): os processos da máquina inteira, a parte da memória e da
 * CPU que cada um usa e a busca.
 */
export function ProcessesTab(props: PanelTabProps): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [order, setOrder]: [ProcessOrder, Dispatch<SetStateAction<ProcessOrder>>] = useState<ProcessOrder>('memory');
    const [search, setSearch]: [string, Dispatch<SetStateAction<string>>] = useState<string>('');
    const [onlyApi, setOnlyApi]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const processes: PanelData<ProcessList> = usePanelData<ProcessList>(
        async (signal: AbortSignal): Promise<ProcessList> => (await listProcesses(locale, signal)).data,
        locale,
        {intervalMs: REFRESH_MS, measures: true},
        props,
    );

    if (processes.data === null) return <PanelPending data={processes}/>;

    const {processes: list, whole_machine: wholeMachine, memory_total_bytes: memoryTotal}: ProcessList = processes.data;
    const usage: Map<number, number> = processCpuUsage(processes.data, processes.previous);
    const found: ProcessInfo[] = sortProcesses(
        list.filter((process: ProcessInfo): boolean => (!onlyApi || process.api_container) && matches(process, search)),
        order,
        usage,
    );

    return (
        <section className={systemClasses.card}>
            <div className={systemClasses.summary}>
                <div>
                    <h2 className={systemClasses.cardTitle}>{t('{{count}} processes', {count: list.length})}</h2>
                    <ReadAt data={processes}/>
                </div>
                <div className={systemClasses.listControls}>
                    {wholeMachine && (
                        <label className={`${systemClasses.toggle} py-2`}>
                            <input
                                type="checkbox"
                                className={systemClasses.checkbox}
                                checked={onlyApi}
                                onChange={(event: ChangeEvent<HTMLInputElement>): void => setOnlyApi(event.target.checked)}
                            />
                            {t('Only those of the API')}
                        </label>
                    )}
                    <label className={systemClasses.field}>
                        <span className={systemClasses.label}>{t('Find a process')}</span>
                        <input
                            type="search"
                            className={`${systemClasses.input} w-72 max-w-full`}
                            placeholder={t('Name, PID, user or command')}
                            value={search}
                            onChange={(event: ChangeEvent<HTMLInputElement>): void => setSearch(event.target.value)}
                        />
                    </label>
                    <label className={systemClasses.field}>
                        <span className={systemClasses.label}>{t('Sort by')}</span>
                        <select
                            className={systemClasses.input}
                            value={order}
                            onChange={(event: ChangeEvent<HTMLSelectElement>): void => {
                                if (isProcessOrder(event.target.value)) setOrder(event.target.value);
                            }}
                        >
                            <option value="memory">{t('Most memory')}</option>
                            <option value="cpu">{t('Using the CPU the most now')}</option>
                            <option value="cpu-time">{t('Most CPU time')}</option>
                            <option value="pid">{t('PID order')}</option>
                        </select>
                    </label>
                </div>
            </div>
            {found.length === 0
                ? <EmptyState>{t('No process matches this search.')}</EmptyState>
                : <ProcessTable processes={found} usage={usage} memoryTotal={memoryTotal} showApi={wholeMachine} locale={locale}/>}
            <p className={systemClasses.cardText}>
                {wholeMachine
                    ? t('These are all the processes of the machine where Docker runs. On Windows it is the Linux of WSL: the Windows programs do not show up.')
                    : t('Only the container of the API shows up here: Docker hides the other processes of the machine. In development, pid: "host" in compose.override.yaml shows them all.')}
                {' '}
                {t('CPU and memory are the share of the whole machine.')}
            </p>
        </section>
    );
}

function ProcessTable({processes, usage, memoryTotal, showApi, locale}: {
    processes: ProcessInfo[];
    usage: Map<number, number>;
    memoryTotal: number | null;
    /** Marca os processos do contêiner da API (quando há outros na lista). */
    showApi: boolean;
    locale: Locale;
}): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <div className={systemClasses.scrollArea} role="region" aria-label={t('Processes')} tabIndex={0}>
            <table className={`${systemClasses.table} min-w-[960px]`}>
                <thead className={`${systemClasses.tableHead} ${systemClasses.stickyHead}`}>
                    <tr>
                        <th className={systemClasses.tableHeadCell}>{t('Name and command')}</th>
                        <th className={`${systemClasses.tableHeadCell} text-right`}>{t('Resident memory')}</th>
                        <th className={`${systemClasses.tableHeadCell} text-right`}>{t('CPU now')}</th>
                        <th className={systemClasses.tableHeadCell}>{t('User')}</th>
                        <th className={systemClasses.tableHeadCell}>{t('State')}</th>
                        <th className={`${systemClasses.tableHeadCell} text-right`}>PID</th>
                        <th className={`${systemClasses.tableHeadCell} text-right`}>Threads</th>
                        <th className={systemClasses.tableHeadCell}>{t('Started')}</th>
                    </tr>
                </thead>
                <tbody>
                    {processes.map((process: ProcessInfo): ReactElement => {
                        const share: number | undefined = usage.get(process.pid);

                        return (
                            <tr key={process.pid}>
                                <td className={systemClasses.processCell}>
                                    <div className={systemClasses.flags}>
                                        <span className="font-semibold">{process.name}</span>
                                        {showApi && process.api_container && <StatusFlag tone={null}>API</StatusFlag>}
                                    </div>
                                    <LongText text={process.command} max={COMMAND_LENGTH}/>
                                </td>
                                <td className={systemClasses.numberCell}>
                                    {formatBytes(process.memory_bytes, locale)}
                                    {memoryTotal !== null && <span className={systemClasses.subValue}>{formatPercent(ratioOf(process.memory_bytes, memoryTotal), locale)}</span>}
                                </td>
                                <td className={systemClasses.numberCell}>
                                    {share !== undefined ? formatPercent(share, locale) : '…'}
                                    <span className={systemClasses.subValue}>{t('{{time}} in all', {time: formatSeconds(process.cpu_seconds, locale)})}</span>
                                </td>
                                <td className={`${systemClasses.tableCell} whitespace-nowrap`}>{process.user}</td>
                                <td className={systemClasses.tableCell}>
                                    <StatusFlag tone={processStateTone(process.state)}>{processStateLabel(t, process.state)}</StatusFlag>
                                </td>
                                <td className={systemClasses.numberCell}>
                                    {process.pid}
                                    <span className={systemClasses.subValue}>{t('of {{pid}}', {pid: process.parent_pid})}</span>
                                </td>
                                <td className={systemClasses.numberCell}>{process.threads}</td>
                                <td className={`${systemClasses.tableCell} whitespace-nowrap`}>{formatDateTime(process.started_at, locale) ?? <Missing/>}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
