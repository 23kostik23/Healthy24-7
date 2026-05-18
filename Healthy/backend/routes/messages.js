const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/:appointmentId', async (req, res) => {
    const { appointmentId } = req.params;

    try {
        const result = await pool.query(
            'SELECT * FROM messages WHERE appointmentid = $1 ORDER BY sentat ASC',
            [appointmentId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при завантаженні чату');
    }
});

router.post('/send', async (req, res) => {
    const { appointmentId, senderId, content } = req.body;

    try {
        const newMessage = await pool.query(
            `INSERT INTO messages (appointmentid, senderid, content) 
             VALUES ($1, $2, $3) RETURNING *`,
            [appointmentId, senderId, content]
        );
        res.status(201).json(newMessage.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при відправці повідомлення');
    }
});

module.exports = router;