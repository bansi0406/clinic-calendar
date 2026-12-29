import { z } from 'zod';

export const appointmentSchema = z
  .object({
    doctor: z.string().min(1, 'Choose a doctor'),
    patientName: z.string().trim().min(2, 'Enter the patient name'),
    start: z.coerce.date({ message: 'Choose a start time' }),
    end: z.coerce.date({ message: 'Choose an end time' }),
  })
  .refine((a) => a.end > a.start, {
    message: 'End must be after start',
    path: ['end'],
  });