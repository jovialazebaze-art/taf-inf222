const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const articleRoutes = require('./routes/articleRoutes');
const errorHandler = require('./middleware/errorHandler');

// Swagger
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Swagger documentation - CORRIGÉ
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));  // ✅ serve, pas server

// Route racine
app.get('/', (req, res) => {
    res.json({
        name: 'Blog API',
        version: '1.0.0',
        description: 'API REST pour la gestion d\'articles de blog',
        endpoints: {
            health: 'GET /health',
            documentation: 'GET /api-docs',
            articles: 'GET /api/articles',
            createArticle: 'POST /api/articles',
            getArticle: 'GET /api/articles/:id',
            updateArticle: 'PUT /api/articles/:id',
            deleteArticle: 'DELETE /api/articles/:id',
            search: 'GET /api/articles/search?query='
        }
    });
});

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'API fonctionnelle',
        timestamp: new Date().toISOString()
    });
});

// Routes API
app.use('/api/articles', articleRoutes);

// Gestionnaire d'erreurs
app.use(errorHandler);

module.exports = app;