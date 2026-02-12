export interface SwingEvent {
  id: string;
  timestamp: number;
  speed: number;
  angle: number;
  shotNumber: number;
}

export interface Session {
  id: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  totalShots: number;
  avgSpeed: number;
  maxSpeed: number;
  minSpeed: number;
  avgAngle: number;
  swings: SwingEvent[];
}

export interface SessionSummary {
  id: string;
  startTime: Date;
  duration: number;
  totalShots: number;
  avgSpeed: number;
  maxSpeed: number;
}
