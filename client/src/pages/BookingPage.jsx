import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { appointmentSchema } from '../../../shared/appointmentSchema.js';

export default function BookingPage() {
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api('/doctors').then(setDoctors).catch((e) => setError(e.message));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target));
    const parsed = appointmentSchema.safeParse(values);
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setSaving(true);
    try {
      await api('/appointments', 'POST', parsed.data);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label>Doctor
        <select name="doctor">
          <option value="">Select</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>{d.name} ({d.specialty})</option>
          ))}
        </select>
      </label>
      <label>Patient name <input name="patientName" /></label>
      <label>Start <input name="start" type="datetime-local" /></label>
      <label>End <input name="end" type="datetime-local" /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={saving}>{saving ? 'Saving...' : 'Book'}</button>
    </form>
  );
}