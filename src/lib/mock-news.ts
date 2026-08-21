// Dynamic mock news generator with realistic tech, AI, finance, and science headlines

import type { Article } from './types';
import { getFallbackImage } from './images';

const TECH_COMPANIES = ['Apple', 'Google', 'Microsoft', 'Amazon', 'Meta', 'NVIDIA', 'OpenAI', 'Tesla', 'SpaceX', 'Anthropic'];

const TEMPLATES = {
  Tech: [
    '{company} Unveils Revolutionary {product} Platform',
    'Breaking: {company} Acquires {startup} for ${amount}B',
    '{company} Stock Surges After {tech_event} Announcement',
    'Exclusive: {company}\'s Next-Gen {product} Leaked',
    '{company} Faces Antitrust Scrutiny Over {issue}',
    'Inside {company}\'s Secret {product} Development Lab',
    '{company} CEO Reveals Bold Vision for {year}',
  ],
  AI: [
    '{ai_model} Achieves Human-Level Performance in {domain}',
    'OpenAI vs Anthropic: The {aspect} Race Intensifies',
    'New Study Reveals {finding} in AI Development',
    '{company} Announces Breakthrough in {ai_tech}',
    'AI Regulation: EU Proposes Strict Rules for {aspect}',
    '{ai_model} Can Now {capability} with 99% Accuracy',
    'Inside the Race to Build {ai_goal}',
  ],
  Finance: [
    'Federal Reserve {fed_action} Interest Rates Amid {context}',
    'Bitcoin {direction} Past ${price}K Mark',
    '{company} Reports Record ${amount}B Quarterly Revenue',
    'Market Alert: {index} {direction} on {reason}',
    'Hedge Funds Shift Billions into {asset}',
    'IPO Watch: {company} Targets ${amount}B Valuation',
    '{country} Economy {trend} as {indicator} Improves',
  ],
  Science: [
    'Scientists Achieve {breakthrough} in {field}',
    '{space_agency} Announces Ambitious {mission} Timeline',
    'New {tech} Could Revolutionize {industry}',
    'Research Breakthrough: {finding} Opens New Possibilities',
    '{university} Team Discovers {discovery}',
    'Climate Tech: {innovation} Shows Promise in Trials',
    'Quantum Leap: {company} Demonstrates {achievement}',
  ],
  World: [
    '{country} Announces Major {policy} Initiative',
    'Global Summit Addresses {world_issue} Crisis',
    '{leader} Visits {country} for Historic Talks',
    'UN Warns of {crisis} Impact on {region}',
    '{country} Economy {trend} Amid Global Uncertainty',
    'Breaking: {world_event} in {location} Sparks International Response',
    'Trade Deal: {country1} and {country2} Reach Agreement',
  ],
  India: [
    '{state} Government Announces {india_policy} Initiative Worth ₹{amount} Crore',
    'PM {pm_action} {pm_context} During {world_event} Visit',
    '{company} Opens New {facility} in {indian_city}, Creates {jobs} Jobs',
    'Supreme Court {verdict} on {case_type} Case After {years} Years',
    '{indian_city} Metro Expansion: {details} Approved by Cabinet',
    'India\'s {sector} Sector Reports Record Growth in Q{quarter}',
    '{state} Becomes First to Implement {scheme} Across All Districts',
  ],
  Business: [
    '{company} Reports Record {amount}B Quarterly Revenue',
    'Market Alert: {index} {direction} on {reason}',
    'Hedge Funds Shift Billions into {asset}',
    '{company} Stock Surges After {tech_event} Announcement',
    '{country} Economy {trend} as {indicator} Improves',
  ],
  Sports: [
    '{country} Wins Thrilling {world_event} Final Against {country2}',
    'Breaking: Star Athlete Signs ${amount}B Deal With {company}',
    'Inside the Race to Build Champion {tech}',
    '{indian_city} Hosts National {world_event} Championship',
  ],
  Entertainment: [
    'Bollywood: {company} Announces Blockbuster {product} Slate for {year}',
    'Top {country} Streaming Show Breaks Viewership Record',
    'Exclusive: Award Winner Reveals Secret {product} Journey',
  ],
  National: [
    '{state} Government Announces {india_policy} Initiative Worth ₹{amount} Crore',
    'Supreme Court {verdict} on {case_type} Case After {years} Years',
    '{state} Becomes First to Implement {scheme} Across All Districts',
  ],
  Politics: [
    '{leader} Unveils New {policy} Reform in {state}',
    'Election Update: {state} Polls Show Tight Race for {policy}',
    'PM {pm_action} {pm_context} During {world_event} Visit',
  ],
  Crime: [
    'Breaking: Major {case_type} Crackdown in {indian_city} Leads to Arrests',
    '{state} Police Bust {startup} Scam Worth ₹{amount} Crore',
    'Supreme Court {verdict} on {case_type} Case After {years} Years',
  ],
  Lifestyle: [
    'Wellness Trend: New {tech} Transforms {industry} Lifestyle',
    '{indian_city} Hosts Mega {world_event} Lifestyle Fest',
    'Study Reveals {finding} Boosts Health and Longevity',
  ],
  International: [
    'Global Summit Addresses {world_issue} Crisis in {country}',
    'Trade Deal: {country} and {country2} Reach Historic Agreement',
    '{leader} Visits {country} for Bilateral Talks',
  ],
  Local: [
    '{indian_city} Metro Expansion: {details} Approved by Cabinet',
    '{state} Local Body Clears {scheme} for {indian_city}',
    '{indian_city} Hosts Cultural Fest Drawing Thousands',
  ],
  Rashifal: [
    'Rashifal: {state} Astrologers Predict {trend} for Festive Season',
    'Weekly Horoscope: Stars Align for {policy} Success',
  ],
  Weekly: [
    'Weekly Roundup: Top {policy} Stories That Shaped the Week',
    'This Week In {country}: {world_event} Dominates Headlines',
    'Weekly Review: {company} And {sector} Lead Market Moves',
  ],
  Monthly: [
    'Monthly Digest: {policy} And {sector} Trends That Defined the Month',
    'Month In Review: {country} Economy {trend} Amid Global Shifts',
    'Monthly Special: Best Of {tech} And {industry} This Month',
  ],
};

