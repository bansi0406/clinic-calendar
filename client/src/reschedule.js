import { api } from './api.js';
import { appointmentSchema } from '../../shared/appointmentSchema.js';

export async function reschedule(info, reload) {
  const { event } = info;
  try {
    const data = appointmentSchema.parse({
      doctor: event.extendedProps.doctorId,
      patientName: event.extendedProps.patientName,
      start: event.start,
      end: event.end,
    });
    await api(`/appointments/${event.id}`, 'PATCH', data);
    await reload();
    return '';
  } catch (e) {
    info.revert(); // put the appointment back where it was
    return e.message;
  }
}