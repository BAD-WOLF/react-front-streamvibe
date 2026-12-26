import {mascotClasses, mascotColors as color} from '@shared/styles/ts/shared/MascotStyles.ts';
import type {ReactElement} from 'react';

/** O humor da Vivi: cada um é uma situação das telas. */
export type MascotMood = 'wave' | 'sleep' | 'search' | 'lost' | 'guard' | 'oops' | 'popcorn' | 'tools';

const LINE: { stroke: string; strokeWidth: number; strokeLinecap: 'round'; strokeLinejoin: 'round' } = {
    stroke: color.line, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
};

/** Um olho aberto, desenhado em volta do zero; o direito é o esquerdo espelhado. */
function OpenEye(): ReactElement {
    return (
        <>
            <path d="M-6.5 -1 Q-1 -6.5 6 -2 Q6 5 0 5.5 Q-5.5 5 -6.5 -1 z" fill={color.white}/>
            <ellipse cx="0.4" cy="0.4" rx="3.7" ry="4.9" fill={color.eye}/>
            <ellipse cx="0.4" cy="1.8" rx="2.2" ry="2.8" fill={color.hair}/>
            <circle cx="0.4" cy="0" r="1.6" fill={color.line}/>
            <path d="M-8.5 0.5 Q-3 -7.5 6.5 -2.5" fill="none" {...LINE} strokeWidth={2.4}/>
            <path d="M-8.5 0.5 l-2 -2.2" fill="none" {...LINE} strokeWidth={1.6}/>
        </>
    );
}

function Eyes({closed}: { closed: 'down' | 'up' | null }): ReactElement {
    if (closed !== null) {
        const bend: number = closed === 'up' ? -6 : 5;

        return (
            <g fill="none" {...LINE} strokeWidth={2.4}>
                <path d={`M62 64 q6 ${bend} 12 0`}/>
                <path d={`M86 64 q6 ${bend} 12 0`}/>
            </g>
        );
    }

    return (
        <>
            <g className={mascotClasses.eyes}>
                <g transform="translate(69 63)"><OpenEye/></g>
                <g transform="translate(91 63) scale(-1 1)"><OpenEye/></g>
            </g>
            <circle cx="70.8" cy="61" r="1.3" fill={color.white}/>
            <circle cx="92.4" cy="61" r="1.3" fill={color.white}/>
        </>
    );
}

/** As sobrancelhas e a boca. */
function Expression({mood}: { mood: MascotMood }): ReactElement {
    switch (mood) {
        case 'sleep':
            return <g fill="none" {...LINE} strokeWidth={1.7}><path d="M62 53 q6 -2 11 0 M87 53 q5 -2 11 0"/><path d="M78 79 q2 1.6 4 0"/></g>;
        case 'popcorn':
            return <><path d="M62 52 q6 -4 11 -1 M87 51 q5 -3 11 1" fill="none" {...LINE} strokeWidth={1.7}/><path d="M74.5 76 q5.5 9 11 0 z" fill={color.rose} {...LINE} strokeWidth={1.7}/></>;
        case 'lost':
            return <g fill="none" {...LINE} strokeWidth={1.7}><path d="M62 53 q6 -4 11 -4 M87 52 q5 -1 11 2"/><path d="M76 80 q4 -3 8 -0.5"/></g>;
        case 'oops':
            return (
                <>
                    <path d="M62 54 q5 -5 11 -5 M87 49 q6 0 11 5" fill="none" {...LINE} strokeWidth={1.7}/>
                    <path d="M75 80 q2.5 -4 5 -1 q2.5 3 5 -1" fill="none" {...LINE} strokeWidth={1.7}/>
                    <path d="M101 50 q5 7 0 9 q-5 -2 0 -9" fill="#bfe3ff" {...LINE} strokeWidth={1.3}/>
                </>
            );
        case 'guard':
            return <g fill="none" {...LINE} strokeWidth={1.9}><path d="M62 51 l11 3.5 M98 51 l-11 3.5"/><path d="M76 79 h8"/></g>;
        case 'wave':
        case 'search':
        case 'tools':
            return <g fill="none" {...LINE} strokeWidth={1.7}><path d="M62 53 q6 -4 11 -1.5 M87 51.5 q5 -2.5 11 1.5"/><path d="M74.5 77.5 q5.5 5 11 0"/></g>;
    }
}

/** A mão fechada, com a manga do moletom, onde o braço aparece. */
function Hand({x, y}: { x: number; y: number }): ReactElement {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M-9 10 q9 -6 18 0 l5 26 h-28 z" fill={color.hoodie} {...LINE}/>
            <path d="M-7 6 q-3 -13 7 -13 q10 0 7 13 q-7 4 -14 0 z" fill={color.skin} {...LINE}/>
            <path d="M-3 -6.5 v6 M1.5 -7 v6" fill="none" {...LINE} strokeWidth={1.3}/>
        </g>
    );
}

