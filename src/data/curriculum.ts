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
import { postgresPhase1Chapters } from './postgres/phase1Beginner';
import { postgresPhase2Chapters } from './postgres/phase2Intermediate';
import { postgresPhase3Chapters } from './postgres/phase3UpperIntermediate';
import { postgresPhase4Chapters } from './postgres/phase4Advanced';
import { postgresPhase5Chapters } from './postgres/phase5Complete';
import { dbmsPart1Chapters } from './dbms/dbmsPart1';
import { dbmsPart2Chapters } from './dbms/dbmsPart2';
import { dbmsPart3Chapters } from './dbms/dbmsPart3';
import { mysqlPart1Chapters } from './mysql/mysqlPart1';
import { mysqlPart2Chapters } from './mysql/mysqlPart2';
import { oraclePart1Chapters } from './oracle/oraclePart1';
import { oraclePart2Chapters } from './oracle/oraclePart2';
import { sqlServerPart1Chapters } from './sqlserver/sqlServerPart1';
import { sqlServerPart2Chapters } from './sqlserver/sqlServerPart2';
import { snowflakePart1Chapters } from './snowflake/snowflakePart1';
import { snowflakePart2Chapters } from './snowflake/snowflakePart2';
import { databricksPart1Chapters } from './databricks/databricksPart1';
import { databricksPart2Chapters } from './databricks/databricksPart2';
import { awsPart1Chapters } from './aws/awsPart1';
import { awsPart2Chapters } from './aws/awsPart2';
import { azurePart1Chapters } from './azure/azurePart1';
import { azurePart2Chapters } from './azure/azurePart2';
import { python3Part1Chapters } from './python3/pythonPart1';
import { python3Part2Chapters } from './python3/pythonPart2';

// Active PostgreSQL track (legacy tracks kept hidden in src/data/sql)
export const allSqlChapters: Chapter[] = [
  ...postgresPhase1Chapters,
  ...postgresPhase2Chapters,
  ...postgresPhase3Chapters,
  ...postgresPhase4Chapters,
  ...postgresPhase5Chapters,
];

export const allDbmsChapters: Chapter[] = [
  ...dbmsPart1Chapters,
  ...dbmsPart2Chapters,
  ...dbmsPart3Chapters,
];

export const allMysqlChapters: Chapter[] = [
  ...mysqlPart1Chapters,
  ...mysqlPart2Chapters,
];

export const allOracleChapters: Chapter[] = [
  ...oraclePart1Chapters,
  ...oraclePart2Chapters,
];

export const allSqlServerChapters: Chapter[] = [
  ...sqlServerPart1Chapters,
  ...sqlServerPart2Chapters,
];

export const allSnowflakeChapters: Chapter[] = [
  ...snowflakePart1Chapters,
  ...snowflakePart2Chapters,
];

export const allDatabricksChapters: Chapter[] = [
  ...databricksPart1Chapters,
  ...databricksPart2Chapters,
];

export const allAwsChapters: Chapter[] = [
  ...awsPart1Chapters,
  ...awsPart2Chapters,
];

export const allAzureChapters: Chapter[] = [
  ...azurePart1Chapters,
  ...azurePart2Chapters,
];

// Active Python 3.12+ track (legacy tracks kept hidden in src/data/python)
export const allPythonChapters: Chapter[] = [
  ...python3Part1Chapters,
  ...python3Part2Chapters,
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
  ...allMysqlChapters,
  ...allOracleChapters,
  ...allSqlServerChapters,
  ...allSnowflakeChapters,
  ...allDatabricksChapters,
  ...allAwsChapters,
  ...allAzureChapters,
  ...allDbmsChapters,
  ...allPythonChapters,
];
