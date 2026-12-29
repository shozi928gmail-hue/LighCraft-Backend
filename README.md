# LighCraft Backend 0.1

Node.js API bridge between the LighCraft website and a Pterodactyl game panel.

## What this version does
- `GET /health` — health check.
- `GET /api/servers` — lists servers from Pterodactyl.
- `POST /api/servers` — asks Pterodactyl to create a Minecraft server.
- Keeps the Pterodactyl Application API key on the backend, never in the browser.
- Applies RAM and disk limits configured in `.env`.

## What it does NOT do yet
- It does not provide a VPS, physical server, or 24/7 compute by itself.
- It does not include user accounts, billing, a public signup flow, or per-user authorization.
- It does not yet expose start/stop console commands or file management.
- A working Pterodactyl panel, configured node, free allocation, Minecraft egg, and valid panel API settings are required.

## Requirements
- Node.js 20 or newer.
- A working Pterodactyl panel with a configured Wings node.
- An existing Pterodactyl user, Minecraft Java egg, node allocation, and Application API key with server read/write permissions.

## Setup
1. Copy `.env.example` to `.env`.
2. Fill in every value. Do not share `.env` or your API keys.
3. Set `PTERO_ENVIRONMENT_JSON` to the exact variables required by your selected Minecraft egg. Egg variables differ; inspect the egg's startup variables in your panel.
4. Install dependencies: `npm install`
5. Start: `npm start`
6. Test `GET http://localhost:3000/health`.

## API examples

List:
```bash
curl http://localhost:3000/api/servers \\
  -H "x-lighcraft-key: YOUR_LC_API_KEY"
```

Create:
```bash
curl -X POST http://localhost:3000/api/servers \\
  -H "Content-Type: application/json" \\
  -H "x-lighcraft-key: YOUR_LC_API_KEY" \\
  -d '{"name":"My Survival","version":"1.21.11","ramMb":2048}'
```

## Important security notes
- Never put `PTERO_APPLICATION_KEY` or `LC_API_KEY` in HTML/JavaScript served to visitors.
- Use HTTPS in production.
- Restrict `ALLOWED_ORIGINS` to the exact website origin.
- This starter uses one shared API key for testing. Before public launch, add real user authentication, per-user ownership checks, rate limits, audit logs, and server quotas.
- Do not expose the Pterodactyl Application API directly to the browser.
