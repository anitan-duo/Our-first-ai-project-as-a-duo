import type { LocationOption, Location, ShortVideo, EPaperPage, Poll, QuizQuestion, RashifalEntry } from './extended-types';

export const LOCATION_OPTIONS: LocationOption[] = [
  { state: 'Andhra Pradesh', districts: [{ name: 'Visakhapatnam', cities: ['Visakhapatnam','Vizianagaram','Anakapalle'] },{ name: 'Vijayawada', cities: ['Vijayawada','Guntur','Machilipatnam'] },{ name: 'Tirupati', cities: ['Tirupati','Chittoor','Nellore'] }] },
  { state: 'Arunachal Pradesh', districts: [{ name: 'Itanagar', cities: ['Itanagar','Naharlagun','Pasighat'] }] },
  { state: 'Assam', districts: [{ name: 'Guwahati', cities: ['Guwahati','Dispur','Jorhat'] },{ name: 'Silchar', cities: ['Silchar','Dibrugarh','Tezpur'] }] },
  { state: 'Bihar', districts: [{ name: 'Patna', cities: ['Patna','Danapur','Phulwari'] },{ name: 'Gaya', cities: ['Gaya','Bhagalpur','Muzaffarpur'] },{ name: 'Darbhanga', cities: ['Darbhanga','Purnia','Arrah'] }] },
  { state: 'Chhattisgarh', districts: [{ name: 'Raipur', cities: ['Raipur','Bhilai','Durg'] },{ name: 'Bilaspur', cities: ['Bilaspur','Korba','Raigarh'] }] },
  { state: 'Goa', districts: [{ name: 'North Goa', cities: ['Panaji','Mapusa','Bicholim'] },{ name: 'South Goa', cities: ['Margao','Vasco','Ponda'] }] },
  { state: 'Gujarat', districts: [{ name: 'Ahmedabad', cities: ['Ahmedabad','Gandhinagar','Surendranagar'] },{ name: 'Surat', cities: ['Surat','Navsari','Valsad'] },{ name: 'Vadodara', cities: ['Vadodara','Rajkot','Jamnagar'] },{ name: 'Kutch', cities: ['Bhuj','Anjar','Gandhidham'] }] },
  { state: 'Haryana', districts: [{ name: 'Gurugram', cities: ['Gurugram','Faridabad','Manesar'] },{ name: 'Panipat', cities: ['Panipat','Karnal','Sonipat'] },{ name: 'Hisar', cities: ['Hisar','Rohtak','Bhiwani'] }] },
  { state: 'Himachal Pradesh', districts: [{ name: 'Shimla', cities: ['Shimla','Solan','Mandi'] },{ name: 'Dharamshala', cities: ['Dharamshala','Kangra','Una'] }] },
  { state: 'Jharkhand', districts: [{ name: 'Ranchi', cities: ['Ranchi','Jamshedpur','Dhanbad'] },{ name: 'Bokaro', cities: ['Bokaro','Hazaribag','Deoghar'] }] },
  { state: 'Karnataka', districts: [{ name: 'Bengaluru', cities: ['Bengaluru','Mysuru','Tumakuru'] },{ name: 'Mangaluru', cities: ['Mangaluru','Udupi','Karwar'] },{ name: 'Hubli', cities: ['Hubballi','Dharwad','Belagavi'] },{ name: 'Kalaburagi', cities: ['Kalaburagi','Vijayapura','Raichur'] }] },
  { state: 'Kerala', districts: [{ name: 'Thiruvananthapuram', cities: ['Thiruvananthapuram','Kollam','Alappuzha'] },{ name: 'Kochi', cities: ['Kochi','Thrissur','Kottayam'] },{ name: 'Kozhikode', cities: ['Kozhikode','Kannur','Malappuram'] }] },
  { state: 'Madhya Pradesh', districts: [{ name: 'Bhopal', cities: ['Bhopal','Sehore','Raisen'] },{ name: 'Indore', cities: ['Indore','Dewas','Khargone'] },{ name: 'Jabalpur', cities: ['Jabalpur','Mandla','Chhindwara'] },{ name: 'Gwalior', cities: ['Gwalior','Ujjain','Sagar'] }] },
  { state: 'Maharashtra', districts: [{ name: 'Mumbai', cities: ['Mumbai','Navi Mumbai','Thane'] },{ name: 'Pune', cities: ['Pune','Pimpri-Chinchwad','Lonavala'] },{ name: 'Nagpur', cities: ['Nagpur','Amravati','Wardha'] },{ name: 'Nashik', cities: ['Nashik','Aurangabad','Jalgaon'] },{ name: 'Kolhapur', cities: ['Kolhapur','Solapur','Sangli'] }] },
  { state: 'Manipur', districts: [{ name: 'Imphal', cities: ['Imphal','Thoubal','Bishnupur'] }] },
  { state: 'Meghalaya', districts: [{ name: 'Shillong', cities: ['Shillong','Tura','Jowai'] }] },
  { state: 'Mizoram', districts: [{ name: 'Aizawl', cities: ['Aizawl','Lunglei','Champhai'] }] },
  { state: 'Nagaland', districts: [{ name: 'Kohima', cities: ['Kohima','Dimapur','Mokokchung'] }] },
  { state: 'Odisha', districts: [{ name: 'Bhubaneswar', cities: ['Bhubaneswar','Cuttack','Puri'] },{ name: 'Rourkela', cities: ['Rourkela','Sambalpur','Berhampur'] }] },
  { state: 'Punjab', districts: [{ name: 'Ludhiana', cities: ['Ludhiana','Amritsar','Jalandhar'] },{ name: 'Patiala', cities: ['Patiala','Bathinda','Mohali'] }] },
  { state: 'Rajasthan', districts: [{ name: 'Jaipur', cities: ['Jaipur','Sikar','Alwar'] },{ name: 'Jodhpur', cities: ['Jodhpur','Barmer','Jaisalmer'] },{ name: 'Udaipur', cities: ['Udaipur','Rajsamand','Chittorgarh'] },{ name: 'Kota', cities: ['Kota','Bikaner','Ajmer'] }] },
  { state: 'Sikkim', districts: [{ name: 'Gangtok', cities: ['Gangtok','Namchi','Gyalshing'] }] },
  { state: 'Tamil Nadu', districts: [{ name: 'Chennai', cities: ['Chennai','Tambaram','Avadi'] },{ name: 'Coimbatore', cities: ['Coimbatore','Tiruppur','Erode'] },{ name: 'Madurai', cities: ['Madurai','Trichy','Thanjavur'] },{ name: 'Salem', cities: ['Salem','Vellore','Tirunelveli'] }] },
  { state: 'Telangana', districts: [{ name: 'Hyderabad', cities: ['Hyderabad','Secunderabad','Warangal'] },{ name: 'Karimnagar', cities: ['Karimnagar','Khammam','Nizamabad'] }] },
  { state: 'Tripura', districts: [{ name: 'Agartala', cities: ['Agartala','Dharmanagar','Udaipur'] }] },
  { state: 'Uttar Pradesh', districts: [{ name: 'Lucknow', cities: ['Lucknow','Kanpur','Unnao'] },{ name: 'Varanasi', cities: ['Varanasi','Allahabad','Mirzapur'] },{ name: 'Noida', cities: ['Noida','Greater Noida','Ghaziabad'] },{ name: 'Agra', cities: ['Agra','Mathura','Aligarh'] },{ name: 'Bareilly', cities: ['Bareilly','Moradabad','Meerut'] }] },
  { state: 'Uttarakhand', districts: [{ name: 'Dehradun', cities: ['Dehradun','Haridwar','Roorkee'] },{ name: 'Nainital', cities: ['Nainital','Haldwani','Almora'] }] },
  { state: 'West Bengal', districts: [{ name: 'Kolkata', cities: ['Kolkata','Howrah','Salt Lake'] },{ name: 'Darjeeling', cities: ['Darjeeling','Siliguri','Jalpaiguri'] },{ name: 'Durgapur', cities: ['Durgapur','Asansol','Bardhaman'] }] },
  { state: 'Delhi', districts: [{ name: 'New Delhi', cities: ['Connaught Place','Chanakyapuri','Dwarka'] },{ name: 'South Delhi', cities: ['Saket','Hauz Khas','Vasant Kunj'] },{ name: 'North Delhi', cities: ['Rohini','Pitampura','Karol Bagh'] }] },
  { state: 'Jammu & Kashmir', districts: [{ name: 'Srinagar', cities: ['Srinagar','Anantnag','Baramulla'] },{ name: 'Jammu', cities: ['Jammu','Udhampur','Kathua'] }] },
  { state: 'Ladakh', districts: [{ name: 'Leh', cities: ['Leh','Kargil','Nubra'] }] },
  { state: 'Chandigarh', districts: [{ name: 'Chandigarh', cities: ['Chandigarh','Mohali','Panchkula'] }] },
  { state: 'Puducherry', districts: [{ name: 'Puducherry', cities: ['Puducherry','Karaikal','Yanam'] }] },
  { state: 'Andaman & Nicobar', districts: [{ name: 'Port Blair', cities: ['Port Blair','Havelock','Neil Island'] }] },
];

