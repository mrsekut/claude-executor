/**
 * Type definitions for Claude Code Executor
 */

/** Options passed to execute() */
export type ExecuteOptions = {
  /** Working directory for Claude Code session (default: process.cwd()) */
  cwd?: string;

  /** Claude model to use (default: "sonnet") */
  model?: 'sonnet' | 'opus' | 'haiku' | string;

  /** Timeout in milliseconds (default: 300000 = 5 min) */
  timeout?: number;

  /** Permission mode (default: "dangerously-skip-permissions") */
  permissions?: 'dangerously-skip-permissions' | 'ask' | string;

  /** Environment variables to pass to Claude Code process */
  env?: Record<string, string>;

  /** Additional CLI flags to pass to `claude` command */
  extraFlags?: string[];
};

/** Result returned from execute() */
export type ExecutionResult = {
  /** Whether the execution succeeded */
  success: boolean;

  /** Cost in USD reported by Claude Code */
  costUsd: number;

  /** Duration in milliseconds */
  durationMs: number;

  /** Error message (only present when success=false) */
  error?: string;

  /** Raw stdout from Claude Code (for debugging) */
  rawOutput?: string;
};

/** Claude Code's JSON output format (internal) */
export type ClaudeCodeOutput = {
  subtype?: string;
  total_cost_usd?: number;
  duration_ms?: number;
  // May contain other fields
};

/** Spawn process configuration (internal) */
export type SpawnConfig = {
  args: string[];
  cwd: string;
  env: Record<string, string | undefined>;
  timeout: number;
};
