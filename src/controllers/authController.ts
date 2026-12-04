import 'dotenv/config';
import { Request, Response } from 'express';
import { PrismaClient, Prisma, investidor_tipo_investidor } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import {
    desmapearEstagioInvestidor,
    desmapearEstagioStartup,
    mapearEstagioInvestidor,
    mapearEstagioStartup
} from '../utils/compatibilidade';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error('ERRO CRÍTICO: Variável de ambiente JWT_SECRET não definida.');
}

const prisma = new PrismaClient();
const VERSAO_ATUAL_TERMOS = 'v1.0';

function normalizarListaParaTexto(valor: unknown): string | null {
    if (!valor) return null;
    if (Array.isArray(valor)) {
        const limpo = valor.map((v) => String(v).trim()).filter(Boolean);
        return limpo.length > 0 ? limpo.join(',') : null;
    }
    const texto = String(valor).trim();
    return texto.length > 0 ? texto : null;
}

function normalizarUf(valor: unknown): string | null {
    if (!valor) return null;
    const uf = String(valor).trim().toUpperCase().slice(0, 2);
    return uf.length === 2 ? uf : null;
}

function mapearTipoInvestidor(valor: unknown): investidor_tipo_investidor {
    if (!valor) return 'outro';
    const norm = String(valor).trim().toLowerCase();
    if (norm === 'anjo' || norm === 'vc' || norm === 'corporate' || norm === 'outro') {
        return norm;
    }
    return 'outro';
}