/** O que ela segura ou o que aparece em volta. */
function Prop({mood}: { mood: MascotMood }): ReactElement {
    switch (mood) {
        case 'wave':
            return (
                <>
                    <path d="M118 160 L124 108 L141 110 L144 160 z" fill={color.hoodie} {...LINE}/>
                    <path d="M125 106 q-5 -12 -3 -18 q3 -2 4 5 l1 -12 q3 -3 4 0 l0.5 10 l2.5 -11 q4 -2 4 1 l-1 12 l4 -8 q4 0 3 3 q-3 13 -5 18 q-7 4 -14 0 z" fill={color.skin} {...LINE} strokeWidth={1.7}/>
                    <path d="M150 82 q4 6 2 13 M116 84 q-3 5 -2 11" fill="none" stroke={color.peach} strokeWidth="2.4" strokeLinecap="round"/>
                </>
            );
        case 'sleep':
            return (
                <g fill="none" stroke={color.peach} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M121 44 h10 l-10 11 h10"/>
                    <path d="M137 22 h8 l-8 9 h8"/>
                </g>
            );
        case 'search':
            return (
                <>
                    <path d="M117 118 l5 12" stroke={color.line} strokeWidth="8" strokeLinecap="round"/>
                    <path d="M117 118 l5 12" stroke={color.peach} strokeWidth="4" strokeLinecap="round"/>
                    <circle cx="111" cy="104" r="14.5" fill={color.glass} fillOpacity="0.55" stroke={color.line} strokeWidth="6"/>
                    <circle cx="111" cy="104" r="14.5" fill="none" stroke={color.peach} strokeWidth="2.6"/>
                    <path d="M103 100 q2 -6 8 -6.5" fill="none" stroke={color.white} strokeWidth="2.6" strokeLinecap="round"/>
                    <Hand x={123} y={134}/>
                </>
            );
        case 'lost':
            return (
                <g fill="none" stroke={color.peach} strokeWidth="5" strokeLinecap="round">
                    <path d="M126 34 q1 -11 11 -10 q10 2 6 11 q-2 5 -7 7 v5"/>
                    <circle cx="136" cy="57" r="1.2" fill={color.peach}/>
                </g>
            );
        case 'guard':
            return (
                <>
                    <path d="M80 112 l20 6 q0 25 -20 35 q-20 -10 -20 -35 z" fill={color.peach} {...LINE}/>
                    <rect x="71.5" y="128" width="17" height="13" rx="3" fill={color.line}/>
                    <path d="M75 128 v-4 a5 5 0 0 1 10 0 v4" fill="none" {...LINE} strokeWidth={2.6}/>
                    <Hand x={55} y={138}/>
                    <Hand x={105} y={138}/>
                </>
            );
        case 'oops':
            return (
                <g {...LINE}>
                    <path d="M134 22 l12 22 h-24 z" fill={color.peach}/>
                    <path d="M134 30 v6 M134 40 v0.2" fill="none" strokeWidth={2.6}/>
                </g>
            );
        case 'popcorn':
            return (
                <>
                    <g fill={color.peach} {...LINE} strokeWidth={1.7}>
                        <circle cx="69" cy="119" r="7"/>
                        <circle cx="91" cy="119" r="7"/>
                        <circle cx="80" cy="114" r="8"/>
                    </g>
                    <path d="M59 121 h42 l-6 40 h-30 z" fill={color.white} {...LINE}/>
                    <path d="M69.5 122 l2.5 38 M80 122 v38 M90.5 122 l-2.5 38" stroke={color.rose} strokeWidth="5" fill="none"/>
                    <Hand x={59} y={142}/>
                    <Hand x={101} y={142}/>
                </>
            );
        case 'tools':
            return (
                <>
                    <path d="M121 134 l9 -34" stroke={color.line} strokeWidth="11" strokeLinecap="round"/>
                    <path d="M121 134 l9 -34" stroke={color.peach} strokeWidth="6.5" strokeLinecap="round"/>
                    <path d="M123 96 a12 12 0 1 1 17 7 l-1.5 -10 l-7.5 -3.5 z" fill={color.peach} {...LINE}/>
                    <Hand x={122} y={134}/>
                </>
            );
    }
}

/**
 * A Vivi, a personagem do StreamVibe: uma moça adulta em traço de anime, um
 * desenho nosso em SVG, com um humor por situação — a tela vazia, o erro, o
 * carregando, o 404... É só decoração: o leitor de tela pula (a mensagem já
 * está no texto ao lado).
 *
 * NOTA (dez/2026): criada com o tema escuro novo.
 */
