const express = require('express');
const cors = require('cors');
const pool = require('./db');
const clinicRoutes = require('./routes/clinics');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/clinics', clinicRoutes);
app.use('/api/services', require('./routes/services'));
app.use('/api/reviews', require('./routes/reviews'));

app.get('/api/test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ message: 'База даних успішно підключена!', time: result.rows[0].now });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка підключення к БД');
    }
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Сервер запущен на http://0.0.0.0:${PORT}`);
});