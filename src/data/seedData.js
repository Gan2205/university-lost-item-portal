function makeItemSvg(bg, accent, label, iconSvg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">
    <rect width="480" height="280" fill="${bg}"/>
    <circle cx="240" cy="120" r="68" fill="${accent}" opacity="0.16"/>
    <g transform="translate(200,80)">${iconSvg}</g>
    <text x="240" y="232" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="18" font-weight="600" fill="${accent}">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SAMPLE_IMAGES = {
  wallet: makeItemSvg(
    '#f3efe8',
    '#4a3423',
    'Black Leather Wallet',
    '<rect x="6" y="16" width="68" height="48" rx="8" fill="#292524"/><rect x="46" y="32" width="28" height="16" rx="4" fill="#57534e"/><circle cx="56" cy="40" r="3" fill="#e7e5e4"/>'
  ),
  calculator: makeItemSvg(
    '#eef2f7',
    '#1e3a5f',
    'Casio fx-991EX Calculator',
    '<rect x="18" y="6" width="44" height="68" rx="6" fill="#1e293b"/><rect x="24" y="14" width="32" height="16" rx="2" fill="#cbd5e1"/><circle cx="29" cy="40" r="3" fill="#94a3b8"/><circle cx="40" cy="40" r="3" fill="#94a3b8"/><circle cx="51" cy="40" r="3" fill="#94a3b8"/><circle cx="29" cy="52" r="3" fill="#94a3b8"/><circle cx="40" cy="52" r="3" fill="#94a3b8"/><circle cx="51" cy="52" r="3" fill="#38bdf8"/>'
  ),
  idCard: makeItemSvg(
    '#ecfdf5',
    '#166534',
    'University Smart ID Card',
    '<path d="M40 2 L24 22 M40 2 L56 22" stroke="#1e3a8a" stroke-width="4" stroke-linecap="round"/><rect x="12" y="22" width="56" height="44" rx="6" fill="#ffffff" stroke="#166534" stroke-width="2.5"/><circle cx="27" cy="40" r="7" fill="#86efac"/><rect x="39" y="34" width="22" height="4" rx="2" fill="#166534"/><rect x="39" y="42" width="16" height="4" rx="2" fill="#94a3b8"/>'
  ),
  bottle: makeItemSvg(
    '#eff6ff',
    '#1d4ed8',
    'Insulated Water Bottle',
    '<rect x="32" y="6" width="16" height="10" rx="2" fill="#1e293b"/><rect x="26" y="16" width="28" height="58" rx="8" fill="#1d4ed8"/><rect x="26" y="34" width="28" height="10" fill="#60a5fa" opacity="0.4"/>'
  ),
};

export const DEMO_USERS = {
  student: {
    uid: 'stu_2026_042',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@gmail.com',
    studentIdNumber: 'UNI-2026-042',
    department: 'B.Tech Computer Science',
    role: 'student',
  },
  admin: {
    uid: 'adm_campus_001',
    name: 'Campus Security Desk',
    email: 'security@campus-desk.local',
    studentIdNumber: '2468024680',
    department: 'Student Affairs & Security',
    role: 'admin',
  },
};

export const INITIAL_LOST_REPORTS = [
  {
    id: 'lost_101',
    studentId: 'stu_2026_042',
    studentName: 'Aarav Sharma',
    studentEmail: 'aarav.sharma@university.edu',
    itemName: 'Wallet',
    category: 'Personal belongings',
    description: 'Black leather wallet containing my college ID card and metro pass.',
    location: 'College Library',
    lostDate: '2026-12-14',
    approximateTime: '14:30',
    additionalInfo: 'Left near the 2nd floor quiet study tables.',
    imageUrl: SAMPLE_IMAGES.wallet,
    status: 'matching_found_item',
    createdAt: '2026-12-14T15:10:00.000Z',
    updatedAt: '2026-12-15T09:20:00.000Z',
  },
  {
    id: 'lost_102',
    studentId: 'stu_2026_042',
    studentName: 'Aarav Sharma',
    studentEmail: 'aarav.sharma@university.edu',
    itemName: 'Casio Scientific Calculator',
    category: 'Electronics & Gadgets',
    description: 'fx-991EX ClassWiz calculator with a small blue sticker on the back cover.',
    location: 'Science & Engineering Building',
    lostDate: '2026-12-12',
    approximateTime: '11:00',
    additionalInfo: 'Room SE-204 after Applied Physics lecture.',
    imageUrl: SAMPLE_IMAGES.calculator,
    status: 'under_review',
    createdAt: '2026-12-12T13:05:00.000Z',
    updatedAt: '2026-12-13T10:00:00.000Z',
  },
  {
    id: 'lost_103',
    studentId: 'stu_2026_118',
    studentName: 'Maya Patel',
    studentEmail: 'maya.patel@university.edu',
    itemName: 'University ID Card',
    category: 'ID Cards & Documents',
    description: 'Student smart ID card on a navy-blue university lanyard.',
    location: 'Student Union & Cafeteria',
    lostDate: '2026-12-15',
    approximateTime: '13:15',
    additionalInfo: 'Dropped near the coffee counter.',
    imageUrl: SAMPLE_IMAGES.idCard,
    status: 'submitted',
    createdAt: '2026-12-15T14:00:00.000Z',
    updatedAt: '2026-12-15T14:00:00.000Z',
  },
  {
    id: 'lost_104',
    studentId: 'stu_2026_089',
    studentName: 'Rohan Verma',
    studentEmail: 'rohan.verma@university.edu',
    itemName: 'Silver MacBook Charger (67W)',
    category: 'Electronics & Gadgets',
    description: 'White USB-C power adapter with braided cable, slight scuff on one corner.',
    location: 'Computer Lab Wing',
    lostDate: '2026-12-10',
    approximateTime: '17:45',
    additionalInfo: 'Plugged in at workstation 14.',
    imageUrl: '',
    status: 'resolved',
    createdAt: '2026-12-10T18:20:00.000Z',
    updatedAt: '2026-12-11T11:30:00.000Z',
  },
];

export const INITIAL_FOUND_REPORTS = [
  {
    id: 'found_201',
    finderId: 'stu_2026_204',
    finderName: 'Priya Nair',
    finderEmail: 'priya.nair@university.edu',
    itemName: 'Black Leather Wallet',
    category: 'Personal belongings',
    description: 'Found a black leather wallet with a student ID inside on the 2nd floor reading desk.',
    location: 'College Library',
    foundDate: '2026-12-14',
    approximateTime: '16:00',
    handoffLocation: 'Library Front Security Desk',
    imageUrl: SAMPLE_IMAGES.wallet,
    status: 'available',
    createdAt: '2026-12-14T16:15:00.000Z',
  },
  {
    id: 'found_202',
    finderId: 'stu_2026_311',
    finderName: 'Daniel Kim',
    finderEmail: 'daniel.kim@university.edu',
    itemName: 'Blue Insulated Water Bottle',
    category: 'Personal belongings',
    description: 'Matte navy Hydro Flask left on the bleachers after evening practice.',
    location: 'Sports Complex & Gym',
    foundDate: '2026-12-15',
    approximateTime: '18:30',
    handoffLocation: 'Sports Complex Reception',
    imageUrl: SAMPLE_IMAGES.bottle,
    status: 'available',
    createdAt: '2026-12-15T19:00:00.000Z',
  },
  {
    id: 'found_203',
    finderId: 'adm_campus_001',
    finderName: 'Campus Security Desk',
    finderEmail: 'lostfound.admin@university.edu',
    itemName: 'Student Lanyard & Smart Card',
    category: 'ID Cards & Documents',
    description: 'Navy lanyard with university smart ID card turned in by cafeteria staff.',
    location: 'Student Union & Cafeteria',
    foundDate: '2026-12-15',
    approximateTime: '13:45',
    handoffLocation: 'Admin Building Room 102',
    imageUrl: SAMPLE_IMAGES.idCard,
    status: 'available',
    createdAt: '2026-12-15T14:30:00.000Z',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif_1',
    userId: 'stu_2026_042',
    title: 'Potential match found for "Wallet"',
    message:
      'A "Black Leather Wallet" found at College Library matches your lost-item complaint. Check Library Front Security Desk.',
    reportId: 'lost_101',
    read: false,
    createdAt: '2026-12-15T09:20:00.000Z',
  },
];
