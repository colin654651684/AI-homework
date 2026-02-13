export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface HomeworkAnalysisResult {
  incorrectProblems: {
    box_2d: number[]; // [ymin, xmin, ymax, xmax] scaled 0-1000
    reason: string;
  }[];
  diagnosis: {
    corePainPoint: string;
    errorPatterns: string[];
  };
  deepAnalysis: {
    problemDescription: string;
    studentLogic: string;
    correctionLogic: string;
  };
  actionPlan: {
    teachingScript: string;
    recommendedTools: string;
  };
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface AnalysisError {
  message: string;
}