const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/slots/:doctorId', async (req, res) => {
    const { doctorId } = req.params;
    const { date } = req.query; 

    if (!date) {
        return res.status(400).json({ error: 'Необхідно вказати дату (параметр date)' });
    }

    try {
        const targetDate = new Date(date);
        const dayOfWeek = targetDate.getDay();

        const scheduleResult = await pool.query(
            'SELECT starttime, endtime FROM schedule WHERE doctorid = $1 AND dayofweek = $2',
            [doctorId, dayOfWeek]
        );

        if (scheduleResult.rows.length === 0) {
            return res.json([]); 
        }

        const { starttime, endtime } = scheduleResult.rows[0];

        const bookedResult = await pool.query(
            `SELECT appointmentdate FROM appointments 
             WHERE doctorid = $1 AND status != 2 
             AND appointmentdate::date = $2::date`,
            [doctorId, date]
        );

        const bookedSlots = bookedResult.rows.map(row => {
            const d = new Date(row.appointmentdate);
            return d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
        });

        const slots = [];
        let current = new Date(`${date}T${starttime}`);
        const end = new Date(`${date}T${endtime}`);
        const now = new Date();

        while (current < end) {
            const timeString = current.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

            const isBooked = bookedSlots.includes(timeString);
            
            let isPast = false;
            if (targetDate.toDateString() === now.toDateString()) {
                isPast = current <= now;
            }

            if (!isBooked && !isPast) {
                slots.push(timeString);
            }

            current.setMinutes(current.getMinutes() + 30);
        }

        res.json(slots);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при генерації слотів');
    }
});

router.post('/book', async (req, res) => {
    const { patientId, doctorId, serviceId, date, time } = req.body;

    try {
        const appointmentDate = `${date}T${time}:00`;

        const newAppointment = await pool.query(
            `INSERT INTO appointments (patientid, doctorid, serviceid, appointmentdate, status) 
             VALUES ($1, $2, $3, $4, 0) RETURNING *`,
            [patientId, doctorId, serviceId, appointmentDate]
        );

        res.status(201).json({ message: 'Запис успішно створено!', appointment: newAppointment.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при бронюванні');
    }
});

router.post('/schedule', async (req, res) => {
    const { doctorId, dayOfWeek, startTime, endTime } = req.body;

    try {
        const checkExist = await pool.query(
            'SELECT * FROM schedule WHERE doctorid = $1 AND dayofweek = $2',
            [doctorId, dayOfWeek]
        );

        if (checkExist.rows.length > 0) {
            const updatedSchedule = await pool.query(
                `UPDATE schedule SET starttime = $3, endtime = $4 WHERE doctorid = $1 AND dayofweek = $2 RETURNING *`,
                [doctorId, dayOfWeek, startTime, endTime]
            );
            return res.json({ message: 'Розклад успішно оновлено!', schedule: updatedSchedule.rows[0] });
        }

        const newSchedule = await pool.query(
            `INSERT INTO schedule (doctorid, dayofweek, starttime, endtime) VALUES ($1, $2, $3, $4) RETURNING *`,
            [doctorId, dayOfWeek, startTime, endTime]
        );

        res.status(201).json({ message: 'Графік роботи успішно додано!', schedule: newSchedule.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при збереженні графіка');
    }
});

router.get('/doctor/:doctorId', async (req, res) => {
    const { doctorId } = req.params;
    try {
        const result = await pool.query(
            `SELECT 
                a.appointmentid, 
                a.appointmentdate, 
                a.oldappointmentdate, 
                a.status, 
                u.fullname AS patientname
             FROM appointments a 
             JOIN users u ON a.patientid = u.userid
             WHERE a.doctorid = $1 
             ORDER BY a.appointmentdate DESC`,
            [doctorId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка при отриманні прийомів лікаря');
    }
});

router.get('/patient/:patientId', async (req, res) => {
    const { patientId } = req.params;
    try {
        const result = await pool.query(
            `SELECT 
                a.appointmentid, 
                a.doctorid, 
                a.appointmentdate, 
                a.oldappointmentdate, 
                a.status, 
                u.fullname AS doctorname, 
                d.specialization
             FROM appointments a
             JOIN doctors d ON a.doctorid = d.doctorid
             JOIN users u ON d.doctorid = u.userid
             WHERE a.patientid = $1
             ORDER BY a.appointmentdate DESC`,
            [patientId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка при отриманні записів пацієнта');
    }
});

router.put('/cancel/:appointmentId', async (req, res) => {
    const { appointmentId } = req.params;

    try {
        await pool.query(
            'UPDATE appointments SET status = 2 WHERE appointmentid = $1',
            [appointmentId]
        );
        res.json({ message: 'Прийом успішно скасовано лікарем!' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при скасуванні прийому');
    }
});

router.put('/reschedule/:appointmentId', async (req, res) => {
    const { appointmentId } = req.params;
    const { newDate, newTime } = req.body; 
    try {
        const newAppointmentDate = `${newDate}T${newTime}:00`;

        const appResult = await pool.query(
            'SELECT appointmentdate FROM appointments WHERE appointmentid = $1',
            [appointmentId]
        );

        if (appResult.rows.length === 0) {
            return res.status(404).json({ error: 'Прийом не знайдено' });
        }

        const currentFullDate = appResult.rows[0].appointmentdate;

        await pool.query(
            `UPDATE appointments 
             SET appointmentdate = $1, oldappointmentdate = $2 
             WHERE appointmentid = $3`,
            [newAppointmentDate, currentFullDate, appointmentId]
        );

        res.json({ message: 'Час прийому успішно змінено лікарем!' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Помилка сервера при перенесенні прийому');
    }
});

module.exports = router;