import { describe, it, expect } from 'vitest';
import {
  buildMSearchMessage,
  parseSSDPResponse,
  toBraviaResponse,
  DEFAULT_SSDP_CONFIG,
} from '../discovery/ssdp.js';
import type { SSDPResponse } from '../types/ssdp.js';

describe('SSDP Discovery', () => {
  describe('buildMSearchMessage', () => {
    it('should build a valid M-SEARCH message', () => {
      const message = buildMSearchMessage(DEFAULT_SSDP_CONFIG);

      expect(message).toContain('M-SEARCH * HTTP/1.1');
      expect(message).toContain('HOST: 239.255.255.250:1900');
      expect(message).toContain('MAN: "ssdp:discover"');
      expect(message).toContain('MX: 2');
      expect(message).toContain('ST: urn:schemas-sony-com:service:ScalarWebAPI:1');
    });

    it('should use custom parameters when provided', () => {
      const customConfig = {
        ...DEFAULT_SSDP_CONFIG,
        mx: 5,
        timeout: 10000,
      };
      const message = buildMSearchMessage(customConfig);

      expect(message).toContain('MX: 5');
    });
  });

  describe('parseSSDPResponse', () => {
    it('should parse valid SSDP response headers', () => {
      const rawResponse = [
        'HTTP/1.1 200 OK',
        'CACHE-CONTROL: max-age=1800',
        'LOCATION: http://192.168.1.100:52323/dmr.xml',
        'SERVER: Linux/3.14.0 UPnP/1.0 Sony-Bravia/1.0',
        'ST: urn:schemas-sony-com:service:ScalarWebAPI:1',
        'USN: uuid:12345678-1234-1234-1234-123456789abc::urn:schemas-sony-com:service:ScalarWebAPI:1',
        '',
      ].join('\r\n');

      const rinfo = { address: '192.168.1.100', port: 1900, family: 'IPv4' as const, size: 0 };
      const result = parseSSDPResponse(rawResponse, rinfo);

      expect(result.address).toBe('192.168.1.100');
      expect(result.port).toBe(1900);
      expect(result.headers.LOCATION).toBe('http://192.168.1.100:52323/dmr.xml');
      expect(result.headers.ST).toBe('urn:schemas-sony-com:service:ScalarWebAPI:1');
      expect(result.headers.USN).toContain('uuid:');
    });

    it('should handle empty headers gracefully', () => {
      const rawResponse = 'HTTP/1.1 200 OK\r\n\r\n';
      const rinfo = { address: '192.168.1.100', port: 1900, family: 'IPv4' as const, size: 0 };
      const result = parseSSDPResponse(rawResponse, rinfo);

      expect(result.headers).toEqual({});
      expect(result.raw).toBe(rawResponse);
    });
  });

  describe('toBraviaResponse', () => {
    it('should return BraviaSSDPResponse for valid Sony device', () => {
      const ssdpResponse: SSDPResponse = {
        address: '192.168.1.100',
        port: 1900,
        headers: {
          LOCATION: 'http://192.168.1.100:52323/dmr.xml',
          ST: 'urn:schemas-sony-com:service:ScalarWebAPI:1',
          USN: 'uuid:12345678-1234-1234-1234-123456789abc::urn:schemas-sony-com:service:ScalarWebAPI:1',
        },
        raw: 'test',
      };

      const result = toBraviaResponse(ssdpResponse);

      expect(result).not.toBeNull();
      expect(result?.location).toBe('http://192.168.1.100:52323/dmr.xml');
      expect(result?.usn).toContain('uuid:');
    });

    it('should return null when LOCATION is missing', () => {
      const ssdpResponse: SSDPResponse = {
        address: '192.168.1.100',
        port: 1900,
        headers: {
          ST: 'urn:schemas-sony-com:service:ScalarWebAPI:1',
          USN: 'uuid:12345678-1234-1234-1234-123456789abc',
        },
        raw: 'test',
      };

      const result = toBraviaResponse(ssdpResponse);
      expect(result).toBeNull();
    });

    it('should return null when USN is missing', () => {
      const ssdpResponse: SSDPResponse = {
        address: '192.168.1.100',
        port: 1900,
        headers: {
          LOCATION: 'http://192.168.1.100:52323/dmr.xml',
          ST: 'urn:schemas-sony-com:service:ScalarWebAPI:1',
        },
        raw: 'test',
      };

      const result = toBraviaResponse(ssdpResponse);
      expect(result).toBeNull();
    });

    it('should return null for non-Sony devices', () => {
      const ssdpResponse: SSDPResponse = {
        address: '192.168.1.100',
        port: 1900,
        headers: {
          LOCATION: 'http://192.168.1.100:52323/dmr.xml',
          ST: 'urn:schemas-upnp-org:service:SomeService:1',
          USN: 'uuid:12345678-1234-1234-1234-123456789abc',
        },
        raw: 'test',
      };

      const result = toBraviaResponse(ssdpResponse);
      expect(result).toBeNull();
    });
  });

  describe('DEFAULT_SSDP_CONFIG', () => {
    it('should have correct default values', () => {
      expect(DEFAULT_SSDP_CONFIG.multicastAddress).toBe('239.255.255.250');
      expect(DEFAULT_SSDP_CONFIG.port).toBe(1900);
      expect(DEFAULT_SSDP_CONFIG.searchTarget).toBe('urn:schemas-sony-com:service:ScalarWebAPI:1');
      expect(DEFAULT_SSDP_CONFIG.mx).toBe(2);
      expect(DEFAULT_SSDP_CONFIG.timeout).toBe(5000);
    });
  });
});