export const DEFAULT_LOCATION: Location = { state: 'Madhya Pradesh', district: 'Bhopal', city: 'Bhopal' };

export function findLocation(state: string, district: string, city: string): Location | null {
  const match = LOCATION_OPTIONS.find((s) => s.state === state);
  if (!match) return null;
  const d = match.districts.find((dt) => dt.name === district);
  if (!d) return null;
  if (!d.cities.includes(city)) return null;
  return { state, district, city };
}

export function getCitiesFor(state: string, district: string): string[] {
  return LOCATION_OPTIONS.find((s) => s.state === state)?.districts.find((d) => d.name === district)?.cities ?? [];
}

export function getAllCities(): Location[] {
  const out: Location[] = [];
  for (const s of LOCATION_OPTIONS) for (const d of s.districts) for (const c of d.cities) out.push({ state: s.state, district: d.name, city: c });
  return out;
}

export const SHORT_VIDEOS: ShortVideo[] = [
  { id: 'sv-1', title: 'ISRO launches next-gen navigation satellite', caption: 'NVS-01 lifts off from Sriharikota — what it means for desi GPS.', posterColor: '#1e293b', posterGradient: 'from-violet-700 via-indigo-700 to-cyan-700', durationSeconds: 38, category: 'Tech', source: 'ISRO Live', link: '#', publishedAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(), hashtags: ['#ISRO', '#Space', '#India'], likes: 12480, shares: 921, views: 184000, music: 'Lo-fi Beats — Tonight' },
  { id: 'sv-2', title: 'Bhopal Metro corridor opens for public', caption: 'Phase-2 stretch connects AIIMS to Habibganj in 22 minutes flat.', posterColor: '#0f172a', posterGradient: 'from-orange-600 via-rose-600 to-fuchsia-700', durationSeconds: 47, category: 'Local', source: 'Dainik Pulse', link: '#', publishedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(), hashtags: ['#Bhopal', '#Metro', '#MadhyaPradesh'], likes: 8421, shares: 612, views: 96500, music: 'Indie Vibes — Highway' },
  { id: 'sv-3', title: 'Cricket: India seal thriller in last over', caption: 'Six off the final ball — reactions, analysis and dressing-room bytes.', posterColor: '#111827', posterGradient: 'from-emerald-700 via-teal-700 to-sky-700', durationSeconds: 59, category: 'Sports', source: 'CricPulse', link: '#', publishedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), hashtags: ['#Cricket', '#India', '#Highlights'], likes: 21500, shares: 1844, views: 312000, music: 'Stadium Anthem' },
  { id: 'sv-4', title: 'Markets: Sensex surges 1.2% on banking rally', caption: 'Three things retail investors should watch this week.', posterColor: '#0b1220', posterGradient: 'from-amber-600 via-orange-600 to-rose-700', durationSeconds: 41, category: 'Business', source: 'MoneyPulse', link: '#', publishedAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(), hashtags: ['#Sensex', '#Markets', '#Stocks'], likes: 4120, shares: 220, views: 64000, music: 'Markets Loops' },
  { id: 'sv-5', title: 'AI model cracks IIT entrance 2025', caption: 'Watch the model solve three physics problems in real time.', posterColor: '#0a0f1f', posterGradient: 'from-fuchsia-700 via-purple-700 to-indigo-800', durationSeconds: 52, category: 'AI', source: 'PulseAI', link: '#', publishedAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(), hashtags: ['#AI', '#IIT', '#Reasoning'], likes: 17800, shares: 1320, views: 241000, music: 'Neural Synth' },
  { id: 'sv-6', title: 'Bollywood box office weekend round-up', caption: 'Top three releases and the sleeper hit nobody saw coming.', posterColor: '#1c1f2e', posterGradient: 'from-pink-600 via-rose-600 to-orange-600', durationSeconds: 33, category: 'Entertainment', source: 'FilmyPulse', link: '#', publishedAt: new Date(Date.now() - 1000 * 60 * 130).toISOString(), hashtags: ['#Bollywood', '#BoxOffice'], likes: 6200, shares: 410, views: 88000, music: 'Filmy Beats' },
];

