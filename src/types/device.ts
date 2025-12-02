/**
 * Sony Bravia Device Types
 */

/**
 * Available Sony Bravia API services
 */
export type BraviaServiceType =
  | 'guide'
  | 'system'
  | 'avContent'
  | 'audio'
  | 'videoScreen'
  | 'encryption'
  | 'recording'
  | 'appControl'
  | 'browser'
  | 'notification'
  | 'accessControl'
  | 'cec'
  | 'contentShare';

/**
 * Represents a service endpoint on a Sony Bravia device
 */
export interface BraviaService {
  /** Service name */
  readonly name: BraviaServiceType;
  /** Service endpoint path */
  readonly path: string;
}

/**
 * Device information from the description XML
 */
export interface BraviaDeviceInfo {
  /** Friendly name of the device */
  readonly friendlyName: string;
  /** Manufacturer name */
  readonly manufacturer: string;
  /** Model name */
  readonly modelName: string;
  /** Model description */
  readonly modelDescription?: string;
  /** Model number */
  readonly modelNumber?: string;
  /** Unique device number (UDN) */
  readonly udn: string;
  /** Serial number if available */
  readonly serialNumber?: string;
}

/**
 * Represents a discovered Sony Bravia device
 */
export interface BraviaDevice {
  /** Device IP address */
  readonly ipAddress: string;
  /** Port for the REST API (typically 80) */
  readonly port: number;
  /** Device information parsed from description XML */
  readonly deviceInfo: BraviaDeviceInfo;
  /** Location URL from SSDP response */
  readonly location: string;
  /** Unique Service Name from SSDP */
  readonly usn: string;
  /** Available API services */
  readonly services: readonly BraviaService[];
  /** Base URL for API calls */
  readonly apiBaseUrl: string;
}

/**
 * Discovery options
 */
export interface DiscoveryOptions {
  /** Timeout in milliseconds (default: 5000) */
  readonly timeout?: number;
  /** Maximum wait time in seconds for SSDP responses (default: 2) */
  readonly mx?: number;
}

/**
 * Discovery result
 */
export interface DiscoveryResult {
  /** List of discovered devices */
  readonly devices: readonly BraviaDevice[];
  /** Number of devices found */
  readonly count: number;
  /** Discovery duration in milliseconds */
  readonly duration: number;
}
