import { describe, it, expect } from 'vitest';
import type {
  BraviaDevice,
  BraviaDeviceInfo,
  BraviaService,
  BraviaServiceType,
  DiscoveryOptions,
  DiscoveryResult,
} from '../types/device.js';

describe('Device Types', () => {
  describe('BraviaServiceType', () => {
    it('should accept valid service types', () => {
      const validTypes: BraviaServiceType[] = [
        'guide',
        'system',
        'avContent',
        'audio',
        'videoScreen',
        'appControl',
      ];

      expect(validTypes).toHaveLength(6);
    });
  });

  describe('BraviaService', () => {
    it('should create valid service object', () => {
      const service: BraviaService = {
        name: 'system',
        path: '/sony/system',
      };

      expect(service.name).toBe('system');
      expect(service.path).toBe('/sony/system');
    });
  });

  describe('BraviaDeviceInfo', () => {
    it('should create valid device info object', () => {
      const deviceInfo: BraviaDeviceInfo = {
        friendlyName: 'Sony BRAVIA TV',
        manufacturer: 'Sony Corporation',
        modelName: 'KD-55X900H',
        udn: 'uuid:12345678-1234-1234-1234-123456789abc',
      };

      expect(deviceInfo.friendlyName).toBe('Sony BRAVIA TV');
      expect(deviceInfo.manufacturer).toBe('Sony Corporation');
      expect(deviceInfo.modelName).toBe('KD-55X900H');
      expect(deviceInfo.udn).toContain('uuid:');
    });

    it('should support optional fields', () => {
      const deviceInfo: BraviaDeviceInfo = {
        friendlyName: 'Sony BRAVIA TV',
        manufacturer: 'Sony Corporation',
        modelName: 'KD-55X900H',
        modelDescription: 'Professional Display',
        modelNumber: '55X900H',
        udn: 'uuid:12345678-1234-1234-1234-123456789abc',
        serialNumber: 'ABC123',
      };

      expect(deviceInfo.modelDescription).toBe('Professional Display');
      expect(deviceInfo.modelNumber).toBe('55X900H');
      expect(deviceInfo.serialNumber).toBe('ABC123');
    });
  });

  describe('BraviaDevice', () => {
    it('should create valid device object', () => {
      const device: BraviaDevice = {
        ipAddress: '192.168.1.100',
        port: 80,
        deviceInfo: {
          friendlyName: 'Sony BRAVIA TV',
          manufacturer: 'Sony Corporation',
          modelName: 'KD-55X900H',
          udn: 'uuid:12345678-1234-1234-1234-123456789abc',
        },
        location: 'http://192.168.1.100:52323/dmr.xml',
        usn: 'uuid:12345678-1234-1234-1234-123456789abc::urn:schemas-sony-com:service:ScalarWebAPI:1',
        services: [
          { name: 'system', path: '/sony/system' },
          { name: 'avContent', path: '/sony/avContent' },
        ],
        apiBaseUrl: 'http://192.168.1.100/sony',
      };

      expect(device.ipAddress).toBe('192.168.1.100');
      expect(device.port).toBe(80);
      expect(device.services).toHaveLength(2);
      expect(device.apiBaseUrl).toBe('http://192.168.1.100/sony');
    });
  });

  describe('DiscoveryOptions', () => {
    it('should create valid discovery options', () => {
      const options: DiscoveryOptions = {
        timeout: 10000,
        mx: 5,
      };

      expect(options.timeout).toBe(10000);
      expect(options.mx).toBe(5);
    });

    it('should allow optional fields to be undefined', () => {
      const options: DiscoveryOptions = {};
      expect(options.timeout).toBeUndefined();
      expect(options.mx).toBeUndefined();
    });
  });

  describe('DiscoveryResult', () => {
    it('should create valid discovery result', () => {
      const result: DiscoveryResult = {
        devices: [],
        count: 0,
        duration: 5000,
      };

      expect(result.devices).toHaveLength(0);
      expect(result.count).toBe(0);
      expect(result.duration).toBe(5000);
    });

    it('should contain devices when found', () => {
      const device: BraviaDevice = {
        ipAddress: '192.168.1.100',
        port: 80,
        deviceInfo: {
          friendlyName: 'Sony BRAVIA TV',
          manufacturer: 'Sony Corporation',
          modelName: 'KD-55X900H',
          udn: 'uuid:12345678-1234-1234-1234-123456789abc',
        },
        location: 'http://192.168.1.100:52323/dmr.xml',
        usn: 'uuid:12345678-1234-1234-1234-123456789abc',
        services: [],
        apiBaseUrl: 'http://192.168.1.100/sony',
      };

      const result: DiscoveryResult = {
        devices: [device],
        count: 1,
        duration: 3500,
      };

      expect(result.devices).toHaveLength(1);
      expect(result.count).toBe(1);
      expect(result.devices[0]?.ipAddress).toBe('192.168.1.100');
    });
  });
});