export const EPAPER_PAGES: EPaperPage[] = [
  { page: 1, date: new Date().toISOString(), edition: 'Bhopal', imageUrl: '/epaper/p1.svg', hotspots: [{ id: 'h1', x: 8, y: 12, w: 42, h: 18, articleId: 'mock-0-1' },{ id: 'h2', x: 52, y: 12, w: 40, h: 22, articleId: 'mock-1-1' },{ id: 'h3', x: 8, y: 36, w: 84, h: 20, articleId: 'mock-2-1' },{ id: 'h4', x: 8, y: 60, w: 84, h: 28, articleId: 'mock-3-1' }] },
  { page: 2, date: new Date().toISOString(), edition: 'Bhopal', imageUrl: '/epaper/p2.svg', hotspots: [{ id: 'h5', x: 8, y: 8, w: 60, h: 20, articleId: 'mock-4-1' },{ id: 'h6', x: 70, y: 8, w: 22, h: 28, articleId: 'mock-5-1' },{ id: 'h7', x: 8, y: 32, w: 84, h: 28, articleId: 'mock-6-1' },{ id: 'h8', x: 8, y: 64, w: 84, h: 24, articleId: 'mock-7-1' }] },
  { page: 3, date: new Date().toISOString(), edition: 'Bhopal', imageUrl: '/epaper/p3.svg', hotspots: [{ id: 'h9', x: 8, y: 10, w: 84, h: 22, articleId: 'mock-8-1' },{ id: 'h10', x: 8, y: 36, w: 40, h: 30, articleId: 'mock-9-1' },{ id: 'h11', x: 52, y: 36, w: 40, h: 30, articleId: 'mock-10-1' },{ id: 'h12', x: 8, y: 70, w: 84, h: 22, articleId: 'mock-11-1' }] },
];

