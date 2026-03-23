const { Op } = require('sequelize');
const Article = require('../models/Article');

// 1. Créer un article
exports.createArticle = async (req, res, next) => {
    try {
        const { titre, contenu, auteur, categorie, tags } = req.body;
        
        const article = await Article.create({
            titre,
            contenu,
            auteur,
            categorie: categorie || 'Non catégorisé',
            tags: tags || []
        });
        
        res.status(201).json({
            success: true,
            message: 'Article créé avec succès',
            data: {
                id: article.id,
                titre: article.titre,
                auteur: article.auteur,
                date: article.date
            }
        });
    } catch (error) {
        next(error);
    }
};

// 2. Lire tous les articles (avec filtres)
exports.getAllArticles = async (req, res, next) => {
    try {
        const { categorie, auteur, date, limit = 10, offset = 0 } = req.query;
        
        let whereClause = {};
        if (categorie) whereClause.categorie = categorie;
        if (auteur) whereClause.auteur = auteur;
        if (date) {
            whereClause.date = {
                [Op.between]: [new Date(date), new Date(`${date} 23:59:59`)]
            };
        }
        
        const { count, rows } = await Article.findAndCountAll({
            where: whereClause,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['date', 'DESC']]
        });
        
        res.status(200).json({
            success: true,
            data: {
                total: count,
                limit: parseInt(limit),
                offset: parseInt(offset),
                articles: rows
            }
        });
    } catch (error) {
        next(error);
    }
};

// 3. Lire un article par ID
exports.getArticleById = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const article = await Article.findByPk(id);
        
        if (!article) {
            return res.status(404).json({
                success: false,
                error: 'Article non trouvé'
            });
        }
        
        res.status(200).json({
            success: true,
            data: article
        });
    } catch (error) {
        next(error);
    }
};

// 4. Modifier un article
exports.updateArticle = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { titre, contenu, categorie, tags } = req.body;
        
        const article = await Article.findByPk(id);
        
        if (!article) {
            return res.status(404).json({
                success: false,
                error: 'Article non trouvé'
            });
        }
        
        await article.update({
            titre: titre || article.titre,
            contenu: contenu || article.contenu,
            categorie: categorie || article.categorie,
            tags: tags || article.tags
        });
        
        res.status(200).json({
            success: true,
            message: 'Article mis à jour avec succès',
            data: article
        });
    } catch (error) {
        next(error);
    }
};

// 5. Supprimer un article
exports.deleteArticle = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const article = await Article.findByPk(id);
        
        if (!article) {
            return res.status(404).json({
                success: false,
                error: 'Article non trouvé'
            });
        }
        
        await article.destroy();
        
        res.status(200).json({
            success: true,
            message: 'Article supprimé avec succès',
            data: { deletedId: id }
        });
    } catch (error) {
        next(error);
    }
};

// 6. Rechercher des articles
exports.searchArticles = async (req, res, next) => {
    try {
        const { query } = req.query;
        
        if (!query) {
            return res.status(400).json({
                success: false,
                error: 'Paramètre de recherche requis (query)'
            });
        }
        
        const articles = await Article.findAll({
            where: {
                [Op.or]: [
                    { titre: { [Op.like]: `%${query}%` } },
                    { contenu: { [Op.like]: `%${query}%` } }
                ]
            },
            order: [['date', 'DESC']]
        });
        
        res.status(200).json({
            success: true,
            data: {
                query: query,
                count: articles.length,
                articles: articles
            }
        });
    } catch (error) {
        next(error);
    }
};