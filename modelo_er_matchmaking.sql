-- CreateTable
CREATE TABLE `avaliacao_beta` (
    `id_avaliacao` CHAR(36) NOT NULL,
    `id_usuario` CHAR(36) NOT NULL,
    `tipo_usuario_teste` ENUM('startup', 'investidor') NOT NULL,
    `nota_usabilidade` INTEGER NULL,
    `nota_utilidade` INTEGER NULL,
    `comentario` TEXT NULL,
    `criada_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_usuario`(`id_usuario`),
    PRIMARY KEY (`id_avaliacao`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `consentimento_lgpd` (
    `id_consentimento` CHAR(36) NOT NULL,
    `id_usuario` CHAR(36) NOT NULL,
    `tipo_consentimento` VARCHAR(50) NOT NULL,
    `versao_termo` VARCHAR(30) NOT NULL,
    `aceite` BOOLEAN NOT NULL,
    `data_registro` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_usuario`(`id_usuario`),
    PRIMARY KEY (`id_consentimento`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `conversa` (
    `id_conversa` CHAR(36) NOT NULL,
    `id_match` CHAR(36) NOT NULL,
    `status` ENUM('aberta', 'arquivada', 'bloqueada') NULL DEFAULT 'aberta',
    `criada_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `id_match`(`id_match`),
    PRIMARY KEY (`id_conversa`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `interesse` (
    `id_interesse` CHAR(36) NOT NULL,
    `id_startup` CHAR(36) NOT NULL,
    `id_investidor` CHAR(36) NOT NULL,
    `iniciado_por` ENUM('startup', 'investidor') NOT NULL,
    `status` ENUM('pendente', 'aceito', 'recusado') NULL DEFAULT 'pendente',
    `mensagem` TEXT NULL,
    `criado_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_investidor`(`id_investidor`),
    UNIQUE INDEX `id_startup`(`id_startup`, `id_investidor`),
    PRIMARY KEY (`id_interesse`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `investidor` (
    `id_investidor` CHAR(36) NOT NULL,
    `id_usuario` CHAR(36) NOT NULL,
    `tipo_investidor` ENUM('anjo', 'vc', 'corporate', 'outro') NOT NULL,
    `tese_investimento` TEXT NULL,
    `faixa_minima` DECIMAL(15, 2) NULL,
    `faixa_maxima` DECIMAL(15, 2) NULL,
    `cidade` VARCHAR(100) NULL,
    `uf` CHAR(2) NULL,
    `perfil_publico` BOOLEAN NULL DEFAULT true,
    `alcance_geografico` VARCHAR(30) NULL DEFAULT 'nacional',
    `modelos_interesse` VARCHAR(255) NULL,
    `tipo_atuacao` VARCHAR(150) NULL,
    `equity_minimo` DECIMAL(5, 2) NULL,
    `equity_maximo` DECIMAL(5, 2) NULL,

    UNIQUE INDEX `id_usuario`(`id_usuario`),
    PRIMARY KEY (`id_investidor`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `investidor_segmento` (
    `id_investidor` CHAR(36) NOT NULL,
    `id_segmento` CHAR(36) NOT NULL,
    `prioridade` INTEGER NULL DEFAULT 1,
    `criado_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_segmento`(`id_segmento`),
    PRIMARY KEY (`id_investidor`, `id_segmento`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `match_conexao` (
    `id_match` CHAR(36) NOT NULL,
    `id_startup` CHAR(36) NOT NULL,
    `id_investidor` CHAR(36) NOT NULL,
    `score_compatibilidade` DECIMAL(5, 2) NULL,
    `status` ENUM('ativo', 'inativo') NULL DEFAULT 'ativo',
    `origem` ENUM('organico', 'recomendacao_sistema', 'evento') NULL DEFAULT 'organico',
    `data_match` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_investidor`(`id_investidor`),
    INDEX `id_startup`(`id_startup`),
    PRIMARY KEY (`id_match`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `mensagem` (
    `id_mensagem` CHAR(36) NOT NULL,
    `id_conversa` CHAR(36) NOT NULL,
    `id_remetente_usuario` CHAR(36) NOT NULL,
    `conteudo` TEXT NOT NULL,
    `lida_em` TIMESTAMP(0) NULL,
    `enviada_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_conversa`(`id_conversa`),
    INDEX `id_remetente_usuario`(`id_remetente_usuario`),
    PRIMARY KEY (`id_mensagem`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `plano_negocio` (
    `id_plano` CHAR(36) NOT NULL,
    `id_startup` CHAR(36) NOT NULL,
    `versao` INTEGER NULL DEFAULT 1,
    `proposta_valor` TEXT NULL,
    `modelo_receita` TEXT NULL,
    `publico_alvo` TEXT NULL,
    `estrategia_monetizacao` TEXT NULL,
    `atualizado_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_startup`(`id_startup`),
    PRIMARY KEY (`id_plano`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `segmento` (
    `id_segmento` CHAR(36) NOT NULL,
    `nome` VARCHAR(100) NOT NULL,
    `descricao` VARCHAR(255) NULL,

    PRIMARY KEY (`id_segmento`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `startup` (
    `id_startup` CHAR(36) NOT NULL,
    `id_usuario` CHAR(36) NOT NULL,
    `nome_fantasia` VARCHAR(100) NOT NULL,
    `cnpj` VARCHAR(18) NULL,
    `descricao` TEXT NULL,
    `estagio` ENUM('ideacao', 'validacao', 'tracao', 'escala') NOT NULL,
    `investimento_pretendido` DECIMAL(15, 2) NULL,
    `cidade` VARCHAR(100) NULL,
    `uf` CHAR(2) NULL,
    `composicao_equipe` VARCHAR(255) NULL,
    `mercado` VARCHAR(255) NULL,
    `modelo_negocio` VARCHAR(255) NULL,
    `participacao_oferecida` DECIMAL(5, 2) NULL,
    `video_pitch_url` VARCHAR(255) NULL,
    `documento_canvas_url` VARCHAR(255) NULL,
    `apoio_buscado` VARCHAR(150) NULL,

    UNIQUE INDEX `id_usuario`(`id_usuario`),
    PRIMARY KEY (`id_startup`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `startup_segmento` (
    `id_startup` CHAR(36) NOT NULL,
    `id_segmento` CHAR(36) NOT NULL,
    `principal` BOOLEAN NULL DEFAULT false,
    `criado_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_segmento`(`id_segmento`),
    PRIMARY KEY (`id_startup`, `id_segmento`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario` (
    `id_usuario` CHAR(36) NOT NULL,
    `nome` VARCHAR(150) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `senha_hash` VARCHAR(255) NOT NULL,
    `tipo_usuario` ENUM('startup', 'investidor', 'admin') NOT NULL,
    `plano` ENUM('basico', 'premium') NULL DEFAULT 'basico',
    `status` ENUM('ativo', 'inativo', 'suspenso') NULL DEFAULT 'ativo',
    `foto_url` TEXT NULL,
    `criado_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `email`(`email`),
    PRIMARY KEY (`id_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `investidor_estagio` (
    `id_investidor` CHAR(36) NOT NULL,
    `estagio` ENUM('ideacao', 'validacao', 'MVP', 'tracao inicial', 'crescimento / scale') NOT NULL,
    `criado_em` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id_investidor`, `estagio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `avaliacao_beta` ADD CONSTRAINT `avaliacao_beta_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `consentimento_lgpd` ADD CONSTRAINT `consentimento_lgpd_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `conversa` ADD CONSTRAINT `conversa_ibfk_1` FOREIGN KEY (`id_match`) REFERENCES `match_conexao`(`id_match`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `interesse` ADD CONSTRAINT `interesse_ibfk_1` FOREIGN KEY (`id_startup`) REFERENCES `startup`(`id_startup`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `interesse` ADD CONSTRAINT `interesse_ibfk_2` FOREIGN KEY (`id_investidor`) REFERENCES `investidor`(`id_investidor`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `investidor` ADD CONSTRAINT `investidor_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `investidor_segmento` ADD CONSTRAINT `investidor_segmento_ibfk_1` FOREIGN KEY (`id_investidor`) REFERENCES `investidor`(`id_investidor`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `investidor_segmento` ADD CONSTRAINT `investidor_segmento_ibfk_2` FOREIGN KEY (`id_segmento`) REFERENCES `segmento`(`id_segmento`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `match_conexao` ADD CONSTRAINT `match_conexao_ibfk_1` FOREIGN KEY (`id_startup`) REFERENCES `startup`(`id_startup`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `match_conexao` ADD CONSTRAINT `match_conexao_ibfk_2` FOREIGN KEY (`id_investidor`) REFERENCES `investidor`(`id_investidor`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `mensagem` ADD CONSTRAINT `mensagem_ibfk_1` FOREIGN KEY (`id_conversa`) REFERENCES `conversa`(`id_conversa`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `mensagem` ADD CONSTRAINT `mensagem_ibfk_2` FOREIGN KEY (`id_remetente_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `plano_negocio` ADD CONSTRAINT `plano_negocio_ibfk_1` FOREIGN KEY (`id_startup`) REFERENCES `startup`(`id_startup`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `startup` ADD CONSTRAINT `startup_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `startup_segmento` ADD CONSTRAINT `startup_segmento_ibfk_1` FOREIGN KEY (`id_startup`) REFERENCES `startup`(`id_startup`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `startup_segmento` ADD CONSTRAINT `startup_segmento_ibfk_2` FOREIGN KEY (`id_segmento`) REFERENCES `segmento`(`id_segmento`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `investidor_estagio` ADD CONSTRAINT `investidor_estagio_ibfk_1` FOREIGN KEY (`id_investidor`) REFERENCES `investidor`(`id_investidor`) ON DELETE CASCADE ON UPDATE NO ACTION;

