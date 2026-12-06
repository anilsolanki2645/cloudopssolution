import { SNOWFLAKE_TUTORIALS } from './tutorials/snowflakeTutorials';
import { AWS_TUTORIALS } from './tutorials/awsTutorials';
import { AZURE_TUTORIALS } from './tutorials/azureTutorials';
import { GCP_TUTORIALS } from './tutorials/gcpTutorials';
import { DATABRICKS_TUTORIALS } from './tutorials/databricksTutorials';
import { DBT_TUTORIALS } from './tutorials/dbtTutorials';

export type TutorialPlatform = 'Snowflake' | 'AWS' | 'Azure' | 'GCP' | 'Databricks' | 'dbt';

export interface TutorialStep {
  stepNumber: number;
  title: string;
  explanation: string;
  language: 'sql' | 'python' | 'bash';
  code: string;
  tip?: string;
}

export interface PlatformTutorial {
  id: string;
  platform: TutorialPlatform;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  title: string;
  summary: string;
  prerequisites: string[];
  outcome: string;
  steps: TutorialStep[];
}

export const PLATFORM_TUTORIALS: PlatformTutorial[] = [
  ...SNOWFLAKE_TUTORIALS,
  ...AWS_TUTORIALS,
  ...AZURE_TUTORIALS,
  ...GCP_TUTORIALS,
  ...DATABRICKS_TUTORIALS,
  ...DBT_TUTORIALS,
];
