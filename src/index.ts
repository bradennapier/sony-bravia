/**
 * Sony Bravia TypeScript Integration
 *
 * A strictly typed Node.js library for discovering and controlling
 * Sony Bravia displays using the IP Control REST API.
 *
 * @packageDocumentation
 */

// Export discovery functions
export { discover, discoverDevices, DEFAULT_SSDP_CONFIG } from './discovery/index.js';

// Export all types
export type {
  // SSDP types
  SSDPSearchParams,
  SSDPResponseHeaders,
  SSDPResponse,
  BraviaSSDPResponse,
  // Device types
  BraviaServiceType,
  BraviaService,
  BraviaDeviceInfo,
  BraviaDevice,
  DiscoveryOptions,
  DiscoveryResult,
} from './types/index.js';
