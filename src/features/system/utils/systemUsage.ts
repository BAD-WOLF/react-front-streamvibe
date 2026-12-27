import type {Reading} from '@system/hooks/usePanelData.ts';
import type {CpuTimes, NetworkInterfaceInfo, ProcessInfo, ProcessList, ServerStatus} from '@shared/types/system/index.ts';

// NOTA (dez/2026): o que o painel mede entre duas leituras: o uso de CPU da
// máquina e de cada processo, e a velocidade da rede. O servidor só conta
// totais (o tempo de CPU desde que ligou, os bytes desde que a placa existe);
// o "agora" é a diferença.

/** O quanto de `total` foi `used` entre duas leituras, entre 0 e 1; null sem tempo entre elas. */
function shareBetween(used: number, usedBefore: number, total: number, totalBefore: number): number | null {
    const elapsed: number = total - totalBefore;

    return elapsed > 0 ? Math.min(Math.max((used - usedBefore) / elapsed, 0), 1) : null;
}

/** O uso de CPU da máquina (todas as CPUs), entre 0 e 1; null até a segunda leitura. */
export function machineCpuUsage(now: ServerStatus, previous: Reading<ServerStatus> | null): number | null {
    const times: CpuTimes | null = now.host.cpu_times;
    const before: CpuTimes | null = previous?.data.host.cpu_times ?? null;
    if (times === null || before === null) return null;

    return shareBetween(times.busy_seconds, before.busy_seconds, times.total_seconds, before.total_seconds);
}

/** PID => o uso de CPU do processo (parte da máquina inteira, entre 0 e 1); vazio até a segunda leitura. */
export function processCpuUsage(now: ProcessList, previous: Reading<ProcessList> | null): Map<number, number> {
    const usage: Map<number, number> = new Map<number, number>();
    const total: number | null = now.cpu_total_seconds;
    const totalBefore: number | null = previous?.data.cpu_total_seconds ?? null;
    if (previous === null || total === null || totalBefore === null) return usage;

    const before: Map<number, ProcessInfo> = new Map<number, ProcessInfo>(
        previous.data.processes.map((process: ProcessInfo): [number, ProcessInfo] => [process.pid, process]),
    );

    for (const process of now.processes) {
        const last: ProcessInfo | undefined = before.get(process.pid);
        // um processo novo (ou um PID que passou a outro) começou do zero
        const same: boolean = last !== undefined && last.name === process.name && last.cpu_seconds <= process.cpu_seconds;
        const share: number | null = shareBetween(process.cpu_seconds, same && last !== undefined ? last.cpu_seconds : 0, total, totalBefore);
        if (share !== null) usage.set(process.pid, share);
    }

    return usage;
}

export type NetworkSpeed = {
    /** Bytes por segundo. */
    received: number;
    sent: number;
};

/** A velocidade de uma placa entre duas leituras; null até a segunda. */
export function networkSpeed(now: NetworkInterfaceInfo, readAt: Date | null, previous: Reading<ServerStatus> | null): NetworkSpeed | null {
    const before: NetworkInterfaceInfo | undefined = previous?.data.network.find((item: NetworkInterfaceInfo): boolean => item.name === now.name);
    if (previous === null || readAt === null || before === undefined) return null;

    const seconds: number = (readAt.getTime() - previous.readAt.getTime()) / 1_000;
    if (seconds <= 0) return null;

    return {
        received: Math.max(now.received_bytes - before.received_bytes, 0) / seconds,
        sent: Math.max(now.sent_bytes - before.sent_bytes, 0) / seconds,
    };
}
