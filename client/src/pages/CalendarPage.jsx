import { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useStore } from '../store.js';
import { reschedule } from '../reschedule.js';
import { api } from '../api.js';

const COLORS = [
  { bg: '#e0edff', line: '#3b82f6' },
  { bg: '#ede4ff', line: '#8b5cf6' },
  { bg: '#ffe8df', line: '#f26b3a' },
];

export default function CalendarPage() {
  const { appointments, loading, error, load } = useStore();
  const [doctors, setDoctors] = useState([]);
  const [hidden, setHidden] = useState([]);
  const [warning, setWarning] = useState('');

  useEffect(() => {
    load();
    api('/doctors').then(setDoctors).catch((e) => setWarning(e.message));
  }, [load]);

  const colorOf = (id) =>
    COLORS[Math.max(0, doctors.findIndex((d) => d._id === id)) % COLORS.length];

  const events = appointments
    .filter((a) => !hidden.includes(a.doctor?._id))
    .map((a) => ({
      id: a._id,
      title: `${a.patientName} · ${a.doctor?.name}`,
      start: a.start,
      end: a.end,
      backgroundColor: colorOf(a.doctor?._id).bg,
      borderColor: colorOf(a.doctor?._id).line,
      textColor: '#1f2937',
      extendedProps: { doctorId: a.doctor?._id, patientName: a.patientName },
    }));

  const today = new Date().toDateString();
  const todayCount = appointments.filter(
    (a) => new Date(a.start).toDateString() === today
  ).length;

  function toggle(id) {
    setHidden((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));
  }

  async function handleChange(info) {
    setWarning('');
    setWarning(await reschedule(info, load));
  }

  return (
    <div className="layout">
      <aside>
        <section className="card">
          <h3>Doctors</h3>
          {doctors.map((d) => (
            <label key={d._id} className="doctor">
              <input
                type="checkbox"
                checked={!hidden.includes(d._id)}
                onChange={() => toggle(d._id)}
                style={{ accentColor: colorOf(d._id).line }}
              />
              <span>{d.name}<small>{d.specialty}</small></span>
            </label>
          ))}
        </section>
        <section className="card">
          <h3>Today</h3>
          <p className="count">{todayCount}</p>
          <small>appointments booked</small>
        </section>
      </aside>

      <main>
        {loading && <p>Loading...</p>}
        {error && <p className="error">{error}</p>}
        {warning && <p className="error" role="alert">{warning}</p>}
        {!loading && !error && appointments.length === 0 && <p>No appointments yet.</p>}
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'timeGridDay,timeGridWeek,dayGridMonth',
          }}
          events={events}
          eventDisplay="block"
          editable
          allDaySlot={false}
          firstDay={1}
          slotMinTime="07:00:00"
          slotMaxTime="21:00:00"
          nowIndicator
          eventDrop={handleChange}
          eventResize={handleChange}
          height="auto"
        />
      </main>
    </div>
  );
}