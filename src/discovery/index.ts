/**
 * Sony Bravia Device Discovery
 * @module
 */

import type { DiscoveryOptions, DiscoveryResult, BraviaDevice } from '../types/device.js';
import { discoverSSDPDevices, DEFAULT_SSDP_CONFIG } from './ssdp.js';
import { createBraviaDevice } from './device.js';

export { DEFAULT_SSDP_CONFIG } from './ssdp.js';

/**
 * Discovers Sony Bravia devices on the local network using SSDP
 *
 * @param options - Discovery options
 * @returns Discovery result containing found devices
 *
 * @example
 * ```typescript
 * const result = await discover();
 * console.log(`Found ${result.count} devices`);
 * for (const device of result.devices) {
 *   console.log(`${device.deviceInfo.friendlyName} at ${device.ipAddress}`);
 * }
 * ```
 */
export async function discover(
  options?: DiscoveryOptions
): Promise<DiscoveryResult> {
  const startTime = Date.now();

  const ssdpOptions = {
    timeout: options?.timeout ?? DEFAULT_SSDP_CONFIG.timeout,
    mx: options?.mx ?? DEFAULT_SSDP_CONFIG.mx,
  };

  const ssdpResponses = await discoverSSDPDevices(ssdpOptions);

  // Fetch device details in parallel
  const devicePromises = ssdpResponses.map(createBraviaDevice);
  const deviceResults = await Promise.all(devicePromises);

  // Filter out null results
  const devices: readonly BraviaDevice[] = deviceResults.filter(
    (device): device is BraviaDevice => device !== null
  );

  const duration = Date.now() - startTime;

  return {
    devices,
    count: devices.length,
    duration,
  };
}

/**
 * Discovers devices and returns just the device list
 * Convenience function for simple use cases
 */
export async function discoverDevices(
  options?: DiscoveryOptions
): Promise<readonly BraviaDevice[]> {
  const result = await discover(options);
  return result.devices;
}
