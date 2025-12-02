/**
 * Device Description Parser for Sony Bravia devices
 */
import type {
  BraviaDevice,
  BraviaDeviceInfo,
  BraviaService,
  BraviaServiceType,
} from '../types/device.js';
import type { BraviaSSDPResponse } from '../types/ssdp.js';

/**
 * Known Sony Bravia services
 */
const KNOWN_SERVICES: readonly BraviaServiceType[] = [
  'guide',
  'system',
  'avContent',
  'audio',
  'videoScreen',
  'appControl',
] as const;

/**
 * Regular expression patterns for parsing device description XML
 */
const XML_PATTERNS = {
  friendlyName: /<friendlyName>([^<]*)<\/friendlyName>/i,
  manufacturer: /<manufacturer>([^<]*)<\/manufacturer>/i,
  modelName: /<modelName>([^<]*)<\/modelName>/i,
  modelDescription: /<modelDescription>([^<]*)<\/modelDescription>/i,
  modelNumber: /<modelNumber>([^<]*)<\/modelNumber>/i,
  udn: /<UDN>([^<]*)<\/UDN>/i,
  serialNumber: /<serialNumber>([^<]*)<\/serialNumber>/i,
  scalarWebApiUrl: /<av:X_ScalarWebAPI_BaseURL>([^<]*)<\/av:X_ScalarWebAPI_BaseURL>/i,
  scalarWebApiServices: /<av:X_ScalarWebAPI_ServiceList>([\s\S]*?)<\/av:X_ScalarWebAPI_ServiceList>/i,
  serviceName: /<av:X_ScalarWebAPI_ServiceType>([^<]*)<\/av:X_ScalarWebAPI_ServiceType>/gi,
} as const;

/**
 * Extracts a value from XML using a regex pattern
 */
function extractXmlValue(
  xml: string,
  pattern: RegExp
): string | undefined {
  const match = pattern.exec(xml);
  return match?.[1]?.trim();
}

/**
 * Extracts all service names from the service list
 */
function extractServices(xml: string): readonly BraviaService[] {
  const serviceList = extractXmlValue(xml, XML_PATTERNS.scalarWebApiServices);
  if (serviceList === undefined || serviceList === '') {
    // Return default services if none found
    return KNOWN_SERVICES.map((name) => ({
      name,
      path: `/sony/${name}`,
    }));
  }

  const services: BraviaService[] = [];
  const namePattern = /<av:X_ScalarWebAPI_ServiceType>([^<]*)<\/av:X_ScalarWebAPI_ServiceType>/gi;
  let match: RegExpExecArray | null;

  while ((match = namePattern.exec(serviceList)) !== null) {
    const serviceName = match[1]?.trim();
    if (serviceName !== undefined && serviceName !== '' && isValidServiceType(serviceName)) {
      services.push({
        name: serviceName,
        path: `/sony/${serviceName}`,
      });
    }
  }

  return services.length > 0
    ? services
    : KNOWN_SERVICES.map((name) => ({ name, path: `/sony/${name}` }));
}

/**
 * Type guard for BraviaServiceType
 */
function isValidServiceType(value: string): value is BraviaServiceType {
  return (KNOWN_SERVICES as readonly string[]).includes(value);
}

/**
 * Parses device description XML into structured device info
 */
function parseDeviceInfo(xml: string): BraviaDeviceInfo | null {
  const friendlyName = extractXmlValue(xml, XML_PATTERNS.friendlyName);
  const manufacturer = extractXmlValue(xml, XML_PATTERNS.manufacturer);
  const modelName = extractXmlValue(xml, XML_PATTERNS.modelName);
  const udn = extractXmlValue(xml, XML_PATTERNS.udn);

  if (
    friendlyName === undefined ||
    friendlyName === '' ||
    manufacturer === undefined ||
    manufacturer === '' ||
    modelName === undefined ||
    modelName === '' ||
    udn === undefined ||
    udn === ''
  ) {
    return null;
  }

  const baseDeviceInfo: BraviaDeviceInfo = {
    friendlyName,
    manufacturer,
    modelName,
    udn,
  };

  const modelDescription = extractXmlValue(xml, XML_PATTERNS.modelDescription);
  const modelNumber = extractXmlValue(xml, XML_PATTERNS.modelNumber);
  const serialNumber = extractXmlValue(xml, XML_PATTERNS.serialNumber);

  // Build final device info with all available optional fields
  return {
    ...baseDeviceInfo,
    ...(modelDescription !== undefined && modelDescription !== '' ? { modelDescription } : {}),
    ...(modelNumber !== undefined && modelNumber !== '' ? { modelNumber } : {}),
    ...(serialNumber !== undefined && serialNumber !== '' ? { serialNumber } : {}),
  };
}

/**
 * Extracts IP address and port from a location URL
 */
function parseLocationUrl(location: string): { ip: string; port: number } | null {
  try {
    const url = new URL(location);
    return {
      ip: url.hostname,
      port: url.port ? parseInt(url.port, 10) : 80,
    };
  } catch {
    return null;
  }
}

/**
 * Fetches and parses the device description XML
 */
export async function fetchDeviceDescription(
  location: string
): Promise<string | null> {
  try {
    const response = await fetch(location, {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return null;
    }

    return await response.text();
  } catch {
    return null;
  }
}

/**
 * Creates a BraviaDevice from an SSDP response
 */
export async function createBraviaDevice(
  ssdpResponse: BraviaSSDPResponse
): Promise<BraviaDevice | null> {
  const locationInfo = parseLocationUrl(ssdpResponse.location);
  if (locationInfo === null) {
    return null;
  }

  const descriptionXml = await fetchDeviceDescription(ssdpResponse.location);
  if (descriptionXml === null) {
    return null;
  }

  const deviceInfo = parseDeviceInfo(descriptionXml);
  if (deviceInfo === null) {
    return null;
  }

  const services = extractServices(descriptionXml);
  const scalarWebApiUrl = extractXmlValue(descriptionXml, XML_PATTERNS.scalarWebApiUrl);
  const apiBaseUrl =
    scalarWebApiUrl !== undefined && scalarWebApiUrl !== ''
      ? scalarWebApiUrl
      : `http://${locationInfo.ip}:${String(locationInfo.port)}/sony`;

  return {
    ipAddress: locationInfo.ip,
    port: locationInfo.port,
    deviceInfo,
    location: ssdpResponse.location,
    usn: ssdpResponse.usn,
    services,
    apiBaseUrl,
  };
}
