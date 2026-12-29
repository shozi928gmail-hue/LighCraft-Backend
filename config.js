import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function positiveInt(name, fallback) {
  const n = Number(process.env[name] ?? fallback);
  if (!Number.isInteger(n) || n <= 0) throw new Error(`${name} must be a positive integer`);
  return n;
}

let environment = {};
try {
  environment = JSON.parse(process.env.PTERO_ENVIRONMENT_JSON || '{}');
  if (!environment || Array.isArray(environment) || typeof environment !== 'object') {
    throw new Error('must be a JSON object');
  }
} catch {
  throw new Error('PTERO_ENVIRONMENT_JSON must contain valid JSON object');
}

export const config = {
  port: positiveInt('PORT', 3000),
  pteroUrl: required('PTERO_URL').replace(/\/+$/, ''),
  pteroKey: required('PTERO_APPLICATION_KEY'),
  pteroUserId: positiveInt('PTERO_USER_ID', 1),
  pteroEggId: positiveInt('PTERO_EGG_ID', 1),
  pteroAllocationId: positiveInt('PTERO_ALLOCATION_ID', 1),
  dockerImage: required('PTERO_DOCKER_IMAGE'),
  maxRam: positiveInt('MAX_RAM_MB', 4096),
  minRam: positiveInt('MIN_RAM_MB', 1024),
  maxDisk: positiveInt('MAX_DISK_MB', 10240),
  maxCpu: positiveInt('MAX_CPU', 100),
  environment,
  origins: (process.env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean),
  apiKey: required('LC_API_KEY')
};