export const DAILY_POLLS: Poll[] = [
  { id: 'poll-1', question: 'Should Metro Phase-3 be fast-tracked before 2026?', options: [{ id: 'a', label: 'Yes, immediately', votes: 4128 },{ id: 'b', label: 'After budget review', votes: 2810 },{ id: 'c', label: 'Focus on buses first', votes: 1142 },{ id: 'd', label: 'Not sure', votes: 905 }], closesAt: new Date(Date.now() + 1000 * 60 * 60 * 14).toISOString(), category: 'Local' },
  { id: 'poll-2', question: 'Which AI use case are you most excited about in 2025?', options: [{ id: 'a', label: 'Personal tutors', votes: 5210 },{ id: 'b', label: 'Healthcare diagnosis', votes: 7340 },{ id: 'c', label: 'Creative co-pilots', votes: 2980 },{ id: 'd', label: 'Coding agents', votes: 4180 }], closesAt: new Date(Date.now() + 1000 * 60 * 60 * 30).toISOString(), category: 'AI' },
];

export const DAILY_QUIZ: QuizQuestion[] = [
  { id: 'q1', question: 'Which mission successfully landed humans on the Moon for the first time?', options: ['Apollo 10', 'Apollo 11', 'Apollo 12', 'Apollo 13'], correctIndex: 1, explanation: 'Apollo 11 landed Neil Armstrong and Buzz Aldrin on July 20, 1969.', category: 'Science' },
  { id: 'q2', question: 'Which Indian state recently hosted the G20 presidency summit?', options: ['Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu'], correctIndex: 2, explanation: 'New Delhi hosted the G20 Leaders’ Summit in September 2023.', category: 'India' },
  { id: 'q3', question: 'What does the acronym “AGI” most commonly stand for in AI circles?', options: ['Applied General Index', 'Artificial General Intelligence', 'Automated Generative Inference', 'Algorithmic Guidance Interface'], correctIndex: 1, explanation: 'AGI refers to Artificial General Intelligence — human-level reasoning across tasks.', category: 'AI' },
  { id: 'q4', question: 'In cricket, how many deliveries make up one over?', options: ['5', '6', '7', '8'], correctIndex: 1, explanation: 'A standard over consists of six legitimate deliveries.', category: 'Sports' },
];

