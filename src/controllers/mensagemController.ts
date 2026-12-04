import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuthRequest } from '../middlewares/authMiddleware';

const prisma = new PrismaClient();

export async function verificarParticipacaoMatch(matchId: string, usuarioId: string) {
    const match = await prisma.match_conexao.findUnique({
        where: { id_match: matchId },
        include: {
            startup: { select: { id_usuario: true } },
            investidor: { select: { id_usuario: true } }
        }
    });

    if (!match) {
        return { existe: false, autorizado: false, match: null };
    }

    const participantes = [match.startup.id_usuario, match.investidor.id_usuario];
    const autorizado = match.status === 'ativo' && participantes.includes(usuarioId);

    return { existe: true, autorizado, match };
}

export const listarMensagens = async (req: AuthRequest, res: Response) => {
    try {
        const usuarioId = req.usuarioId;
        if (!usuarioId) {
            return res.status(401).json({ error: 'Não autorizado.' });
        }

        const rawMatchId = req.params.matchId;
        const matchId = Array.isArray(rawMatchId) ? rawMatchId[0] : rawMatchId;
        if (!matchId) {
            return res.status(400).json({ error: 'matchId é obrigatório.' });
        }

        const { existe, autorizado } = await verificarParticipacaoMatch(matchId, usuarioId);

        if (!existe) {
            return res.status(404).json({ error: 'Match não encontrado.' });
        }

        if (!autorizado) {
            return res.status(403).json({ error: 'Acesso negado: você não participa desta conversa.' });
        }

        const conversa = await prisma.conversa.findFirst({
            where: { id_match: matchId }
        });

        if (!conversa) {
            return res.json([]);
        }

        const mensagens = await prisma.mensagem.findMany({
            where: { id_conversa: conversa.id_conversa },
            orderBy: { enviada_em: 'asc' }
        });

        const formatadas = mensagens.map((m) => ({
            id: m.id_mensagem,
            matchId,
            autorId: m.id_remetente_usuario,
            texto: m.conteudo,
            enviadaEm: (m.enviada_em || new Date()).toISOString()
        }));

        return res.json(formatadas);
    } catch (error) {
        console.error('Erro ao listar mensagens:', error);
        return res.status(500).json({ error: 'Erro interno ao listar mensagens.' });
    }
};

export const enviarMensagem = async (req: AuthRequest, res: Response) => {
    try {
        const usuarioId = req.usuarioId;
        if (!usuarioId) {
            return res.status(401).json({ error: 'Não autorizado.' });
        }

        const { matchId, texto } = req.body as { matchId?: string; texto?: string };

        if (!matchId || !texto || !texto.trim()) {
            return res.status(400).json({ error: 'matchId e texto são obrigatórios.' });
        }

        const { existe, autorizado } = await verificarParticipacaoMatch(matchId, usuarioId);

        if (!existe) {
            return res.status(404).json({ error: 'Match não encontrado.' });
        }

        if (!autorizado) {
            return res.status(403).json({ error: 'Acesso negado: você não pode enviar mensagens neste match.' });
        }

        let conversa = await prisma.conversa.findFirst({
            where: { id_match: matchId }
        });

        if (!conversa) {
            conversa = await prisma.conversa.create({
                data: {
                    id_conversa: randomUUID(),
                    match_conexao: { connect: { id_match: matchId } }
                }
            });
        }

        const novaMensagem = await prisma.mensagem.create({
            data: {
                id_mensagem: randomUUID(),
                id_conversa: conversa.id_conversa,
                id_remetente_usuario: usuarioId,
                conteudo: texto.trim()
            }
        });

        const payload = {
            id: novaMensagem.id_mensagem,
            matchId,
            autorId: novaMensagem.id_remetente_usuario,
            texto: novaMensagem.conteudo,
            enviadaEm: (novaMensagem.enviada_em || new Date()).toISOString()
        };

        const io = req.app.get('io');
        if (io) {
            io.to(matchId).emit('nova_mensagem', payload);
        }

        return res.status(201).json(payload);
    } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
        return res.status(500).json({ error: 'Erro interno ao enviar mensagem.' });
    }
};