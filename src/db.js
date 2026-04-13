const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
});

// Comprobar la conexión
pool.connect()
    .then(client => {
        console.log('¡Base de datos PostgreSQL (SRAC) conectada con éxito! 🐘🟢');
        client.release();
    })
    .catch(err => {
        console.error('Error al conectar a PostgreSQL 🔴:', err.stack);
    });

module.exports = pool;