const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/:appointmentId', async (req, res) => {
    const { appointmentId } = req.params;

    try {
        const result = await pool.query(
            `SELECT m.messageid,
                    m.appointmentid,
                    m.senderid,
                    m.content,
                    m.sentat,
                    u.fullname,
                    u.role
             FROM messages m
             JOIN users u ON u.userid = m.senderid
             WHERE m.appointmentid = $1
             ORDER BY m.sentat ASC, m.messageid ASC`,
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
            `WITH inserted AS (
                 INSERT INTO messages (appointmentid, senderid, content)
                 VALUES ($1, $2, $3)
                 RETURNING messageid, appointmentid, senderid, content, sentat
             )
             SELECT i.messageid,
                    i.appointmentid,
                    i.senderid,
                    i.content,
                    i.sentat,
                    u.fullname,
                    u.role
             FROM inserted i
             JOIN users u ON u.userid = i.senderid`,
            [appointmentId, senderId, content]
        );
        res.status(201).json(newMessage.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при відправці повідомлення');
    }
});

module.exports = router;