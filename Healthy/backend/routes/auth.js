const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');

router.post('/register', async (req, res) => {
    const { email, password, fullName, phone, role, clinicId, specialization, biography } = req.body;

    try {
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: 'Користувач з таким Email вже існує' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await pool.query('BEGIN');

        const newUser = await pool.query(
            'INSERT INTO users (email, passwordhash, fullname, phone, role) VALUES ($1, $2, $3, $4, $5) RETURNING userid, email, fullname, role',
            [email, passwordHash, fullName, phone, parseInt(role)]
        );

        const userId = newUser.rows[0].userid; 

        if (parseInt(role) === 1) {
            await pool.query(
                'INSERT INTO doctors (doctorid, clinicid, specialization, biography) VALUES ($1, $2, $3, $4)',
                [userId, clinicId || null, specialization || '', biography || '']
            );
        }

        await pool.query('COMMIT');

        // Створюємо JWT Токен
        const token = jwt.sign(
            { id: userId, role: newUser.rows[0].role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({ 
            token, 
            user: {
                id: newUser.rows[0].userid,
                email: newUser.rows[0].email,
                fullName: newUser.rows[0].fullname,
                role: newUser.rows[0].role
            } 
        });

    } catch (err) {
        await pool.query('ROLLBACK');
        console.error(err.message);
        res.status(500).send('Помилка сервера при реєстрації');
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) {
            return res.status(400).json({ message: 'Невірний Email або пароль' });
        }

        const isMatch = await bcrypt.compare(password, user.rows[0].passwordhash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Невірний Email або пароль' });
        }

        const token = jwt.sign(
            { id: user.rows[0].userid, role: user.rows[0].role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.rows[0].userid,
                email: user.rows[0].email,
                fullName: user.rows[0].fullname,
                role: user.rows[0].role
            }
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при вході');
    }
});

module.exports = router;