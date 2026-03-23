const Joi = require('joi');

const articleSchema = Joi.object({
    titre: Joi.string().min(3).max(200).required().messages({
        'string.empty': 'Le titre est obligatoire',
        'string.min': 'Le titre doit avoir au moins 3 caractères'
    }),
    contenu: Joi.string().min(10).required(),
    auteur: Joi.string().min(2).max(100).required(),
    categorie: Joi.string().max(50).optional(),
    tags: Joi.array().items(Joi.string()).optional()
});

exports.validateArticle = (req, res, next) => {
    const { error } = articleSchema.validate(req.body);
    
    if (error) {
        return res.status(400).json({
            success: false,
            error: error.details[0].message
        });
    }
    
    next();
};