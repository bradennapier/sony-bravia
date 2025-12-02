#!/usr/bin/env node
/**
 * Sony Bravia CLI
 */
import { parseArgs } from 'node:util';
import { discover } from '../discovery/index.js';
import type { BraviaDevice } from '../types/device.js';

/** CLI command definitions */
type Command = 'discover' | 'help' | 'version';

interface ParsedArgs {
  command: Command;
  timeout: number | undefined;
  json: boolean;
}

/** CLI version */
const VERSION = '1.0.0';

/** CLI help text */
const HELP_TEXT = `
Sony Bravia CLI - Control Sony Bravia devices

Usage:
  sony <command> [options]

Commands:
  discover    Discover Sony Bravia devices on the local network
  help        Show this help message
  version     Show version information

Options:
  --timeout <ms>   Discovery timeout in milliseconds (default: 5000)
  --json           Output results as JSON

Examples:
  sony discover
  sony discover --timeout 10000
  sony discover --json
`;

/**
 * Parses command line arguments
 */
function parseCliArgs(): ParsedArgs {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      timeout: {
        type: 'string',
        short: 't',
      },
      json: {
        type: 'boolean',
        short: 'j',
        default: false,
      },
      help: {
        type: 'boolean',
        short: 'h',
        default: false,
      },
      version: {
        type: 'boolean',
        short: 'v',
        default: false,
      },
    },
  });

  // Handle flags first
  if (values.help) {
    return { command: 'help', timeout: undefined, json: false };
  }

  if (values.version) {
    return { command: 'version', timeout: undefined, json: false };
  }

  // Parse command from positionals
  const commandArg = positionals[0]?.toLowerCase();
  let command: Command;

  switch (commandArg) {
    case 'discover':
      command = 'discover';
      break;
    case 'help':
    case undefined:
      command = 'help';
      break;
    case 'version':
      command = 'version';
      break;
    default:
      console.error(`Unknown command: ${commandArg}`);
      command = 'help';
  }

  return {
    command,
    timeout: values.timeout !== undefined && values.timeout !== '' ? parseInt(values.timeout, 10) : undefined,
    json: values.json,
  };
}

/**
 * Formats a device for display
 */
function formatDevice(device: BraviaDevice, index: number): string {
  const lines = [
    `  ${String(index + 1)}. ${device.deviceInfo.friendlyName}`,
    `     Model: ${device.deviceInfo.modelName}`,
    `     IP: ${device.ipAddress}:${String(device.port)}`,
    `     Manufacturer: ${device.deviceInfo.manufacturer}`,
    `     Services: ${device.services.map((s) => s.name).join(', ')}`,
    `     API URL: ${device.apiBaseUrl}`,
  ];
  return lines.join('\n');
}

/**
 * Handles the discover command
 */
async function handleDiscover(args: ParsedArgs): Promise<void> {
  const timeout = args.timeout ?? 5000;

  if (!args.json) {
    console.log('🔍 Discovering Sony Bravia devices...\n');
  }

  try {
    const result = await discover({ timeout });

    if (args.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (result.count === 0) {
      console.log('No devices found.');
      console.log('\nTips:');
      console.log('  - Ensure your TV is powered on');
      console.log('  - Check that IP Control is enabled on the TV');
      console.log('  - Try increasing timeout with --timeout 10000');
      return;
    }

    console.log(`Found ${String(result.count)} device(s):\n`);

    for (let i = 0; i < result.devices.length; i++) {
      const device = result.devices[i];
      if (device !== undefined) {
        console.log(formatDevice(device, i));
        console.log();
      }
    }

    console.log(`Discovery completed in ${String(result.duration)}ms`);
  } catch (error) {
    if (args.json) {
      console.log(JSON.stringify({ error: String(error) }));
    } else {
      console.error('Discovery failed:', error instanceof Error ? error.message : error);
    }
    process.exit(1);
  }
}

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  const args = parseCliArgs();

  switch (args.command) {
    case 'discover':
      await handleDiscover(args);
      break;
    case 'version':
      console.log(`sony-bravia v${VERSION}`);
      break;
    case 'help':
    default:
      console.log(HELP_TEXT);
      break;
  }
}

// Run CLI
main().catch((error: unknown) => {
  console.error('Fatal error:', error instanceof Error ? error.message : error);
  process.exit(1);
});
