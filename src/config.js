// src/config.js
// ============ Configuration ============

export const EVENT_INFO = {
  title1: 'งานประชุมผู้ปกครอง',
  title2: 'และปฐมนิเทศนักศึกษา',
  subtitle: 'ประจำปี 2569',
  english: 'College of Arts, Media and Technology',
  section: 'Exhibition Booth',
  area: 'Experience Studio',
  strategy: 'SO1: Learning Playground',
  date: '13 มิถุนายน 2569',
  time: '11.00 - 17.00 น.',
};

export const THEME = {
  bg: '#FAFAFA',
  bgSoft: '#F5F5F4',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  borderSoft: '#F3F4F6',

  charcoal: '#111827',
  slate: '#6B7280',
  slateLight: '#9CA3AF',

  amber: '#FBBF24',
  amberDeep: '#D97706',
  amberBg: '#FEF3C7',

  orange: '#F97316',
  orangeDeep: '#EA580C',
  orangeBg: '#FFEDD5',

  purple: '#7C3AED',
  purpleDeep: '#5B21B6',
  purpleLight: '#A78BFA',
  purpleBg: '#EDE9FE',

  emerald: '#10B981',
  emeraldBg: '#D1FAE5',

  red: '#EF4444',
};

// ============ 6 ฐาน - ใช้ตัวเลขแทน emoji ============
export const STATIONS = [
  {
    id: 1,
    name: 'ICAT Studio',
    icon: '1',
    color: '#7C3AED',
    desc: 'จัดแสดง VR simulation, 3D web และ GAME/Boardgame ที่นักศึกษาออกแบบเอง'
  },
  {
    id: 2,
    name: 'Naplab Studio',
    icon: '2',
    color: '#F97316',
    desc: 'พบกับผลงาน VR Game และ Mini Game สร้างประสบการณ์การเล่นรูปแบบใหม่'
  },
  {
    id: 3,
    name: 'DS Studio',
    icon: '3',
    color: '#EC4899',
    desc: 'สตูดิโอถ่ายภาพและ Production จัดแสดงเทคนิคการสร้างสื่อมืออาชีพ'
  },
  {
    id: 4,
    name: 'Web3 Club',
    icon: '4',
    color: '#10B981',
    desc: 'นำเสนอผลงาน CAMT Fest น้อยกว่า เทคโนโลยี Web3 ในรูปแบบที่เข้าใจง่าย'
  },
  {
    id: 5,
    name: 'C-Graph',
    icon: '5',
    color: '#3B82F6',
    desc: 'จัดแสดงผลงาน Art Toy สวนสัตว์ และนิทรรศการ 3D สวยงามน่าสนใจ'
  },
  {
    id: 6,
    name: 'ฐานที่ 6',
    icon: '6',
    color: '#F59E0B',
    desc: 'รายละเอียดฐานที่ 6 (แก้ไขผ่าน Admin → สถิติฐาน → กดปุ่มแก้ไข)'
  },
];

export const MIN_STATIONS_FOR_PRIZE = 3;

// ============ ✨ MAJORS - ตัดวงเล็บ + MMIT ใหม่ ============
export const MAJORS = [
  { code: 'ANI', name: 'แอนิเมชันและวิชวลเอฟเฟกต์' },
  { code: 'DG', name: 'ดิจิทัลเกม' },
  { code: 'DII', name: 'การจัดการสารสนเทศและนวัตกรรมดิจิทัล' },
  { code: 'MMIT', name: 'การจัดการสมัยใหม่และเทคโนโลยีสารสนเทศ' },
  { code: 'SE', name: 'วิศวกรรมซอฟต์แวร์' },
];

export const PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร',
  'ขอนแก่น', 'จันทบุรี', 'ฉะเชิงเทรา', 'ชลบุรี', 'ชัยนาท',
  'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง',
  'ตราด', 'ตาก', 'นครนายก', 'นครปฐม', 'นครพนม',
  'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส',
  'น่าน', 'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์',
  'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 'พังงา', 'พัทลุง',
  'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่',
  'พะเยา', 'ภูเก็ต', 'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน',
  'ยะลา', 'ยโสธร', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง',
  'ราชบุรี', 'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย',
  'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ',
  'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี',
  'สุโขทัย', 'สุพรรณบุรี', 'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย',
  'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์',
  'อุทัยธานี', 'อุบลราชธานี',
];

export const ADMIN_PASSWORD = 'pr-camt';