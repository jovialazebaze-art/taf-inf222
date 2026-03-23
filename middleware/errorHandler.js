module.exports = (err, req, res, next) => {
    console.error(err.stack);
    
    // Erreur Sequelize
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            success: false,
            error: err.errors.map(e => e.message)
        });
    }
    
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Erreur interne du serveur'
    });
};