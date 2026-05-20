const express = require('express');
const router = express.Router();
const pool = require('../db');

// 1. Отримати список всіх лікарів (для пошуку на фронтенді)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT 
                d.doctorid AS userid, 
                d.specialization, 
                d.biography, 
                d.clinicid, 
                u.fullname, 
                c.name AS clinicname 
             FROM Doctors d
             JOIN Users u ON d.doctorid = u.userid
             LEFT JOIN Clinics c ON d.clinicid = c.clinicid`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при отриманні списку лікарів');
    }
});

// 2. Збереження або оновлення робочого часу (Таблиця Schedule)
router.post('/schedule', async (req, res) => {
    const { doctorId, dayOfWeek, startTime, endTime } = req.body;
    try {
        // Перевіряємо, чи вже є запис на цей день
        const checkQuery = await pool.query(
            'SELECT * FROM Schedule WHERE DoctorID = $1 AND DayOfWeek = $2',
            [doctorId, dayOfWeek]
        );

        if (checkQuery.rows.length > 0) {
            // Якщо є – оновлюємо час
            await pool.query(
                'UPDATE Schedule SET StartTime = $1, EndTime = $2 WHERE DoctorID = $3 AND DayOfWeek = $4',
                [startTime, endTime, doctorId, dayOfWeek]
            );
        } else {
            // Якщо немає – створюємо новий
            await pool.query(
                'INSERT INTO Schedule (DoctorID, DayOfWeek, StartTime, EndTime) VALUES ($1, $2, $3, $4)',
                [doctorId, dayOfWeek, startTime, endTime]
            );
        }
        res.status(200).json({ message: 'Розклад успішно збережено' });
    } catch (err) {
        console.error('Помилка збереження розкладу:', err.message);
        res.status(500).json({ error: 'Помилка сервера при збереженні розкладу' });
    }
});

// 3. Приєднання лікаря до клініки
router.put('/:id/clinic', async (req, res) => {
    const { id } = req.params;
    const { clinicId } = req.body;
    try {
        await pool.query(
            'UPDATE Doctors SET ClinicID = $1 WHERE DoctorID = $2',
            [clinicId, id]
        );
        res.status(200).json({ message: 'Лікаря успішно прив\'язано до клініки' });
    } catch (err) {
        console.error('Помилка прив\'язки до клініки:', err.message);
        res.status(500).json({ error: 'Помилка сервера при оновленні клініки' });
    }
});

module.exports = router;