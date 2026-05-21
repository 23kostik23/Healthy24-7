const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/doctor/:doctorId', async (req, res) => {
    try {
        const { doctorId } = req.params;
        const result = await pool.query(
            'SELECT * FROM Services WHERE DoctorID = $1',
            [doctorId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Ошибка при получении услуг:', err);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { doctorId, name, duration, price } = req.body;
        const priceValue = price ? parseFloat(price) : null;

        const result = await pool.query(
            'INSERT INTO Services (DoctorID, Name, Duration, Price) VALUES ($1, $2, $3, $4) RETURNING *',
            [doctorId, name, duration, priceValue]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Ошибка добавления услуги:', err);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, duration, price } = req.body;
        const priceValue = price ? parseFloat(price) : null;

        const result = await pool.query(
            'UPDATE Services SET Name = $1, Duration = $2, Price = $3 WHERE ServiceID = $4 RETURNING *',
            [name, duration, priceValue, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Услуга не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Ошибка обновления услуги:', err);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM Services WHERE ServiceID = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Услуга не найдена' });
        }
        
        res.json({ message: 'Услуга удалена' });
    } catch (err) {
        console.error('Ошибка удаления услуги:', err);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

module.exports = router;