#!/usr/bin/env bun
/**
 * Simple verification script for claude-code-executor
 */

import { execute } from './src/index';

console.log('Testing claude-code-executor...\n');

const result = await execute('Say hello and exit immediately', {
  timeout: 30000, // 30 seconds
});

console.log('Result:', result);

if (result.success) {
  console.log('\n✅ Test passed!');
  console.log(`Cost: $${result.costUsd}`);
  console.log(`Duration: ${result.durationMs}ms`);
} else {
  console.log('\n❌ Test failed!');
  console.log(`Error: ${result.error}`);
  if (result.rawOutput) {
    console.log(`Raw output: ${result.rawOutput.slice(0, 200)}`);
  }
}
