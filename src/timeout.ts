/**
 * Timeout management for Claude Code processes
 */

import type { Subprocess } from 'bun';

/**
 * Setup timeout handler for a Claude Code process.
 * Returns a cleanup function to cancel the timeout.
 *
 * Timeout strategy:
 * 1. Send SIGTERM
 * 2. Wait 5 seconds
 * 3. Send SIGKILL if process still alive
 *
 * @param proc - The spawned process
 * @param timeoutMs - Timeout in milliseconds
 * @param onTimeout - Callback to set timeout flag
 * @returns Cleanup function to cancel timeout timers
 */
export function setupTimeout(
  proc: Subprocess,
  timeoutMs: number,
  onTimeout: () => void,
): () => void {
  const killTimeout = setTimeout(() => {
    onTimeout();
    proc.kill('SIGTERM');

    // Grace period: 5 seconds before SIGKILL
    const forceKillTimeout = setTimeout(() => {
      try {
        proc.kill('SIGKILL');
      } catch {
        // Process may have already exited
      }
    }, 5_000);

    // Store forceKillTimeout so we can clear it in cleanup
    (killTimeout as any).forceKillTimeout = forceKillTimeout;
  }, timeoutMs);

  // Return cleanup function
  return () => {
    clearTimeout(killTimeout);
    const forceKillTimeout = (killTimeout as any).forceKillTimeout;
    if (forceKillTimeout) {
      clearTimeout(forceKillTimeout);
    }
  };
}
