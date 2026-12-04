import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuthRequest } from '../middlewares/authMiddleware';

const prisma = new PrismaClient();
const VERSAO_ATUAL_TERMOS = 'v1.0';

// 1. Consulta o histórico de consentimentos (Auditoria LGPD)
export const listarConsentimentos = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.usuarioId) return res.status(401).json({ error: 'Não autorizado' });

        const registros = await prisma.consentimento_lgpd.findMany({
            where: { id_usuario: req.usuarioId },
            orderBy: { data_registro: 'desc' }
        });

        return res.json(registros);
    } catch (error) {
        console.error('Erro ao listar consentimentos:', error);
        return res.status(500).json({ error: 'Erro interno ao consultar consentimentos.' });
    }
};

// 2. Portabilidade / Acesso aos dados pessoais (Art. 18, II e V da LGPD)
export const exportarDadosTitular = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.usuarioId) return res.status(401).json({ error: 'Não autorizado' });

        const dados = await prisma.usuario.findUnique({
            where: { id_usuario: req.usuarioId },
            select: {
                id_usuario: true,
                nome: true,
                email: true,
                tipo_usuario: true,
                plano: true,
                status: true,
                criado_em: true,
                consentimento_lgpd: true,
                startup: {
                    include: {
                        startup_segmento: { include: { segmento: true } }
                    }
                },
                investidor: {
                    include: {
                        investidor_segmento: { include: { segmento: true } },
                        investidor_estagio: true
                    }
                },
                mensagem: {
                    select: {
                        id_mensagem: true,
                        id_conversa: true,
                        conteudo: true,
                        enviada_em: true
                    }
                }
            }
        });

        if (!dados) return res.status(404).json({ error: 'Usuário não encontrado.' });

        return res.json({
            exportado_em: new Date().toISOString(),
            controlador: 'Plataforma caisUp',
            base_legal: 'Consentimento do Titular e Execução de Contrato (Lei nº 13.709/2018)',
            titular: dados
        });
    } catch (error) {
        console.error('Erro ao exportar dados LGPD:', error);
        return res.status(500).json({ error: 'Erro interno ao gerar relatório de dados.' });
    }
};

// 3. Revogação de consentimento com trilha de auditoria e inativação da conta (Art. 18, IX)
export const revogarConsentimento = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.usuarioId) return res.status(401).json({ error: 'Não autorizado' });

        await prisma.$transaction(async (tx) => {
            await tx.consentimento_lgpd.createMany({
                data: [
                    {
                        id_consentimento: randomUUID(),
                        id_usuario: req.usuarioId!,
                        tipo_consentimento: 'termos_de_uso',
                        versao_termo: VERSAO_ATUAL_TERMOS,
                        aceite: false
                    },
                    {
                        id_consentimento: randomUUID(),
                        id_usuario: req.usuarioId!,
                        tipo_consentimento: 'politica_privacidade',
                        versao_termo: VERSAO_ATUAL_TERMOS,
                        aceite: false
                    }
                ]
            });

            await tx.usuario.update({
                where: { id_usuario: req.usuarioId! },
                data: { status: 'inativo' }
            });
        });

        return res.json({
            message: 'Consentimento revogado e conta inativada conforme Art. 18, IX da LGPD.'
        });
    } catch (error) {
        console.error('Erro ao revogar consentimento:', error);
        return res.status(500).json({ error: 'Erro interno ao revogar consentimento.' });
    }
};

// 4. Eliminação definitiva dos dados pessoais (Art. 18, VI da LGPD)
export const excluirContaDefinitiva = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.usuarioId) return res.status(401).json({ error: 'Não autorizado' });

        // O schema.prisma possui onDelete: Cascade para startup, investidor,
        // consentimento_lgpd e mensagem, removendo todos os registros vinculados.
        await prisma.usuario.delete({
            where: { id_usuario: req.usuarioId }
        });

        return res.json({
            message: 'Conta e todos os dados pessoais associados foram excluídos permanentemente.'
        });
    } catch (error) {
        console.error('Erro ao excluir conta:', error);
        return res.status(500).json({ error: 'Erro interno ao excluir conta.' });
    }
};