function DrawnMascot({mood, size = 'md', className = ''}: {
    mood: MascotMood;
    size?: keyof typeof mascotClasses.sizes;
    className?: string;
}): ReactElement {
    let closed: 'down' | 'up' | null = null;
    if (mood === 'sleep') closed = 'down';
    else if (mood === 'popcorn') closed = 'up';

    return (
        <svg
            viewBox="0 0 160 160"
            aria-hidden="true"
            focusable="false"
            className={`${mascotClasses.root} ${mascotClasses.floating} ${mascotClasses.sizes[size]} ${className}`}
        >
            {/* o cabelo de trás */}
            <path d="M80 13 C46 12 41 44 43 68 C44 92 34 104 38 128 Q50 138 62 128 L98 128 Q110 138 122 128 C126 104 116 92 117 68 C119 44 114 12 80 13 z" fill={color.hairShade} {...LINE}/>
            {/* o pescoço, a camiseta e o moletom */}
            <path d="M72 82 v20 l8 12 l8 -12 v-20 z" fill={color.skinShade} {...LINE} strokeWidth={1.6}/>
            <path d="M62 106 L80 116 L98 106 L102 162 H58 z" fill={color.shirt} {...LINE}/>
            <path d="M71 99 Q48 104 37 113 Q26 124 24 162 H68 Q70 128 71 99 z" fill={color.hoodie} {...LINE}/>
            <path d="M89 99 Q112 104 123 113 Q134 124 136 162 H92 Q90 128 89 99 z" fill={color.hoodie} {...LINE}/>
            <path d="M42 134 q3 12 2 28 M118 134 q-3 12 -2 28" fill="none" {...LINE} strokeWidth={1.6}/>
            {/* o headphone no pescoço */}
            <path d="M60 104 Q80 124 100 104" fill="none" stroke={color.line} strokeWidth="7" strokeLinecap="round"/>
            <path d="M60 104 Q80 124 100 104" fill="none" stroke={color.rose} strokeWidth="3.5" strokeLinecap="round"/>
            <rect x="51" y="94" width="13" height="19" rx="6" fill={color.rose} {...LINE} transform="rotate(14 57 103)"/>
            <rect x="96" y="94" width="13" height="19" rx="6" fill={color.rose} {...LINE} transform="rotate(-14 103 103)"/>
            {/* o rosto */}
            <path d="M56 46 Q54 68 60 77 Q68 88 80 93 Q92 88 100 77 Q106 68 104 46 Q92 28 80 28 Q68 28 56 46 z" fill={color.skin} {...LINE}/>
            <path d="M61 72 l3 -3 M65 73 l3 -3 M92 73 l3 -3 M96 72 l3 -3" stroke={color.skinShade} strokeWidth="1.6" strokeLinecap="round"/>
            <path d="M80 69 l-1.2 3 h1.6" fill="none" stroke={color.skinShade} strokeWidth="1.5" strokeLinecap="round"/>
            <Eyes closed={closed}/>
            <Expression mood={mood}/>
            {/* a franja e as mechas da frente */}
            <path d="M84 17 C58 15 48 34 48 58 C48 78 53 90 50 104 Q60 94 59 76 Q57 62 61 51 Q74 48 82 33 Q88 47 100 52 Q103 63 101 76 Q100 94 110 104 C107 90 112 78 112 58 C112 34 104 18 84 17 z" fill={color.hair} {...LINE}/>
            <path d="M58 37 Q66 26 77 24 M91 25 Q101 29 105 40" fill="none" stroke={color.hairLight} strokeWidth="3.5" strokeLinecap="round"/>
            <path d="M82 33 Q80 25 85 18" fill="none" {...LINE} strokeWidth={1.4}/>
            <Prop mood={mood}/>
        </svg>
    );
}

const FILES: Record<string, string> = import.meta.glob<string>('../../assets/mascot/*.{png,webp,svg,gif}', {
    eager: true, query: '?url', import: 'default',
});

/** As imagens da pasta, pelo nome do arquivo sem a extensão (wave.png = a pose "wave"). */
const IMAGES: Map<string, string> = new Map<string, string>(
    Object.entries(FILES).map(([path, url]: [string, string]): [string, string] => [path.replace(/^.*\/|\.\w+$/g, ''), url]),
);

/**
 * A personagem das telas. É só enfeite: o texto ao lado já diz tudo, então o
 * leitor de tela pula a imagem.
 *
 * NOTA (dez/2026): uma imagem em src/shared/assets/mascot com o nome da pose
 * (o README de lá tem a lista) entra no lugar do desenho; sem ela, vale a Vivi.
 */
export function Mascot({mood, size = 'md', className = ''}: {
    mood: MascotMood;
    size?: keyof typeof mascotClasses.sizes;
    className?: string;
}): ReactElement {
    const image: string | undefined = IMAGES.get(mood);
    if (image === undefined) return <DrawnMascot mood={mood} size={size} className={className}/>;

    return (
        <img
            src={image}
            alt=""
            draggable={false}
            className={`${mascotClasses.root} ${mascotClasses.floating} ${mascotClasses.sizes[size]} object-contain ${className}`}
        />
    );
}
