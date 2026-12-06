import type { Chapter } from '../types/curriculum';
import { cloudDeChapters } from './cloudDe';
import { awsDeChapters } from './awsDe';
import { dockerChapters } from './docker';
import { k8sChapters } from './kubernetes';
import { dataStackChapters } from './dataStack';
import { interviewDesignChapters } from './interviewDesign';
import { pyDataChapters } from './pyDataEng';
import { cloudNetAiChapters } from './cloudOpsPro';
import { projectsMulticloudChapters } from './projectsMulticloud';
import { terraformSreChapters } from './terraformSre';
import { interviewArenaChapters } from './interviewArena';
import { dataQualityFinopsChapters } from './dataQualityFinops';
import { linuxChapters } from './linux';
import { sqlPart1Chapters } from './sql/sqlPart1';
import { sqlPart2Chapters } from './sql/sqlPart2';
import { sqlPart3Chapters } from './sql/sqlPart3';
import { pythonPart1Chapters } from './python/pythonPart1';
import { pythonPart2Chapters } from './python/pythonPart2';
import { pythonPart3Chapters } from './python/pythonPart3';

export const allSqlChapters: Chapter[] = [
  ...sqlPart1Chapters,
  ...sqlPart2Chapters,
  ...sqlPart3Chapters,
];

export const allPythonChapters: Chapter[] = [
  ...pythonPart1Chapters,
  ...pythonPart2Chapters,
  ...pythonPart3Chapters,
];

export const allChapters: Chapter[] = [
  ...cloudDeChapters,
  ...awsDeChapters,
  ...dataStackChapters,
  ...pyDataChapters,
  ...cloudNetAiChapters,
  ...projectsMulticloudChapters,
  ...terraformSreChapters,
  ...interviewArenaChapters,
  ...dataQualityFinopsChapters,
  ...interviewDesignChapters,
  ...dockerChapters,
  ...k8sChapters,
  ...linuxChapters,
  ...allSqlChapters,
  ...allPythonChapters,
];
