const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                u.userid, 
                u.fullname, 
                u.phone, 
                d.specialization, 
                d.biography,
                d.photourl
            FROM users u
            JOIN doctors d ON u.userid = d.doctorid
            WHERE u.role = 1
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при отриманні списку лікарів');
    }
});

module.exports = router;