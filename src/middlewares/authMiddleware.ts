import 'dotenv/config';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error('ERRO CRÍTICO: Variável de ambiente JWT_SECRET não definida.');
}

// Estende a interface Request do Express para incluir o id_usuario
export interface AuthRequest extends Request {
    usuarioId?: string;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Formato de token inválido' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as unknown as { id: string };
        req.usuarioId = decoded.id;
        next();
    } catch {
        return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
};