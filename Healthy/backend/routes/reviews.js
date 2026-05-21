const express = require('express');
const router = express.Router();
const pool = require('../db');

// Отримати відгуки лікаря
router.get('/doctor/:doctorId', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT r.*, u.fullname as patientname 
            FROM reviews r 
            JOIN users u ON r.patientid = u.userid 
            WHERE r.doctorid = $1 
            ORDER BY r.createdat DESC
        `, [req.params.doctorId]);
        res.json(result.rows);
    } catch (err) { 
        console.error('Помилка GET /reviews:', err.message);
        res.status(500).send('Помилка сервера'); 
    }
});

// Додати відгук
router.post('/', async (req, res) => {
    console.log("=== НОВИЙ ВІДГУК ===");
    console.log("Дані з React:", req.body);

    const { patientId, doctorId, rating, comment } = req.body;

    if (!patientId || !doctorId) {
        console.error("КРИТИЧНА ПОМИЛКА: Не вистачає ID!");
        console.error(`patientId: ${patientId}, doctorId: ${doctorId}`);
        return res.status(400).json({ error: "Missing ID" });
    }

    try {
        await pool.query(
            'INSERT INTO reviews (patientid, doctorid, rating, comment) VALUES ($1, $2, $3, $4)',
            [patientId, doctorId, rating, comment]
        );
        console.log("Відгук успішно збережено в БД!");
        res.json({ message: 'Відгук додано!' });
    } catch (err) { 
        console.error('Помилка БД при збереженні відгуку:', err.message);
        res.status(500).send('Помилка сервера'); 
    }
});

module.exports = router;