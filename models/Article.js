const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Article = sequelize.define('Article', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    titre: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'Le titre ne peut pas être vide' },
            len: { args: [3, 200], msg: 'Le titre doit avoir entre 3 et 200 caractères' }
        }
    },
    contenu: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: { msg: 'Le contenu ne peut pas être vide' },
            len: { args: [10, 5000], msg: 'Le contenu doit avoir au moins 10 caractères' }
        }
    },
    auteur: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'L\'auteur ne peut pas être vide' }
        }
    },
    date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    categorie: {
        type: DataTypes.STRING(50),
        defaultValue: 'Non catégorisé'
    },
    tags: {
        type: DataTypes.JSON,
        defaultValue: [],
        get() {
            const rawValue = this.getDataValue('tags');
            return rawValue ? JSON.parse(rawValue) : [];
        },
        set(value) {
            this.setDataValue('tags', JSON.stringify(value));
        }
    }
}, {
    tableName: 'articles',
    timestamps: true, // Ajoute createdAt et updatedAt
    underscored: true
});

// Synchroniser la base de données
const syncDatabase = async () => {
    try {
        await sequelize.sync({ alter: true });
        console.log('Base de données synchronisée');
    } catch (error) {
        console.error('Erreur de synchronisation:', error);
    }
};

syncDatabase();

module.exports = Article;