/**
 * Result parsing functions (pure, no side effects)
 */

import type { ClaudeCodeOutput, ExecutionResult } from './types';

/**
 * Parse Claude Code's JSON output.
 * Returns null if parsing fails.
 */
export function parseClaudeOutput(stdout: string): ClaudeCodeOutput | null {
  try {
    const trimmed = stdout.trim();
    if (!trimmed) return null;

    const parsed = JSON.parse(trimmed) as ClaudeCodeOutput;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Build ExecutionResult from parsed output.
 * Handles all error cases gracefully.
 */
export function buildResult(
  output: ClaudeCodeOutput | null,
  timedOut: boolean,
  durationMs: number,
  rawOutput: string,
): ExecutionResult {
  // Timeout case
  if (timedOut) {
    return {
      success: false,
      costUsd: output?.total_cost_usd ?? 0,
      durationMs,
      error: `Timed out after ${durationMs}ms`,
      rawOutput,
    };
  }

  // Failed to parse JSON
  if (!output) {
    return {
      success: false,
      costUsd: 0,
      durationMs,
      error: `Failed to parse JSON output: ${rawOutput.slice(0, 200)}`,
      rawOutput,
    };
  }

  // Success case
  if (output.subtype === 'success') {
    return {
      success: true,
      costUsd: output.total_cost_usd ?? 0,
      durationMs: output.duration_ms ?? durationMs,
      rawOutput,
    };
  }

  // Error case (subtype !== "success")
  return {
    success: false,
    costUsd: output.total_cost_usd ?? 0,
    durationMs: output.duration_ms ?? durationMs,
    error: `subtype: ${output.subtype ?? 'unknown'}`,
    rawOutput,
  };
}
