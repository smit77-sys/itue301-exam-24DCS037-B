import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function loadQueue() {
      try {
        const res = await fetch(`${API_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (active && res.ok) {
          setAppointments(data.appointments || []);
        }
      } catch {
        // Placeholder fallback if offline
      } finally {
        if (active) setLoading(false);
      }
    }
    loadQueue();
    return () => {
      active = false;
    };
  }, [token]);

  const advanceStatus = async (id) => {
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/appointments/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || 'Could not update status');
        return;
      }
      setAppointments((prev) => prev.map((a) => (a._id === id ? data.appointment : a)));
      setMessage(`Updated ${data.appointment.appointmentNo} to ${data.appointment.status}`);
    } catch {
      setMessage('Network error updating status');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Doctor Consultation Panel</h2>
        <p style={{ color: 'var(--muted)' }}>
          Manage patient queue and advance appointment statuses (booked → checked-in → in-consultation → completed).
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {loading && <p>Loading queue...</p>}

        {!loading && appointments.length === 0 && (
          <p>No appointments in the queue yet.</p>
        )}

        <div className="grid">
          {appointments.map((appt) => (
            <div key={appt._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <strong>#{appt.appointmentNo}</strong> — {appt.patientId?.name || 'Patient'} ({appt.status})
                <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                  {appt.doctorId?.name} | {appt.timeSlot} | {appt.visitType}
                </div>
              </div>
              {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                <button type="button" className="btn" onClick={() => advanceStatus(appt._id)}>
                  Next Status
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
