export const LIMITE_ADERENCIA_BASICO = 40;
export const LIMITE_MATCHES_BASICO = 3;

export type EstagioStartupBanco = 'ideacao' | 'validacao' | 'tracao' | 'escala';
export type EstagioInvestidorBanco =
    | 'ideacao'
    | 'validacao'
    | 'MVP'
    | 'tracao_inicial'
    | 'crescimento___scale';

export const mapearEstagioStartup = (estagioFront: string): EstagioStartupBanco => {
    const mapa: Record<string, EstagioStartupBanco> = {
        'Ideação': 'ideacao',
        'Validação': 'validacao',
        'MVP': 'validacao',
        'Tração inicial': 'tracao',
        'Crescimento / Scale': 'escala'
    };
    return mapa[estagioFront] ?? 'ideacao';
};

export const desmapearEstagioStartup = (estagioBanco: string): string => {
    const mapa: Record<string, string> = {
        'ideacao': 'Ideação',
        'validacao': 'Validação',
        'tracao': 'Tração inicial',
        'escala': 'Crescimento / Scale'
    };
    return mapa[estagioBanco] ?? 'Ideação';
};

export const mapearEstagioInvestidor = (estagioFront: string): EstagioInvestidorBanco => {
    const mapa: Record<string, EstagioInvestidorBanco> = {
        'Ideação': 'ideacao',
        'Validação': 'validacao',
        'MVP': 'MVP',
        'Tração inicial': 'tracao_inicial',
        'Crescimento / Scale': 'crescimento___scale'
    };
    return mapa[estagioFront] ?? 'ideacao';
};

export const desmapearEstagioInvestidor = (estagioBanco: string): string => {
    const mapa: Record<string, string> = {
        'ideacao': 'Ideação',
        'validacao': 'Validação',
        'MVP': 'MVP',
        'tracao_inicial': 'Tração inicial',
        'crescimento___scale': 'Crescimento / Scale'
    };
    return mapa[estagioBanco] ?? 'Ideação';
};

export const estagioEhCompativel = (
    estagioStartup: string,
    estagiosInvestidorBanco: string[]
): boolean => {
    if (estagioStartup === 'ideacao') return estagiosInvestidorBanco.includes('ideacao');
    if (estagioStartup === 'validacao') {
        return estagiosInvestidorBanco.includes('validacao') || estagiosInvestidorBanco.includes('MVP');
    }
    if (estagioStartup === 'tracao') return estagiosInvestidorBanco.includes('tracao_inicial');
    if (estagioStartup === 'escala') return estagiosInvestidorBanco.includes('crescimento___scale');
    return false;
};

const estagioEhAdjacente = (
    estagioStartup: string,
    estagiosInvestidorBanco: string[]
): boolean => {
    const vizinhos: Record<string, string[]> = {
        ideacao: ['validacao', 'MVP'],
        validacao: ['ideacao', 'tracao_inicial'],
        tracao: ['validacao', 'MVP', 'crescimento___scale'],
        escala: ['tracao_inicial']
    };
    const aceitos = vizinhos[estagioStartup] ?? [];
    return aceitos.some((e) => estagiosInvestidorBanco.includes(e));
};

const STOPWORDS = new Set([
    'para', 'como', 'mais', 'menos', 'entre', 'sobre', 'pelo', 'pela', 'pelos',
    'pelas', 'com', 'sem', 'uma', 'uns', 'umas', 'que', 'dos', 'das', 'nos',
    'nas', 'por', 'foco', 'busca', 'buscando', 'investimento', 'startup',
    'startups', 'empresa', 'empresas', 'mercado', 'solucao', 'solucoes'
]);

