import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import swaggerUi from 'swagger-ui-express';
import { Server } from 'socket.io';
import routes from './routes';
import { verificarParticipacaoMatch } from './controllers/mensagemController';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error('Variável de ambiente JWT_SECRET não definida.');
}

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ['GET', 'POST']
    }
});

app.set('io', io);
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Documentação Swagger UI (acessível em /api-docs)
const swaggerPath = path.resolve(process.cwd(), 'src/swagger-output.json');
if (fs.existsSync(swaggerPath)) {
    const swaggerDocument = JSON.parse(fs.readFileSync(swaggerPath, 'utf-8'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

app.use('/api', routes);

// Middleware de autenticação do Socket.IO (bloqueia conexões sem JWT válido)
io.use((socket, next) => {
    try {
        const authHeader = socket.handshake.headers.authorization;
        const tokenHandshake = socket.handshake.auth?.token as string | undefined;
        const token =
            tokenHandshake ||
            (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined);

        if (!token) {
            return next(new Error('Token de autenticação ausente no Socket.IO.'));
        }

        const decoded = jwt.verify(token, JWT_SECRET) as { id: string; tipo: string };
        socket.data.usuarioId = decoded.id;
        return next();
    } catch {
        return next(new Error('Token de autenticação inválido ou expirado.'));
    }
});

io.on('connection', (socket) => {
    socket.on('entrar_conversa', async (matchId: string) => {
        try {
            const usuarioId = socket.data.usuarioId as string | undefined;
            if (!usuarioId || !matchId) return;

            const { autorizado } = await verificarParticipacaoMatch(matchId, usuarioId);
            if (!autorizado) {
                socket.emit('erro_conversa', {
                    error: 'Acesso negado: você não participa desta conversa.'
                });
                return;
            }

            socket.join(matchId);
        } catch (error) {
            console.error('Erro ao entrar na sala:', error);
        }
    });

    socket.on('sair_conversa', (matchId: string) => {
        if (matchId) socket.leave(matchId);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});