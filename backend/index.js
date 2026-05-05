require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./models');
const apiRoutes = require('./routes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;

db.sequelize
  .authenticate()
  .then(async () => {
    console.log('Database connection established');
    if (process.env.NODE_ENV !== 'production') {
      await db.sequelize.sync();
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Unable to connect to the database:', err);
    process.exit(1);
  });
