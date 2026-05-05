const path = require('path');
require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'sqlite';

module.exports = {
  development:
    dialect === 'sqlite'
      ? {
          dialect,
          storage: process.env.DB_STORAGE || path.join(__dirname, '..', 'database.sqlite'),
          logging: false
        }
      : {
          username: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME || 'tasktrack',
          host: process.env.DB_HOST || 'localhost',
          port: process.env.DB_PORT || 5432,
          dialect,
          logging: false
        },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: process.env.DB_DIALECT || 'postgres',
    dialectOptions: process.env.DB_DIALECT === 'postgres' || process.env.DB_DIALECT === 'postgresql' ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    } : undefined
  }
};
