export interface StationFact {
  title: string;
  detail: string;
}

export interface StationData {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  era: string;
  timestamp: string;
  timeScalar: string; // e.g., "13.8 Ga" or "66 Ma"
  cosmicCalendarTime: string; // e.g., "Jan 1, 00:00:00"
  color: string;
  accentColor: string;
  glowColor: string;
  summary: string;
  narrative: string[];
  facts: StationFact[];
  curveProgress: number; // 0 to 1 along curve
  cameraOffset?: [number, number, number];
  lookAtOffset?: [number, number, number];
  soundPreset: 'bigbang' | 'firstlight' | 'firststars' | 'solarsystem' | 'earthmagma' | 'moonimpact' | 'oceanlife' | 'dinosaurs' | 'campfire' | 'civilization' | 'galaxy';
}

export interface UserProfile {
  userId: string;
  displayName: string;
  photoURL?: string;
  createdAt: string;
  lastActiveAt?: string;
  visitedStationIds: string[];
  favoriteStationId?: string;
}

export interface CosmicLog {
  id: string;
  userId: string;
  authorName: string;
  stationId: string;
  stationTitle: string;
  content: string;
  isPublic: boolean;
  likesCount: number;
  createdAt: string;
}

export interface StationReaction {
  id: string;
  stationId: string;
  userId: string;
  createdAt: string;
}

