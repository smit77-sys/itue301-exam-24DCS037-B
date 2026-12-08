const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#64748b',
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLOR_MAP[status] || '#64748b';

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap',
        borderLeft: `5px solid ${badgeColor}`,
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
          <strong style={{ fontSize: '1.02rem' }}>#{appointmentNo}</strong>
          <span className="badge" style={{ backgroundColor: badgeColor }}>
            {status}
          </span>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>

        <p style={{ margin: '0.2rem 0', fontWeight: 700, fontSize: '1.05rem' }}>{doctorName}</p>
        <p style={{ margin: '0.25rem 0', color: 'var(--muted)', fontSize: '0.92rem' }}>
          Date: {formatDateDDMMYYYY(date)} &bull; Slot: {timeSlot} &bull; Type: {visitType}
        </p>
        <p style={{ margin: '0.25rem 0', fontWeight: 700, color: '#0f172a' }}>Fee: ₹{fee}</p>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel && onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
