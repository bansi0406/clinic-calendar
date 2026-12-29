import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Doctor, Appointment } from './models.js';
import { appointmentSchema } from '../shared/appointmentSchema.js';

const app = express();
app.use(cors());
app.use(express.json());

const fail = (status, message) => Object.assign(new Error(message), { status });

app.get('/doctors', async (req, res) => {
  res.json(await Doctor.find());
});

app.get('/appointments', async (req, res) => {
  res.json(await Appointment.find({ status: 'booked' }).populate('doctor'));
});

// Used for both creating (no id) and rescheduling (with id)
async function saveAppointment(req, res) {
  const parsed = appointmentSchema.safeParse(req.body);
  if (!parsed.success) throw fail(400, parsed.error.issues[0].message);
  const data = parsed.data;
  const { id } = req.params;
  if (!mongoose.isValidObjectId(data.doctor) || (id && !mongoose.isValidObjectId(id))) {
    throw fail(400, 'Invalid id');
  }

  let saved;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      // Writing to the doctor makes two bookings at the same moment take turns
      const doctor = await Doctor.findByIdAndUpdate(
        data.doctor, { $inc: { bookingVersion: 1 } }, { session });
      if (!doctor) throw fail(404, 'Doctor not found');

      const clash = await Appointment.findOne({
        doctor: data.doctor,
        status: 'booked',
        start: { $lt: data.end },
        end: { $gt: data.start },
        ...(id && { _id: { $ne: id } }),
      }).session(session);
      if (clash) throw fail(409, 'This doctor already has an appointment at that time');

      if (id) {
        saved = await Appointment.findByIdAndUpdate(id, data, { new: true, session });
        if (!saved) throw fail(404, 'Appointment not found');
      } else {
        [saved] = await Appointment.create([data], { session });
      }
    });
  } finally {
    await session.endSession();
  }
  res.status(id ? 200 : 201).json(saved);
}

app.post('/appointments', saveAppointment);
app.patch('/appointments/:id', saveAppointment);

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ message: err.message });
});

await mongoose.connect(process.env.MONGO_URI);
await Appointment.init();
if ((await Doctor.countDocuments()) === 0) {
  await Doctor.create([
    { name: 'Dr. Mehta', specialty: 'Cardiology' },
    { name: 'Dr. Shah', specialty: 'Dermatology' },
    { name: 'Dr. Patel', specialty: 'Orthopaedics' },
  ]);
}
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on port ${port}`));