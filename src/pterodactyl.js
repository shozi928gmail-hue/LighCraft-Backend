import { config } from './config.js';

async function request(path, options = {}) {
  const response = await fetch(`${config.pteroUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${config.pteroKey}`,
      Accept: 'application/vnd.pterodactyl.v1+json',
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    signal: AbortSignal.timeout(20000)
  });

  const text = await response.text();
  let body;
  try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }

  if (!response.ok) {
    const error = new Error(body?.errors?.[0]?.detail || `Pterodactyl API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

export async function listServers() {
  const data = await request('/api/application/servers?per_page=50&include=allocations');
  return (data.data || []).map(item => {
    const a = item.attributes || {};
    const allocations = a.relationships?.allocations?.data || [];
    const primary = allocations.find(x => x.attributes?.is_default)?.attributes || allocations[0]?.attributes;
    return {
      id: a.id,
      name: a.name,
      identifier: a.identifier,
      status: a.status || (a.suspended ? 'suspended' : 'unknown'),
      memoryMb: a.limits?.memory,
      address: primary?.ip ? `${primary.ip}:${primary.port}` : null
    };
  });
}

export async function createMinecraftServer({ name, ramMb, version }) {
  // The chosen Pterodactyl egg controls which environment variable names are valid.
  // We pass the configured egg environment and override common version keys if present.
  const environment = { ...config.environment };
  for (const key of ['MINECRAFT_VERSION', 'VANILLA_VERSION', 'MC_VERSION']) {
    if (key in environment) environment[key] = version;
  }

  const payload = {
    name,
    user: config.pteroUserId,
    egg: config.pteroEggId,
    docker_image: config.dockerImage,
    environment,
    limits: {
      memory: ramMb,
      swap: 0,
      disk: Math.min(config.maxDisk, Math.max(2048, ramMb * 3)),
      io: 500,
      cpu: config.maxCpu
    },
    feature_limits: { databases: 0, allocations: 1, backups: 1 },
    allocation: { default: config.pteroAllocationId },
    start_on_completion: true
  };

  const result = await request('/api/application/servers', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  const a = result.attributes || {};
  return {
    id: a.id,
    name: a.name,
    identifier: a.identifier,
    status: a.status || 'installing',
    message: 'Server creation accepted by Pterodactyl. Wait for installation to finish.'
  };
}
