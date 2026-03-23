const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/config/database');
const Article = require('../src/models/Article');

beforeAll(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe('API Articles - Tests CRUD', () => {
    
    test('POST /api/articles - Créer un article', async () => {
        const articleData = {
            titre: 'Article de test',
            contenu: 'Ceci est un contenu de test avec au moins 10 caractères',
            auteur: 'Testeur',
            categorie: 'Test',
            tags: ['test', 'api']
        };
        
        const response = await request(app)
            .post('/api/articles')
            .send(articleData)
            .expect(201);
        
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('id');
        expect(response.body.data.titre).toBe(articleData.titre);
    });
    
    test('GET /api/articles - Récupérer tous les articles', async () => {
        const response = await request(app)
            .get('/api/articles')
            .expect(200);
        
        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data.articles)).toBe(true);
        expect(response.body.data.total).toBeGreaterThan(0);
    });
    
    test('GET /api/articles/:id - Récupérer un article', async () => {
        // Créer d'abord un article
        const createResponse = await request(app)
            .post('/api/articles')
            .send({
                titre: 'Article unique',
                contenu: 'Contenu de l\'article unique avec assez de caractères',
                auteur: 'Auteur unique'
            });
        
        const articleId = createResponse.body.data.id;
        
        const getResponse = await request(app)
            .get(`/api/articles/${articleId}`)
            .expect(200);
        
        expect(getResponse.body.success).toBe(true);
        expect(getResponse.body.data.id).toBe(articleId);
    });
    
    test('PUT /api/articles/:id - Modifier un article', async () => {
        // Créer un article
        const createResponse = await request(app)
            .post('/api/articles')
            .send({
                titre: 'Article à modifier',
                contenu: 'Contenu original avec assez de caractères',
                auteur: 'Auteur original'
            });
        
        const articleId = createResponse.body.data.id;
        
        const updateResponse = await request(app)
            .put(`/api/articles/${articleId}`)
            .send({
                titre: 'Titre modifié',
                categorie: 'Nouvelle catégorie'
            })
            .expect(200);
        
        expect(updateResponse.body.success).toBe(true);
        expect(updateResponse.body.data.titre).toBe('Titre modifié');
    });
    
    test('DELETE /api/articles/:id - Supprimer un article', async () => {
        // Créer un article
        const createResponse = await request(app)
            .post('/api/articles')
            .send({
                titre: 'Article à supprimer',
                contenu: 'Contenu de l\'article à supprimer avec assez de caractères',
                auteur: 'Auteur'
            });
        
        const articleId = createResponse.body.data.id;
        
        const deleteResponse = await request(app)
            .delete(`/api/articles/${articleId}`)
            .expect(200);
        
        expect(deleteResponse.body.success).toBe(true);
        
        // Vérifier que l'article n'existe plus
        await request(app)
            .get(`/api/articles/${articleId}`)
            .expect(404);
    });
    
    test('GET /api/articles/search?query= - Rechercher', async () => {
        // Créer un article avec des mots spécifiques
        await request(app)
            .post('/api/articles')
            .send({
                titre: 'Recherche JavaScript',
                contenu: 'Cet article parle de JavaScript et Node.js',
                auteur: 'Test'
            });
        
        const searchResponse = await request(app)
            .get('/api/articles/search?query=JavaScript')
            .expect(200);
        
        expect(searchResponse.body.success).toBe(true);
        expect(searchResponse.body.data.count).toBeGreaterThan(0);
        expect(searchResponse.body.data.articles[0].titre).toContain('JavaScript');
    });
    
    test('POST /api/articles - Validation des données', async () => {
        // Test avec titre trop court
        const invalidData = {
            titre: 'Ab',
            contenu: 'Contenu valide avec assez de caractères',
            auteur: 'Auteur'
        };
        
        const response = await request(app)
            .post('/api/articles')
            .send(invalidData)
            .expect(400);
        
        expect(response.body.success).toBe(false);
        expect(response.body.error).toBeDefined();
    });
});