const FILL_DATA = {
  products: ['cloud computing', 'AI assistant', 'wearable device', 'autonomous vehicle', 'VR headset', 'smart home', 'quantum processor', 'robotics platform'],
  startups: ['AI startup', 'fintech unicorn', 'cloud provider', 'chip maker', 'EV startup', 'biotech firm'],
  amounts: [2, 5, 10, 15, 20, 50, 100],
  tech_events: ['product launch', 'partnership', 'restructuring', 'expansion', 'acquisition', 'IPO'],
  events: ['protest', 'election', 'summit', 'treaty signing'],
  years: [2027, 2028, 2030],
  ai_models: ['GPT-5', 'Claude 4', 'Gemini Ultra', 'LLaMA 4', 'Mistral Large'],
  domains: ['reasoning', 'coding', 'creative writing', 'mathematics', 'scientific research', 'multimodal understanding'],
  aspects: ['safety', 'capability', 'efficiency', 'deployment', 'regulation', 'alignment'],
  ai_techs: ['reasoning', 'multimodal learning', 'agent systems', 'world models', 'efficient inference'],
  capabilities: ['write production code', 'solve novel problems', 'understand video', 'conduct research', 'debug complex systems'],
  ai_goals: ['AGI', 'safe superintelligence', 'human-level reasoning', 'autonomous agents'],
  actions: ['raises', 'cuts', 'holds steady'],
  fed_actions: ['raises', 'cuts', 'holds steady'],
  contexts: ['inflation concerns', 'strong employment data', 'market volatility', 'economic growth'],
  directions: ['surges', 'plummets', 'stabilizes', 'rallies'],
  prices: [50, 75, 100, 150],
  indices: ['S&P 500', 'NASDAQ', 'Dow Jones', 'Russell 2000'],
  reasons: ['earnings beat', 'Fed announcement', 'tech rally', 'geopolitical tension'],
  assets: ['AI stocks', 'crypto', 'green energy', 'semiconductors', 'Treasury bonds'],
  countries: ['US', 'China', 'EU', 'Japan', 'India', 'UK', 'Germany'],
  indicators: ['GDP growth', 'employment rate', 'manufacturing output', 'consumer spending'],
  breakthroughs: ['major milestone', 'record efficiency', 'world-first demonstration', 'unprecedented accuracy'],
  fields: ['fusion energy', 'quantum computing', 'gene therapy', 'materials science', 'astrophysics'],
  space_agencies: ['NASA', 'SpaceX', 'ESA', 'Blue Origin', 'ISRO'],
  missions: ['Mars colonization', 'Moon base', 'asteroid mining', 'deep space exploration'],
  techs: ['quantum sensor', 'solid-state battery', 'carbon capture system', 'neural implant'],
  industries: ['healthcare', 'energy', 'transportation', 'manufacturing', 'agriculture'],
  findings: ['new particle', 'exoplanet with water', 'ancient DNA sample', 'novel material'],
  universities: ['MIT', 'Stanford', 'Caltech', 'Harvard', 'Oxford', 'Cambridge'],
  discoveries: ['room-temperature superconductor', 'new antibiotic', 'exoplanet system', 'quantum state'],
  innovations: ['direct air capture', 'solar paint', 'hydrogen fuel cell', 'biodegradable plastic'],
  achievements: ['1000-qubit system', 'error-corrected quantum computing', 'practical fusion reactor'],
  policies: ['climate', 'technology', 'healthcare', 'education', 'immigration'],
  world_issues: ['climate change', 'refugee', 'economic', 'energy'],
  leaders: ['President', 'Prime Minister', 'Chancellor'],
  crises: ['humanitarian', 'food security', 'energy', 'water'],
  regions: ['developing nations', 'coastal areas', 'urban centers'],
  world_events: ['protest', 'election', 'summit', 'treaty signing'],
  locations: ['capital city', 'border region', 'economic zone'],
  trends: ['recovers', 'contracts', 'stabilizes', 'booms'],
  states: ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh','Chandigarh','Puducherry','Andaman & Nicobar'],
  indian_cities: ['Visakhapatnam','Vijayawada','Tirupati','Itanagar','Guwahati','Silchar','Patna','Gaya','Darbhanga','Raipur','Bilaspur','Panaji','Margao','Ahmedabad','Surat','Vadodara','Rajkot','Gurugram','Faridabad','Panipat','Hisar','Shimla','Dharamshala','Ranchi','Jamshedpur','Bengaluru','Mysuru','Hubballi','Kochi','Thiruvananthapuram','Kozhikode','Bhopal','Indore','Jabalpur','Gwalior','Mumbai','Pune','Nagpur','Nashik','Imphal','Shillong','Aizawl','Kohima','Bhubaneswar','Rourkela','Ludhiana','Amritsar','Jaipur','Jodhpur','Udaipur','Kota','Gangtok','Chennai','Coimbatore','Madurai','Hyderabad','Warangal','Agartala','Lucknow','Varanasi','Noida','Agra','Meerut','Dehradun','Kolkata','Siliguri','Durgapur','Delhi','Srinagar','Jammu','Leh','Chandigarh','Puducherry','Port Blair','Chennai','Hyderabad','Pune','Kolkata','Jaipur','Lucknow','Kanpur','Nagpur','Indore','Thane','Bhopal','Visakhapatnam','Patna','Vadodara','Ghaziabad','Ludhiana','Agra','Nashik','Faridabad','Meerut','Rajkot','Kalyan','Vasai','Varanasi','Srinagar','Aurangabad','Dhanbad','Amritsar','Navi Mumbai','Allahabad','Ranchi','Howrah','Coimbatore','Jabalpur','Gwalior','Vijayawada','Jodhpur','Madurai','Raipur','Kota','Guwahati','Chandigarh','Solapur','Hubli','Mysore','Tiruchirappalli','Bareilly','Aligarh','Tiruppur','Moradabad','Jalandhar','Bhubaneswar','Salem','Mira-Bhayandar','Thiruvananthapuram','Bhiwandi','Saharanpur','Guntur','Amravati','Bikaner','Noida','Jamshedpur','Bhilai','Warangal','Cuttack','Firozabad','Kochi','Bhavnagar','Dehradun','Durgapur','Asansol','Nanded','Kolhapur','Ajmer','Gulbarga','Jamnagar','Ujjain','Loni','Siliguri','Jhansi','Ulhasnagar','Jammu','Sangli','Mangalore','Erode','Belgaum','Ambattur','Tirunelveli','Malegaon','Gaya','Jalgaon','Udaipur','Maheshtala'],
  india_policies: ['Digital India', 'Make in India', 'Skill Development', 'Infrastructure', 'Healthcare Reform', 'Education Reform'],
  facilities: ['manufacturing plant', 'R&D center', 'tech hub', 'innovation center', 'production facility'],
  sectors: ['IT', 'pharmaceutical', 'automobile', 'renewable energy', 'fintech', 'e-commerce', 'defense'],
  schemes: ['smart city project', 'rural employment scheme', 'digital literacy program', 'healthcare for all'],
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateBulletPoints(summary: string, category: Article['category']): string[] {
  const bullets: string[] = [];

  if (category === 'India') {
    bullets.push(
      'Policy implementation expected to benefit millions across multiple states',
      'Opposition parties demand more transparency in fund allocation',
      'Economic analysts project significant GDP impact in coming fiscal year'
    );
  } else if (category === 'Tech') {
    bullets.push(
      'Industry analysts predict significant market impact within next quarter',
      'Competitors are already responding with accelerated development timelines',
      'Consumer adoption expected to reach 40% within first year of launch'
    );
  } else if (category === 'AI') {
    bullets.push(
      'Model demonstrates unprecedented capability in benchmark testing',
      'Researchers highlight both breakthrough potential and safety considerations',
      'Deployment timeline suggests public availability within 6 months'
    );
  } else if (category === 'Finance') {
    bullets.push(
      'Market reaction suggests long-term structural shift in investor sentiment',
      'Institutional investors repositioning portfolios amid new conditions',
      'Analysts forecast continued volatility through end of fiscal year'
    );
  } else if (category === 'Science') {
    bullets.push(
      'Peer review process validates methodology and reproducibility',
      'Research team plans expanded trials with international collaborators',
      'Commercial applications could emerge within 3-5 years'
    );
  } else {
    bullets.push(
      'International community mobilizing coordinated response',
      'Long-term implications extend across multiple sectors and regions',
      'Policy experts recommend comprehensive strategy review'
    );
  }

  return bullets;
}

function generateFullArticle(summary: string, _category: Article['category']): string {
  void _category;
  const paragraphs = [
    summary,
    `The announcement has sent ripples through the industry, with experts weighing in on both immediate impacts and long-term implications. Market analysts have been quick to adjust forecasts, while stakeholders scramble to understand the full scope of what this development means for the sector.`,
    `"This represents a fundamental shift in how we approach these challenges," said a leading industry expert. "The implications extend far beyond the immediate announcement, touching on everything from regulatory frameworks to consumer behavior patterns."`,
    `Behind the scenes, teams are already working on next steps. Sources close to the matter indicate that this is just the beginning of a broader strategic initiative designed to reshape the landscape. Investment in research and development has tripled compared to previous fiscal years.`,
    `Looking ahead, observers note that the competitive dynamics are likely to intensify. Several major players have already signaled their intent to respond, though the precise nature of these counter-moves remains unclear. What is certain is that the sector will never be quite the same.`,
  ];

  return paragraphs.join('\n\n');
}

function generateSentiment(title: string): Article['sentiment'] {
  const positive = ['surge', 'rise', 'gain', 'success', 'breakthrough', 'achieve', 'revolutionary', 'record'];
  const negative = ['crisis', 'fall', 'drop', 'scrutiny', 'warn', 'plummet', 'threat', 'decline'];

  const lower = title.toLowerCase();
  const posCount = positive.filter(w => lower.includes(w)).length;
  const negCount = negative.filter(w => lower.includes(w)).length;

  if (posCount > negCount) return 'positive';
  if (negCount > posCount) return 'negative';
  return 'neutral';
}

function fillTemplate(template: string, _category: Article['category']): string {
  void _category;
  let result = template;

  result = result.replace(/{company}/g, pickRandom(TECH_COMPANIES));
  result = result.replace(/{product}/g, pickRandom(FILL_DATA.products));
  result = result.replace(/{startup}/g, pickRandom(FILL_DATA.startups));
  result = result.replace(/{amount}/g, String(pickRandom(FILL_DATA.amounts)));
  result = result.replace(/{tech_event}/g, pickRandom(FILL_DATA.tech_events));
  result = result.replace(/{event}/g, pickRandom(FILL_DATA.events));
  result = result.replace(/{year}/g, String(pickRandom(FILL_DATA.years)));
  result = result.replace(/{ai_model}/g, pickRandom(FILL_DATA.ai_models));
  result = result.replace(/{domain}/g, pickRandom(FILL_DATA.domains));
  result = result.replace(/{aspect}/g, pickRandom(FILL_DATA.aspects));
  result = result.replace(/{ai_tech}/g, pickRandom(FILL_DATA.ai_techs));
  result = result.replace(/{capability}/g, pickRandom(FILL_DATA.capabilities));
  result = result.replace(/{ai_goal}/g, pickRandom(FILL_DATA.ai_goals));
  result = result.replace(/{finding}/g, pickRandom(FILL_DATA.findings));
  result = result.replace(/{fed_action}/g, pickRandom(FILL_DATA.fed_actions));
  result = result.replace(/{context}/g, pickRandom(FILL_DATA.contexts));
  result = result.replace(/{direction}/g, pickRandom(FILL_DATA.directions));
  result = result.replace(/{price}/g, String(pickRandom(FILL_DATA.prices)));
  result = result.replace(/{index}/g, pickRandom(FILL_DATA.indices));
  result = result.replace(/{reason}/g, pickRandom(FILL_DATA.reasons));
  result = result.replace(/{asset}/g, pickRandom(FILL_DATA.assets));
  result = result.replace(/{country}/g, pickRandom(FILL_DATA.countries));
  result = result.replace(/{indicator}/g, pickRandom(FILL_DATA.indicators));
  result = result.replace(/{breakthrough}/g, pickRandom(FILL_DATA.breakthroughs));
  result = result.replace(/{field}/g, pickRandom(FILL_DATA.fields));
  result = result.replace(/{space_agency}/g, pickRandom(FILL_DATA.space_agencies));
  result = result.replace(/{mission}/g, pickRandom(FILL_DATA.missions));
  result = result.replace(/{tech}/g, pickRandom(FILL_DATA.techs));
  result = result.replace(/{industry}/g, pickRandom(FILL_DATA.industries));
  result = result.replace(/{university}/g, pickRandom(FILL_DATA.universities));
  result = result.replace(/{discovery}/g, pickRandom(FILL_DATA.discoveries));
  result = result.replace(/{innovation}/g, pickRandom(FILL_DATA.innovations));
  result = result.replace(/{achievement}/g, pickRandom(FILL_DATA.achievements));
  result = result.replace(/{policy}/g, pickRandom(FILL_DATA.policies));
  result = result.replace(/{world_issue}/g, pickRandom(FILL_DATA.world_issues));
  result = result.replace(/{world_event}/g, pickRandom(FILL_DATA.world_events));
  result = result.replace(/{leader}/g, pickRandom(FILL_DATA.leaders));
  result = result.replace(/{crisis}/g, pickRandom(FILL_DATA.crises));
  result = result.replace(/{region}/g, pickRandom(FILL_DATA.regions));
  result = result.replace(/{location}/g, pickRandom(FILL_DATA.locations));
  result = result.replace(/{trend}/g, pickRandom(FILL_DATA.trends));
  result = result.replace(/{country1}/g, pickRandom(FILL_DATA.countries));
  result = result.replace(/{country2}/g, pickRandom(FILL_DATA.countries.filter(c => c !== result.match(/{country1}/g)?.[0])));
  // India-specific fillers
  result = result.replace(/{state}/g, pickRandom(FILL_DATA.states));
  result = result.replace(/{indian_city}/g, pickRandom(FILL_DATA.indian_cities));
  result = result.replace(/{facility}/g, pickRandom(FILL_DATA.facilities));
  result = result.replace(/{jobs}/g, String(pickRandom([500, 1000, 2500, 5000, 10000])));
  result = result.replace(/{verdict}/g, pickRandom(['delivers landmark ruling', 'reserves judgment', 'upholds lower court decision', 'strikes down law']));
  result = result.replace(/{case_type}/g, pickRandom(['land dispute', 'constitutional', 'corruption', 'environmental', 'corporate fraud']));
  result = result.replace(/{years}/g, String(pickRandom([5, 10, 15, 20, 25])));
  result = result.replace(/{details}/g, pickRandom(['Phase 2', 'New Line Extension', 'Underground Corridor', 'Airport Connectivity']));
  result = result.replace(/{quarter}/g, String(pickRandom([1, 2, 3, 4])));
  result = result.replace(/{sector}/g, pickRandom(FILL_DATA.sectors));
  result = result.replace(/{scheme}/g, pickRandom(FILL_DATA.schemes));
  result = result.replace(/{pm_action}/g, pickRandom(['announces', 'launches', 'inaugurates', 'approves']));
  result = result.replace(/{pm_context}/g, pickRandom(['major infrastructure push', 'economic reforms', 'social welfare programs', 'defense modernization']));
  result = result.replace(/{india_policy}/g, pickRandom(FILL_DATA.india_policies));

  return result;
}

let articleIdCounter = 0;

function randomLocation() {
  const state = pickRandom(FILL_DATA.states);
  const city = pickRandom(FILL_DATA.indian_cities);
  return { state, district: city, city };
}

export function generateMockArticle(category: Article['category']): Article {
  const templates = (TEMPLATES as Record<string, string[]>)[category] ?? TEMPLATES['Tech'];
  const template = pickRandom(templates);
  const rawTitle = fillTemplate(template, category);
  const loc = randomLocation();
  const title = category === 'Local' ? `${loc.city}: ${rawTitle}` : rawTitle;

  const getSrc = (cat: Article['category']) => {
    const map: Record<string, string[]> = {
      Tech: ['TechCrunch', 'The Verge', 'Wired', 'Ars Technica'],
      AI: ['MIT Tech Review', 'AI News', 'The Algorithm', 'Synced'],
      Finance: ['Bloomberg', 'Reuters', 'Financial Times', 'WSJ'],
      Business: ['Bloomberg', 'Reuters', 'Financial Times', 'WSJ'],
      Science: ['Nature', 'Science Daily', 'Phys.org', 'Scientific American'],
      World: ['BBC World', 'Reuters', 'AP News', 'Al Jazeera'],
      India: ['Times of India', 'Hindustan Times', 'The Hindu', 'NDTV', 'India Today', 'Economic Times'],
      National: ['Times of India', 'The Hindu', 'NDTV'],
      International: ['BBC World', 'Reuters', 'AP News'],
      Crime: ['Times of India', 'Hindustan Times', 'Dainik Pulse Crime Beat'],
      Politics: ['The Hindu', 'NDTV', 'India Today'],
      Sports: ['CricPulse', 'ESPN', 'SportsTak'],
      Entertainment: ['FilmyPulse', 'Bollywood Hungama', 'ETimes'],
      Lifestyle: ['HealthPulse', 'Vogue India', 'Lifestyle Asia'],
      Local: ['Dainik Pulse', 'City Chronicle', 'Local Bureau'],
      Rashifal: ['AstroPulse', 'Dainik Rashifal Desk'],
      Weekly: ['Weekly Pulse', 'Sunday Chronicle'],
      Monthly: ['Monthly Digest', 'Pulse Review'],
    };
    return map[cat] ?? map['Tech'];
  };
  const sources = getSrc(category);

  const id = `mock-${articleIdCounter++}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  const summary = `${title}. This development marks a significant milestone in the ${String(category).toLowerCase()} sector, with wide-ranging implications for stakeholders across the industry.`;
  const isWeekly = category === 'Weekly';
  const isMonthly = category === 'Monthly';
  const maxAgeDays = isWeekly ? 7 : isMonthly ? 30 : 30;
  const minAgeDays = isWeekly ? 0 : isMonthly ? 7 : 0;

  return {
    id,
    title,
    summary,
    bullets: generateBulletPoints(summary, category),
    category,
    source: pickRandom(sources),
    link: `https://example.com/${String(category).toLowerCase()}/${id}`,
    publishedAt: new Date(Date.now() - (minAgeDays*86400000 + Math.random() * (maxAgeDays-minAgeDays)*86400000)).toISOString(),
    readTime: Math.floor(Math.random() * 5) + 2,
    sentiment: generateSentiment(title),
    likes: Math.floor(Math.random() * 1000),
    comments: [],
    relatedIds: [],
    location: loc,
    image: getFallbackImage(category, id),
  };
}

const ALL_CATEGORIES: Article['category'][] = ['Tech','AI','Finance','Science','World','India','Business','Sports','Entertainment','National','Politics','Crime','Lifestyle','International','Local','Rashifal','Weekly','Monthly'];

export function generateMockArticles(count: number = 20): Article[] {
  const perCategory = 30;
  const totalNeeded = ALL_CATEGORIES.length * perCategory;
  const target = Math.max(count, totalNeeded);
  const categories = ALL_CATEGORIES;
  const articles: Article[] = [];

  for (let i = 0; i < target; i++) {
    const category = categories[i % categories.length];
    articles.push(generateMockArticle(category));
  }

  // Assign related articles
  articles.forEach((article, idx) => {
    const related = articles
      .filter((a, i) => i !== idx && a.category === article.category)
      .slice(0, 3)
      .map(a => a.id);
    article.relatedIds = related;
  });

  return articles;
}

export function getArticleBody(article: Article): string {
  return generateFullArticle(article.summary, article.category);
}
