const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const { validateArticle } = require('../middleware/validation');

// Routes
/**
 * @swagger
 * /api/articles:
 *   post:
 *     summary: Créer un nouvel article
 *     tags: [Articles]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titre
 *               - contenu
 *               - auteur
 *             properties:
 *               titre:
 *                 type: string
 *                 example: "Mon premier article"
 *               contenu:
 *                 type: string
 *                 example: "Contenu détaillé de l'article..."
 *               auteur:
 *                 type: string
 *                 example: "John Doe"
 *               categorie:
 *                 type: string
 *                 example: "Technologie"
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["nodejs", "api"]
 *     responses:
 *       201:
 *         description: Article créé avec succès
 *       400:
 *         description: Données invalides
 */
router.post('/', validateArticle, articleController.createArticle);
/**
 * @swagger
 * /api/articles:
 *   get:
 *     summary: Récupérer tous les articles
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: categorie
 *         schema:
 *           type: string
 *         description: Filtrer par catégorie
 *       - in: query
 *         name: auteur
 *         schema:
 *           type: string
 *         description: Filtrer par auteur
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrer par date (YYYY-MM-DD)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Nombre d'articles par page
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *         description: Pagination
 *     responses:
 *       200:
 *         description: Liste des articles
 */
router.get('/', articleController.getAllArticles);
router.get('/search', articleController.searchArticles);
router.get('/:id', articleController.getArticleById);
router.put('/:id', validateArticle, articleController.updateArticle);
router.delete('/:id', articleController.deleteArticle);

module.exports = router;