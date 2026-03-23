const { Sequelize } = require('sequelize');

// Configuration SQLite
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite',
    logging: false // Désactiver les logs SQL
});

// Tester la connexion
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connexion à SQLite établie avec succès');
    } catch (error) {
        console.error('Impossible de se connecter à SQLite:', error);
    }
};

testConnection();

module.exports = sequelize;