/**
 * SSDP Discovery Types
 */

/**
 * Represents the standard SSDP M-SEARCH parameters
 */
export interface SSDPSearchParams {
  /** Multicast address for SSDP */
  readonly multicastAddress: string;
  /** Port for SSDP */
  readonly port: number;
  /** Search target (ST header) */
  readonly searchTarget: string;
  /** Maximum wait time in seconds */
  readonly mx: number;
  /** Timeout for the discovery in milliseconds */
  readonly timeout: number;
}

/**
 * Raw SSDP response headers
 */
export interface SSDPResponseHeaders {
  readonly LOCATION?: string;
  readonly SERVER?: string;
  readonly ST?: string;
  readonly USN?: string;
  readonly 'CACHE-CONTROL'?: string;
  readonly EXT?: string;
  readonly DATE?: string;
  readonly [key: string]: string | undefined;
}

/**
 * Parsed SSDP response
 */
export interface SSDPResponse {
  /** Source IP address of the response */
  readonly address: string;
  /** Source port of the response */
  readonly port: number;
  /** Parsed headers from the response */
  readonly headers: SSDPResponseHeaders;
  /** Raw response data */
  readonly raw: string;
}

/**
 * Sony Bravia specific SSDP response
 */
export interface BraviaSSDPResponse extends SSDPResponse {
  /** Location URL of the device description */
  readonly location: string;
  /** Unique Service Name */
  readonly usn: string;
}
