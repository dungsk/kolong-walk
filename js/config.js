// Settings. The client id is public by design (Google OAuth web client, no secret).
export const CLIENT_ID = '181624984633-ljorra3q0duqk2j3elm2jnh64ve88ql0.apps.googleusercontent.com';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file'; // only files Korong apps created
export const DB = 'kolong-walk';      // IndexedDB on this device
export const FOLDER = '코롱이 산책';    // Drive folder

// habits: {name, order} by id, all in one file.  checks: {date, h} by "date|habitId", one file per month.
export const COLLECTIONS = [
  { name: 'habits', re: /^habits$/, fileOf: () => 'habits' },
  { name: 'checks', re: /^checks-\d{4}-\d{2}$/, fileOf: (k, v) => 'checks-' + (v.date || k).slice(0, 7) },
];
export const MAX_HABITS = 8;
export const SUGGEST = ['물 여섯 잔', '스트레칭 5분', '책 10쪽', '영양제', '30분 걷기', '12시 전에 자기', '하늘 한 번 보기'];

const SPRITES = ['main', 'main-hearts', 'default', 'love', 'tired', 'front', 'lying', 'curious', 'surprised'];
export const SP = Object.fromEntries(SPRITES.map(n => [n, `sprites/${n}.webp`]));
