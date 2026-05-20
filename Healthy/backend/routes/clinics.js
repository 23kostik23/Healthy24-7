const express = require('express');
const router = express.Router();
const pool = require('../db');

// Отримати всі клініки
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM Clinics ORDER BY Name ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при отриманні клінік');
    }
});

// Отримати клініку конкретного лікаря (для форми в кабінеті)
router.get('/doctor/:doctorId', async (req, res) => {
    const { doctorId } = req.params;
    try {
        const result = await pool.query(
            `SELECT c.* FROM Clinics c
             JOIN Doctors d ON c.ClinicID = d.ClinicID
             WHERE d.DoctorID = $1`,
            [doctorId]
        );
        if (result.rows.length === 0) return res.json(null);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка при отриманні клініки лікаря');
    }
});

router.get('/:clinicId', async (req, res) => {
    const { clinicId } = req.params;
    try {
        const clinicResult = await pool.query('SELECT * FROM Clinics WHERE ClinicID = $1', [clinicId]);
        if (clinicResult.rows.length === 0) {
            return res.status(404).json({ error: 'Клініку не знайдено' });
        }

        // ЗАПИТ ДЛЯ ЛІКАРІВ КЛІНІКИ
        const doctorsResult = await pool.query(
            `SELECT d.doctorid, d.specialization, u.fullname 
             FROM Doctors d
             JOIN Users u ON d.doctorid = u.userid
             WHERE d.clinicid = $1`,
            [clinicId]
        );

        res.json({
            clinic: clinicResult.rows[0],
            doctors: doctorsResult.rows // ОБОВ'ЯЗКОВО переконайся, що це поле є в JSON
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера');
    }
});

// Створити клініку
router.post('/', async (req, res) => {
    const { name, address, city, latitude, longitude, description, doctorId } = req.body;
    try {
        await pool.query('BEGIN');
        const newClinic = await pool.query(
            `INSERT INTO Clinics (Name, Address, City, Latitude, Longitude, Description) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [name, address, city, latitude, longitude, description]
        );
        const newClinicId = newClinic.rows[0].clinicid;
        await pool.query(
            'UPDATE Doctors SET clinicid = $1 WHERE doctorid = $2',
            [newClinicId, doctorId]
        );
        await pool.query('COMMIT');
        res.status(201).json({ message: 'Клініку створено!', clinic: newClinic.rows[0] });
    } catch (err) {
        await pool.query('ROLLBACK');
        console.error(err.message);
        res.status(500).send('Помилка при створенні клініки');
    }
});

// Оновити клініку
router.put('/:clinicId', async (req, res) => {
    const { clinicId } = req.params;
    const { name, address, city, latitude, longitude, description } = req.body;
    try {
        const updatedClinic = await pool.query(
            `UPDATE Clinics 
             SET Name = $1, Address = $2, City = $3, Latitude = $4, Longitude = $5, Description = $6 
             WHERE ClinicID = $7 RETURNING *`,
            [name, address, city, latitude, longitude, description, clinicId]
        );
        res.json({ message: 'Дані клініки оновлено!', clinic: updatedClinic.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка при оновленні клініки');
    }
});

module.exports = router;