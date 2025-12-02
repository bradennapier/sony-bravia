/**
 * SSDP Discovery Module for Sony Bravia devices
 */
import dgram from 'node:dgram';
import type {
  SSDPSearchParams,
  SSDPResponse,
  SSDPResponseHeaders,
  BraviaSSDPResponse,
} from '../types/ssdp.js';

/** Default SSDP configuration for Sony Bravia discovery */
export const DEFAULT_SSDP_CONFIG: SSDPSearchParams = {
  multicastAddress: '239.255.255.250',
  port: 1900,
  searchTarget: 'urn:schemas-sony-com:service:ScalarWebAPI:1',
  mx: 2,
  timeout: 5000,
} as const;

/**
 * Builds an SSDP M-SEARCH request message
 */
export function buildMSearchMessage(params: SSDPSearchParams): string {
  return [
    'M-SEARCH * HTTP/1.1',
    `HOST: ${params.multicastAddress}:${String(params.port)}`,
    'MAN: "ssdp:discover"',
    `MX: ${String(params.mx)}`,
    `ST: ${params.searchTarget}`,
    '',
    '',
  ].join('\r\n');
}

/**
 * Parses raw SSDP response data into structured headers
 */
export function parseSSDPResponse(
  data: string,
  rinfo: dgram.RemoteInfo
): SSDPResponse {
  const lines = data.split('\r\n');
  const headers: Record<string, string> = {};

  for (const line of lines) {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.substring(0, colonIndex).toUpperCase().trim();
      const value = line.substring(colonIndex + 1).trim();
      headers[key] = value;
    }
  }

  return {
    address: rinfo.address,
    port: rinfo.port,
    headers: headers as SSDPResponseHeaders,
    raw: data,
  };
}

/**
 * Validates and converts an SSDP response to a Bravia-specific response
 * Returns null if the response is not a valid Sony Bravia device
 */
export function toBraviaResponse(
  response: SSDPResponse
): BraviaSSDPResponse | null {
  const location = response.headers.LOCATION;
  const usn = response.headers.USN;

  if (location === undefined || location === '' || usn === undefined || usn === '') {
    return null;
  }

  // Verify it's a Sony ScalarWebAPI device
  const st = response.headers.ST;
  if (st === undefined || st === '' || (!st.includes('sony-com') && !st.includes('ScalarWebAPI'))) {
    return null;
  }

  return {
    ...response,
    location,
    usn,
  };
}

/**
 * Performs SSDP discovery for Sony Bravia devices
 * @param options - Optional configuration overrides
 * @returns Promise that resolves to array of discovered Bravia SSDP responses
 */
export async function discoverSSDPDevices(
  options?: Partial<SSDPSearchParams>
): Promise<readonly BraviaSSDPResponse[]> {
  const config: SSDPSearchParams = {
    ...DEFAULT_SSDP_CONFIG,
    ...options,
  };

  const message = buildMSearchMessage(config);
  const responses: BraviaSSDPResponse[] = [];
  const seenUSNs = new Set<string>();

  return new Promise((resolve, reject) => {
    const socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });

    const cleanup = (): void => {
      try {
        socket.close();
      } catch {
        // Socket may already be closed
      }
    };

    const timeoutId = setTimeout(() => {
      cleanup();
      resolve(responses);
    }, config.timeout);

    socket.on('error', (err) => {
      clearTimeout(timeoutId);
      cleanup();
      reject(err);
    });

    socket.on('message', (msg, rinfo) => {
      const data = msg.toString('utf8');
      const response = parseSSDPResponse(data, rinfo);
      const braviaResponse = toBraviaResponse(response);

      if (braviaResponse && !seenUSNs.has(braviaResponse.usn)) {
        seenUSNs.add(braviaResponse.usn);
        responses.push(braviaResponse);
      }
    });

    socket.bind(() => {
      socket.setMulticastTTL(2);
      socket.send(
        message,
        0,
        message.length,
        config.port,
        config.multicastAddress,
        (err) => {
          if (err) {
            clearTimeout(timeoutId);
            cleanup();
            reject(err);
          }
        }
      );
    });
  });
}
