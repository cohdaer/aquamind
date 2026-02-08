export interface WaterLog {
  id: string;
  amount: number;
  beverage: string;
  timestamp: Date;
  icon: string;
}

export interface UserStats {
  dailyGoal: number;
  currentIntake: number;
  streakDays: number;
}

export enum ViewState {
  HOME = 'HOME',
  STATS = 'STATS',
  COMPARISON = 'COMPARISON',
  PROFILE = 'PROFILE'
}