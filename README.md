# sony-bravia

TypeScript Node.js integration for the Sony Bravia IP Control REST API.

## Features

- 🔍 **SSDP Discovery** - Automatically discover Sony Bravia devices on your local network
- 📝 **Strictly Typed** - Full TypeScript support with comprehensive type definitions
- ⚡ **Modern** - Built for Node.js 24+ with ES modules

## Requirements

- Node.js >= 24
- pnpm (via corepack)

## Installation

```bash
# Enable corepack (if not already enabled)
corepack enable

# Install dependencies
pnpm install
```

## CLI Usage

The CLI provides a simple interface for discovering and interacting with Sony Bravia devices.

### Discover Devices

```bash
# Discover devices on the network
sony discover

# With custom timeout (in milliseconds)
sony discover --timeout 10000

# Output as JSON
sony discover --json
```

### Help

```bash
sony help
sony version
```

## Programmatic Usage

```typescript
import { discover, discoverDevices } from 'sony-bravia';

// Full discovery with metadata
const result = await discover({ timeout: 5000 });
console.log(`Found ${result.count} devices in ${result.duration}ms`);

for (const device of result.devices) {
  console.log(`${device.deviceInfo.friendlyName} at ${device.ipAddress}`);
  console.log(`Model: ${device.deviceInfo.modelName}`);
  console.log(`Services: ${device.services.map(s => s.name).join(', ')}`);
}

// Simple device list
const devices = await discoverDevices();
for (const device of devices) {
  console.log(device.apiBaseUrl);
}
```

## API Reference

### Types

#### `BraviaDevice`

Represents a discovered Sony Bravia device.

```typescript
interface BraviaDevice {
  ipAddress: string;
  port: number;
  deviceInfo: BraviaDeviceInfo;
  location: string;
  usn: string;
  services: readonly BraviaService[];
  apiBaseUrl: string;
}
```

#### `BraviaDeviceInfo`

Device information parsed from the device description.

```typescript
interface BraviaDeviceInfo {
  friendlyName: string;
  manufacturer: string;
  modelName: string;
  modelDescription?: string;
  modelNumber?: string;
  udn: string;
  serialNumber?: string;
}
```

#### `DiscoveryOptions`

Options for device discovery.

```typescript
interface DiscoveryOptions {
  timeout?: number;  // Timeout in milliseconds (default: 5000)
  mx?: number;       // SSDP MX value (default: 2)
}
```

### Functions

#### `discover(options?: DiscoveryOptions): Promise<DiscoveryResult>`

Discovers Sony Bravia devices on the local network using SSDP.

#### `discoverDevices(options?: DiscoveryOptions): Promise<readonly BraviaDevice[]>`

Convenience function that returns just the device list.

## Development

```bash
# Build
pnpm build

# Lint
pnpm lint

# Type check
pnpm typecheck

# Run tests
pnpm test

# Development mode
pnpm dev
```

## Sony IP Control API

This library implements discovery for devices supporting the Sony IP Control REST API. For more information about the API, see:

- [Sony IP Control Overview](https://pro-bravia.sony.net/develop/integrate/ip-control/)
- [REST API Specification](https://pro-bravia.sony.net/develop/integrate/rest-api/spec/)

## License

Apache-2.0
