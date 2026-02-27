/**
 * Core executor for Claude Code sessions
 */

import type { ExecuteOptions, ExecutionResult, SpawnConfig } from './types';
import { parseClaudeOutput, buildResult } from './parser';
import { setupTimeout } from './timeout';

/**
 * Build spawn configuration from options.
 * Pure function - merges options with defaults.
 */
export function buildSpawnConfig(
  prompt: string,
  options: ExecuteOptions = {},
): SpawnConfig {
  const cwd = options.cwd ?? process.cwd();
  const model = options.model ?? 'sonnet';
  const timeout = options.timeout ?? 300_000; // 5 minutes
  const permissions = options.permissions ?? 'dangerously-skip-permissions';
  const env = { ...process.env, ...options.env };

  const args = [
    'claude',
    '-p',
    prompt,
    '--output-format',
    'json',
    `--${permissions}`,
    '--model',
    model,
    ...(options.extraFlags ?? []),
  ];

  return { args, cwd, env, timeout };
}

/**
 * Execute a Claude Code session.
 *
 * @param prompt - The prompt to send to Claude Code
 * @param options - Execution options
 * @returns Promise resolving to execution result
 */
export async function execute(
  prompt: string,
  options?: ExecuteOptions,
): Promise<ExecutionResult> {
  const config = buildSpawnConfig(prompt, options);
  const startTime = Date.now();

  let timedOut = false;
  const onTimeout = () => {
    timedOut = true;
  };

  try {
    const proc = Bun.spawn(config.args, {
      cwd: config.cwd,
      stdout: 'pipe',
      stderr: 'pipe',
      env: config.env,
    });

    // Setup timeout handler
    const cleanup = setupTimeout(proc, config.timeout, onTimeout);

    try {
      // Drain both streams to prevent pipe deadlock
      const stdout = await new Response(proc.stdout).text();
      await new Response(proc.stderr).text();

      // Wait for process exit
      await proc.exited;

      const durationMs = Date.now() - startTime;

      // Parse result
      const output = parseClaudeOutput(stdout);
      return buildResult(output, timedOut, durationMs, stdout);
    } finally {
      // Always cleanup timeout timers
      cleanup();
    }
  } catch (error) {
    const durationMs = Date.now() - startTime;
    return {
      success: false,
      costUsd: 0,
      durationMs,
      error: `Failed to spawn process: ${error}`,
    };
  }
}
