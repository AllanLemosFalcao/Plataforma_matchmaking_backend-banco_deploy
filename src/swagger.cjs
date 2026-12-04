const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0' });

const doc = {
  info: {
    title: 'caisUp API',
    version: '1.0.0',
    description: 'Documentação da API REST da plataforma de matchmaking caisUp (Startups e Investidores).'
  },
  // Usar '/api' relativo faz o Swagger funcionar tanto em localhost quanto no domínio HTTPS do Render
  servers: [
    {
      url: '/api',
      description: 'Servidor da API'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  }
};

const outputFile = './src/swagger-output.json';
const routes = ['./src/routes/index.ts'];

swaggerAutogen(outputFile, routes, doc);