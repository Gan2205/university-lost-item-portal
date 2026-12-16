export const ITEM_CATEGORIES = [
  'Personal belongings',
  'Electronics & Gadgets',
  'ID Cards & Documents',
  'Keys & Access Cards',
  'Books & Stationery',
  'Bags & Backpacks',
  'Clothing & Accessories',
  'Sports & Lab Gear',
  'Other',
];

export const CAMPUS_LOCATIONS = [
  'College Library',
  'Main Academic Block',
  'Science & Engineering Building',
  'Student Union & Cafeteria',
  'Computer Lab Wing',
  'Sports Complex & Gym',
  'Auditorium',
  'Hostel / Dormitory Block',
  'Campus Bus Stop / Parking',
  'Administrative Office',
];

export const COMPLAINT_STATUSES = [
  {
    value: 'submitted',
    label: 'Submitted',
    meaning: 'Complaint received',
    color: 'blue',
  },
  {
    value: 'under_review',
    label: 'Under Review',
    meaning: 'Admin is reviewing it',
    color: 'amber',
  },
  {
    value: 'matching_found_item',
    label: 'Matching Found Item',
    meaning: 'Potential match identified',
    color: 'purple',
  },
  {
    value: 'resolved',
    label: 'Resolved',
    meaning: 'Belonging recovered',
    color: 'emerald',
  },
  {
    value: 'closed',
    label: 'Closed',
    meaning: 'Complaint closed',
    color: 'slate',
  },
];

export const STATUS_MAP = Object.fromEntries(
  COMPLAINT_STATUSES.map((s) => [s.value, s])
);

export const EDITABLE_STATUSES = new Set([
  'submitted',
  'under_review',
  'matching_found_item',
]);