function normalizarTexto(texto: string): string {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function extrairTags(valor?: string | string[] | null): string[] {
    if (!valor) return [];
    const lista = Array.isArray(valor) ? valor : valor.split(/[,;/|]+/);
    return lista
        .map((item) => normalizarTexto(String(item)))
        .filter((item) => item.length > 0);
}

function extrairPalavrasChave(texto?: string | null): string[] {
    if (!texto) return [];
    const palavras = normalizarTexto(texto)
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((p) => p.length >= 4 && !STOPWORDS.has(p));
    return [...new Set(palavras)];
}

function paraNumero(valor: unknown): number {
    if (valor === null || valor === undefined || valor === '') return 0;
    const n = Number(valor);
    return Number.isFinite(n) ? n : 0;
}

export interface DadosCompatibilidadeStartup {
    cidade?: string | null;
    uf?: string | null;
    estagio: string;
    investimento_pretendido?: unknown;
    participacao_oferecida?: unknown;
    segmentoNome: string;
    segmentosSecundarios?: string[];
    modelo_negocio?: string | null;
    mercado?: string | null;
    descricao?: string | null;
    apoio_buscado?: string | null;
    composicao_equipe?: string | null;
    video_pitch_url?: string | null;
    documento_canvas_url?: string | null;
}

export interface DadosCompatibilidadeInvestidor {
    cidade?: string | null;
    uf?: string | null;
    alcance_geografico?: string | null;
    tipo_investidor?: string | null;
    faixa_minima?: unknown;
    faixa_maxima?: unknown;
    equity_minimo?: unknown;
    equity_maximo?: unknown;
    segmentosInteresse: string[];
    estagiosPreferidosBanco: string[];
    modelos_interesse?: string | null;
    tipo_atuacao?: string | null;
    tese_investimento?: string | null;
}

/**
 * Calcula aderência ponderada (5% a 100%) cruzando 6 dimensões e penalidades:
 * - Segmento (25 pts)
 * - Ticket financeiro (20 pts)
 * - Estágio & Maturidade da Startup (20 pts)
 * - Modelo de Negócio & Equity (15 pts)
 * - Geografia Inteligente (10 pts)
 * - Smart Money & Afinidade de Tese (10 pts)
 */
export const calcularScoreCompatibilidade = (
    st: DadosCompatibilidadeStartup,
    inv: DadosCompatibilidadeInvestidor
): number => {
    let score = 0;

    // 1. Segmento de atuação (até 25 pts)
    const segPrincipalNorm = st.segmentoNome ? normalizarTexto(st.segmentoNome) : '';
    const segsSecundariosNorm = (st.segmentosSecundarios ?? []).map(normalizarTexto);
    const segsInvestidorNorm = inv.segmentosInteresse.map(normalizarTexto);

    let pontosSegmento = 0;
    if (segPrincipalNorm && segsInvestidorNorm.includes(segPrincipalNorm)) {
        pontosSegmento = 25;
    } else if (segsSecundariosNorm.some((s) => segsInvestidorNorm.includes(s))) {
        pontosSegmento = 14;
    }
    score += pontosSegmento;

    // 2. Compatibilidade de Ticket (até 20 pts)
    const pedido = paraNumero(st.investimento_pretendido);
    const min = paraNumero(inv.faixa_minima);
    const max = paraNumero(inv.faixa_maxima);

    if (pedido > 0 && (min > 0 || max > 0)) {
        const dentroMin = min === 0 || pedido >= min;
        const dentroMax = max === 0 || pedido <= max;

        if (dentroMin && dentroMax) {
            score += 20;
        } else {
            const margemMin = min > 0 ? min * 0.75 : 0;
            const margemMax = max > 0 ? max * 1.25 : Infinity;
            const margemEstendidaMin = min > 0 ? min * 0.5 : 0;
            const margemEstendidaMax = max > 0 ? max * 1.5 : Infinity;

            if (pedido >= margemMin && pedido <= margemMax) {
                score += 11;
            } else if (pedido >= margemEstendidaMin && pedido <= margemEstendidaMax) {
                score += 5;
            }
        }
    } else {
        score += 8; // Neutro quando um dos lados não informou valores
    }

    // 3. Estágio e Maturidade da Startup (até 20 pts)
    let pontosEstagio = 0;
    if (estagioEhCompativel(st.estagio, inv.estagiosPreferidosBanco)) {
        pontosEstagio = 15;
    } else if (estagioEhAdjacente(st.estagio, inv.estagiosPreferidosBanco)) {
        pontosEstagio = 6;
    }

    let pontosMaturidade = 0;
    if (st.composicao_equipe && st.composicao_equipe.trim().length > 0) pontosMaturidade += 2;
    if (st.video_pitch_url && st.video_pitch_url.trim().length > 0) pontosMaturidade += 1.5;
    if (st.documento_canvas_url && st.documento_canvas_url.trim().length > 0) pontosMaturidade += 1.5;

    score += pontosEstagio + pontosMaturidade;

    // 4. Modelo de Negócio (até 8 pts) & Expectativa de Equity (até 7 pts)
    const modelosSt = extrairTags(st.modelo_negocio);
    const modelosInv = extrairTags(inv.modelos_interesse);

    if (modelosInv.length === 0) {
        score += 4; // Investidor agnóstico quanto ao modelo
    } else if (modelosSt.some((m) => modelosInv.some((mi) => m.includes(mi) || mi.includes(m)))) {
        score += 8;
    }

    const eqOferecido = paraNumero(st.participacao_oferecida);
    const eqMin = paraNumero(inv.equity_minimo);
    const eqMax = paraNumero(inv.equity_maximo);

    if (eqOferecido > 0 && (eqMin > 0 || eqMax > 0)) {
        const okMin = eqMin === 0 || eqOferecido >= eqMin;
        const okMax = eqMax === 0 || eqOferecido <= eqMax;
        if (okMin && okMax) {
            score += 7;
        } else if (
            (eqMin > 0 && eqOferecido >= eqMin - 5) &&
            (eqMax === 0 || eqOferecido <= eqMax + 5)
        ) {
            score += 3;
        }
    } else {
        score += 4; // Neutro se não configurado
    }

    // 5. Geografia Inteligente (até 10 pts)
    const cidSt = st.cidade ? normalizarTexto(st.cidade) : '';
    const cidInv = inv.cidade ? normalizarTexto(inv.cidade) : '';
    const ufSt = st.uf ? normalizarTexto(st.uf) : '';
    const ufInv = inv.uf ? normalizarTexto(inv.uf) : '';
    const alcance = normalizarTexto(inv.alcance_geografico || 'nacional');

    if (cidSt && cidInv && cidSt === cidInv) {
        score += 10;
    } else if (alcance === 'nacional') {
        score += 9;
    } else if (alcance === 'regional') {
        score += ufSt && ufInv && ufSt === ufInv ? 8 : 2;
    } else if (alcance === 'local') {
        score += ufSt && ufInv && ufSt === ufInv ? 4 : 0;
    } else {
        score += 6;
    }

    // 6. Smart Money (até 5 pts) & Afinidade Semântica na Tese (até 5 pts)
    const apoiosSt = extrairTags(st.apoio_buscado);
    const atuacaoInv = extrairTags(inv.tipo_atuacao);

    if (apoiosSt.length === 0 || atuacaoInv.length === 0) {
        score += 3;
    } else {
        const atendidos = apoiosSt.filter((a) =>
            atuacaoInv.some((t) => t.includes(a) || a.includes(t))
        ).length;
        score += Math.min(5, Math.round((atendidos / apoiosSt.length) * 5));
    }

    const palavrasTese = extrairPalavrasChave(inv.tese_investimento);
    const textoStartupNorm = normalizarTexto(
        `${st.descricao ?? ''} ${st.mercado ?? ''} ${st.modelo_negocio ?? ''}`
    );

    if (palavrasTese.length > 0 && textoStartupNorm.length > 0) {
        const ocorrencias = palavrasTese.filter((p) => textoStartupNorm.includes(p)).length;
        score += Math.min(5, ocorrencias * 1.5);
    }

    // Penalidades (Redutores para acentuar incompatibilidades graves)
    if (pedido > 0 && max > 0 && pedido > max * 2.5) {
        score *= 0.55;
    }

    if (pontosSegmento === 0 && pontosEstagio === 0) {
        score *= 0.65;
    }

    if (alcance === 'local' && cidSt && cidInv && cidSt !== cidInv) {
        score *= 0.75;
    }

    return Math.round(Math.max(5, Math.min(score, 100)));
};