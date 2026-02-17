import { AuditEntry } from '../types.js';
import { writeFileSync, appendFileSync, existsSync } from 'fs';

/**
 * Audit Logger - Observability Pillar
 * 
 * Logs every agent decision, action, and reasoning to a file.
 * This provides full transparency and traceability.
 */

export class AuditLogger {
  private entries: AuditEntry[] = [];
  private logFile = 'audit.log';

  log(step: string, agent: string, action: string, decision: any, reasoning: string): void {
    const entry: AuditEntry = {
      timestamp: new Date().toISOString(),
      step,
      agent,
      action,
      decision,
      reasoning
    };

    this.entries.push(entry);

    // Also write to file for persistence
    const logLine = `[${entry.timestamp}] ${entry.step} | ${entry.agent} | ${entry.action}\n  Decision: ${JSON.stringify(decision)}\n  Reasoning: ${reasoning}\n\n`;
    
    if (!existsSync(this.logFile)) {
      writeFileSync(this.logFile, '=== Obi\'s Training Assistant - Audit Log ===\n\n');
    }
    
    appendFileSync(this.logFile, logLine);
  }

  getEntries(): AuditEntry[] {
    return this.entries;
  }

  clear(): void {
    this.entries = [];
  }
}