export const register = async (req: Request, res: Response) => {
    try {
        const {
            papel, nome, email, senha, localizacao, uf, foto, aceiteTermos,
            descricao, segmento, estagio, composicaoEquipe, mercado, modeloNegocio, apoioBuscado,
            valorInvestimento, participacaoOferecida,
            tese, tipoInvestidor, alcanceGeografico, modelosInteresse, tipoAtuacao,
            equityMinimo, equityMaximo,
            segmentosInteresse, estagiosPreferidos, investimentoMinimo, investimentoMaximo,
            video_pitch_url, documento_canvas_url
        } = req.body;

        // 1. Bloqueio obrigatório de consentimento LGPD
        if (aceiteTermos !== true) {
            return res.status(400).json({
                error: 'É obrigatório ler e aceitar os Termos de Uso e a Política de Privacidade (LGPD) para criar uma conta.'
            });
        }

        // 2. Validação estrita do papel (impede criação de conta 'admin' pela rota pública)
        if (papel !== 'startup' && papel !== 'investidor') {
            return res.status(400).json({
                error: 'Papel inválido. Selecione startup ou investidor.'
            });
        }

        if (!nome || !email || !senha) {
            return res.status(400).json({
                error: 'Nome, e-mail e senha são obrigatórios.'
            });
        }

        const emailNormalizado = email.toLowerCase().trim();

        const existingUser = await prisma.usuario.findUnique({
            where: { email: emailNormalizado }
        });
        if (existingUser) {
            return res.status(409).json({ error: 'E-mail já cadastrado.' });
        }

        const senha_hash = await bcrypt.hash(senha, 10);
        const userId = randomUUID();
        const ufNormalizada = normalizarUf(uf);
        const apoioNormalizado = normalizarListaParaTexto(apoioBuscado);
        const modelosNormalizados = normalizarListaParaTexto(modelosInteresse);
        const atuacaoNormalizada = normalizarListaParaTexto(tipoAtuacao);
        const tipoInvMapeado = mapearTipoInvestidor(tipoInvestidor);

        const novoUsuario = await prisma.$transaction(async (tx) => {
            const usuario = await tx.usuario.create({
                data: {
                    id_usuario: userId,
                    nome: nome.trim(),
                    email: emailNormalizado,
                    senha_hash,
                    tipo_usuario: papel,
                    plano: 'basico',
                    foto_url: foto || null,
                }
            });

            // 3. Registro auditável separado para Termos de Uso e Política de Privacidade
            await tx.consentimento_lgpd.createMany({
                data: [
                    {
                        id_consentimento: randomUUID(),
                        id_usuario: userId,
                        tipo_consentimento: 'termos_de_uso',
                        versao_termo: VERSAO_ATUAL_TERMOS,
                        aceite: true
                    },
                    {
                        id_consentimento: randomUUID(),
                        id_usuario: userId,
                        tipo_consentimento: 'politica_privacidade',
                        versao_termo: VERSAO_ATUAL_TERMOS,
                        aceite: true
                    }
                ]
            });

            if (papel === 'startup') {
                const id_startup = randomUUID();
                await tx.startup.create({
                    data: {
                        id_startup,
                        id_usuario: userId,
                        nome_fantasia: nome.trim(),
                        cidade: localizacao,
                        uf: ufNormalizada,
                        descricao,
                        estagio: mapearEstagioStartup(estagio),
                        investimento_pretendido: valorInvestimento,
                        composicao_equipe: composicaoEquipe,
                        mercado,
                        modelo_negocio: modeloNegocio,
                        apoio_buscado: apoioNormalizado,
                        participacao_oferecida: participacaoOferecida,
                        video_pitch_url: video_pitch_url || null,
                        documento_canvas_url: documento_canvas_url || null
                    }
                });

                if (segmento) {
                    let seg = await tx.segmento.findFirst({ where: { nome: segmento } });
                    if (!seg) seg = await tx.segmento.create({ data: { id_segmento: randomUUID(), nome: segmento } });
                    await tx.startup_segmento.create({
                        data: { id_startup, id_segmento: seg.id_segmento, principal: true }
                    });
                }
            } else if (papel === 'investidor') {
                const id_investidor = randomUUID();
                await tx.investidor.create({
                    data: {
                        id_investidor,
                        id_usuario: userId,
                        cidade: localizacao,
                        uf: ufNormalizada,
                        tese_investimento: tese,
                        alcance_geografico: alcanceGeografico || 'nacional',
                        modelos_interesse: modelosNormalizados,
                        tipo_atuacao: atuacaoNormalizada,
                        equity_minimo:
                            equityMinimo !== undefined && equityMinimo !== '' && equityMinimo !== null
                                ? equityMinimo
                                : null,
                        equity_maximo:
                            equityMaximo !== undefined && equityMaximo !== '' && equityMaximo !== null
                                ? equityMaximo
                                : null,
                        faixa_minima: investimentoMinimo,
                        faixa_maxima: investimentoMaximo,
                        tipo_investidor: tipoInvMapeado
                    }
                });

                for (const nomeSeg of (segmentosInteresse || [])) {
                    let seg = await tx.segmento.findFirst({ where: { nome: nomeSeg } });
                    if (!seg) seg = await tx.segmento.create({ data: { id_segmento: randomUUID(), nome: nomeSeg } });
                    await tx.investidor_segmento.create({
                        data: { id_investidor, id_segmento: seg.id_segmento }
                    });
                }

                for (const est of (estagiosPreferidos || [])) {
                    await tx.investidor_estagio.create({
                        data: { id_investidor, estagio: mapearEstagioInvestidor(est) }
                    });
                }
            }

            return usuario;
        });

        const token = jwt.sign(
            { id: novoUsuario.id_usuario, tipo: novoUsuario.tipo_usuario },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        const perfilRetorno: Record<string, unknown> = {
            id: novoUsuario.id_usuario,
            nome: novoUsuario.nome,
            email: novoUsuario.email,
            papel: novoUsuario.tipo_usuario,
            plano: novoUsuario.plano || 'basico',
            foto: novoUsuario.foto_url || undefined,
            token
        };

        if (papel === 'startup') {
            Object.assign(perfilRetorno, {
                localizacao,
                uf: ufNormalizada || '',
                descricao,
                segmento,
                estagio,
                composicaoEquipe,
                mercado,
                modeloNegocio,
                apoioBuscado: apoioNormalizado || '',
                valorInvestimento: Number(valorInvestimento),
                participacaoOferecida: Number(participacaoOferecida),
                video_pitch_url,
                documento_canvas_url
            });
        } else if (papel === 'investidor') {
            Object.assign(perfilRetorno, {
                localizacao,
                uf: ufNormalizada || '',
                tese,
                tipoInvestidor: tipoInvMapeado,
                alcanceGeografico: alcanceGeografico || 'nacional',
                modelosInteresse: modelosNormalizados || '',
                tipoAtuacao: atuacaoNormalizada || '',
                equityMinimo:
                    equityMinimo !== undefined && equityMinimo !== '' && equityMinimo !== null
                        ? Number(equityMinimo)
                        : undefined,
                equityMaximo:
                    equityMaximo !== undefined && equityMaximo !== '' && equityMaximo !== null
                        ? Number(equityMaximo)
                        : undefined,
                segmentosInteresse: segmentosInteresse || [],
                estagiosPreferidos: estagiosPreferidos || [],
                investimentoMinimo: Number(investimentoMinimo),
                investimentoMaximo: Number(investimentoMaximo)
            });
        }

        return res.status(201).json(perfilRetorno);
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            return res.status(409).json({ error: 'E-mail já cadastrado.' });
        }
        console.error('Erro no cadastro:', error);
        return res.status(500).json({ error: 'Erro interno ao processar o cadastro.' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
        }

        const usuario = await prisma.usuario.findUnique({
            where: { email: email.toLowerCase().trim() },
            include: {
                startup: { include: { startup_segmento: { include: { segmento: true } } } },
                investidor: true
            }
        });

        if (!usuario) {
            return res.status(404).json({ error: 'Usuário não encontrado.' });
        }

        // 4. Bloqueio de contas inativas ou suspensas conforme Termos de Uso
        if (usuario.status && usuario.status !== 'ativo') {
            return res.status(403).json({
                error: 'Esta conta encontra-se inativa ou suspensa. Entre em contato com o suporte.'
            });
        }

        const validPassword = await bcrypt.compare(senha, usuario.senha_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Senha incorreta.' });
        }

        const token = jwt.sign(
            { id: usuario.id_usuario, tipo: usuario.tipo_usuario },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        const perfilBase: Record<string, unknown> = {
            id: usuario.id_usuario,
            nome: usuario.nome,
            email: usuario.email,
            papel: usuario.tipo_usuario,
            plano: usuario.plano || 'basico',
            foto: usuario.foto_url || undefined,
            token,
        };

        if (usuario.tipo_usuario === 'startup' && usuario.startup) {
            const segPrincipal =
                usuario.startup.startup_segmento.find((ss) => ss.principal) ||
                usuario.startup.startup_segmento[0];

            Object.assign(perfilBase, {
                localizacao: usuario.startup.cidade || '',
                uf: usuario.startup.uf || '',
                descricao: usuario.startup.descricao || '',
                segmento: segPrincipal ? segPrincipal.segmento.nome : 'Outro',
                estagio: desmapearEstagioStartup(usuario.startup.estagio),
                valorInvestimento: Number(usuario.startup.investimento_pretendido),
                composicaoEquipe: usuario.startup.composicao_equipe || '',
                mercado: usuario.startup.mercado || '',
                modeloNegocio: usuario.startup.modelo_negocio || '',
                apoioBuscado: usuario.startup.apoio_buscado || '',
                participacaoOferecida: Number(usuario.startup.participacao_oferecida),
                video_pitch_url: usuario.startup.video_pitch_url,
                documento_canvas_url: usuario.startup.documento_canvas_url
            });
        } else if (usuario.tipo_usuario === 'investidor' && usuario.investidor) {
            const relSegmentos = await prisma.investidor_segmento.findMany({
                where: { id_investidor: usuario.investidor.id_investidor },
                include: { segmento: true }
            });
            const arraySegmentos = relSegmentos.map((rel) => rel.segmento.nome);

            const relEstagios = await prisma.investidor_estagio.findMany({
                where: { id_investidor: usuario.investidor.id_investidor }
            });
            const arrayEstagios = relEstagios.map((r) => desmapearEstagioInvestidor(r.estagio));

            Object.assign(perfilBase, {
                localizacao: usuario.investidor.cidade || '',
                uf: usuario.investidor.uf || '',
                tese: usuario.investidor.tese_investimento || '',
                tipoInvestidor: usuario.investidor.tipo_investidor,
                alcanceGeografico: usuario.investidor.alcance_geografico || 'nacional',
                modelosInteresse: usuario.investidor.modelos_interesse || '',
                tipoAtuacao: usuario.investidor.tipo_atuacao || '',
                equityMinimo:
                    usuario.investidor.equity_minimo !== null
                        ? Number(usuario.investidor.equity_minimo)
                        : undefined,
                equityMaximo:
                    usuario.investidor.equity_maximo !== null
                        ? Number(usuario.investidor.equity_maximo)
                        : undefined,
                investimentoMinimo: Number(usuario.investidor.faixa_minima),
                investimentoMaximo: Number(usuario.investidor.faixa_maxima),
                segmentosInteresse: arraySegmentos,
                estagiosPreferidos: arrayEstagios
            });
        }

        return res.json(perfilBase);
    } catch (error) {
        console.error('Erro no login:', error);
        return res.status(500).json({ error: 'Erro ao fazer login' });
    }
};