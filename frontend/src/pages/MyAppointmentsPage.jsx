import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load');
        }

        const data = await res.json();
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to cancel appointment.');
        return;
      }

      setAppointments((prev) =>
        prev.map((a) => (a._id === target._id ? data.appointment : a))
      );
    } catch {
      setError('Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  return (
    <div className="container">
      <h2 style={{ marginTop: 0 }}>My Appointments</h2>

      <div className="card filters-bar">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="statusFilter">Filter by Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="typeFilter">Filter by Visit Type</label>
          <select
            id="typeFilter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>
      </div>

      {loading && <p>Loading appointments...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card">No appointments match the selected filters.</div>
      )}

      <div className="grid">
        {filteredAppointments.map((appt) => (
          <AppointmentCard
            key={appt._id}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name || 'Doctor'}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