export const RASHIFAL: RashifalEntry[] = [
  { sign: 'Mesh (Aries)', emoji: '♈', prediction: 'A breakthrough at work pushes you to take the lead. Keep emotions in check during evening calls.', luckyNumber: 7, luckyColor: 'Crimson', love: 'high', career: 'high', health: 'medium' },
  { sign: 'Vrishabh (Taurus)', emoji: '♉', prediction: 'Financial planning pays off. Avoid impulse purchases midweek; a long-pending conversation finds closure.', luckyNumber: 4, luckyColor: 'Emerald', love: 'medium', career: 'medium', health: 'high' },
  { sign: 'Mithun (Gemini)', emoji: '♊', prediction: 'Your network opens a new door — a side project could turn into a serious pursuit.', luckyNumber: 11, luckyColor: 'Yellow', love: 'high', career: 'high', health: 'medium' },
  { sign: 'Kark (Cancer)', emoji: '♋', prediction: 'Family time restores your energy. Trust your gut on a tricky money call.', luckyNumber: 2, luckyColor: 'Silver', love: 'high', career: 'medium', health: 'medium' },
  { sign: 'Singh (Leo)', emoji: '♌', prediction: 'Your ideas get the spotlight they deserve. Stay humble; results compound.', luckyNumber: 9, luckyColor: 'Gold', love: 'medium', career: 'high', health: 'high' },
  { sign: 'Kanya (Virgo)', emoji: '♍', prediction: 'A detail you noticed earlier saves the day. Lean into routines that ground you.', luckyNumber: 5, luckyColor: 'Beige', love: 'medium', career: 'high', health: 'medium' },
  { sign: 'Tula (Libra)', emoji: '♎', prediction: 'Diplomacy wins a difficult conversation. Make space for creative play this weekend.', luckyNumber: 6, luckyColor: 'Pastel Pink', love: 'high', career: 'medium', health: 'medium' },
  { sign: 'Vrishchik (Scorpio)', emoji: '♏', prediction: 'Momentum builds behind a quiet plan. Avoid information overload before noon.', luckyNumber: 8, luckyColor: 'Maroon', love: 'medium', career: 'high', health: 'low' },
  { sign: 'Dhanu (Sagittarius)', emoji: '♐', prediction: 'Travel or learning sparks a fresh perspective. Back up your files today.', luckyNumber: 3, luckyColor: 'Royal Blue', love: 'medium', career: 'high', health: 'medium' },
  { sign: 'Makar (Capricorn)', emoji: '♑', prediction: 'A senior appreciates your effort — keep receipts. Money flow improves midweek.', luckyNumber: 1, luckyColor: 'Charcoal', love: 'medium', career: 'high', health: 'medium' },
  { sign: 'Kumbh (Aquarius)', emoji: '♒', prediction: 'A collaboration lifts you up. Take a digital detox after sunset.', luckyNumber: 12, luckyColor: 'Electric Blue', love: 'high', career: 'high', health: 'medium' },
  { sign: 'Meen (Pisces)', emoji: '♓', prediction: 'Creativity flows; channel it into a side project. Recharge near water.', luckyNumber: 11, luckyColor: 'Sea Green', love: 'high', career: 'medium', health: 'high' },
];
