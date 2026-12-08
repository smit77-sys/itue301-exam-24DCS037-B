const ALLOWED_TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '04:00 PM',
  '04:30 PM',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const APPOINTMENT_STATUSES = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

const STATUS_TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function computeFee(consultationFee, visitType) {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
}

module.exports = {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
  APPOINTMENT_STATUSES,
  STATUS_TRANSITIONS,
  computeFee,
};
