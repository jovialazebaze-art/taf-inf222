const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Blog API',
            version: '1.0.0',
            description: 'API pour la gestion d\'articles de blog',
            contact: {
                name: 'Votre Nom',
                email: 'votre.email@universite.com'
            }
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Serveur de développement'
            }
        ],
        components: {
            schemas: {
                Article: {
                    type: 'object',
                    required: ['titre', 'contenu', 'auteur'],
                    properties: {
                        id: {
                            type: 'integer',
                            example: 1
                        },
                        titre: {
                            type: 'string',
                            example: 'Introduction à Node.js'
                        },
                        contenu: {
                            type: 'string',
                            example: 'Node.js est un environnement...'
                        },
                        auteur: {
                            type: 'string',
                            example: 'John Doe'
                        },
                        date: {
                            type: 'string',
                            format: 'date-time'
                        },
                        categorie: {
                            type: 'string',
                            example: 'Technologie'
                        },
                        tags: {
                            type: 'array',
                            items: {
                                type: 'string'
                            },
                            example: ['nodejs', 'javascript']
                        }
                    }
                }
            }
        }
    },
    apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);