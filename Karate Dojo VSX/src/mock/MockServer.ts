import * as http from 'http';
import { randomUUID } from 'crypto';

export interface MockRoute {
  id: string;
  method: string;
  path: string;
  status: number;
  body: string;
  headers: Record<string, string>;
}

export interface RequestLogEntry {
  id: string;
  method: string;
  path: string;
  query: string;
  headers: Record<string, string>;
  body: string;
  matchedRoute: boolean;
  responseStatus: number;
  timestamp: number;
}

export class MockServer {
  private server?: http.Server;
  private routes: MockRoute[] = [];
  private port = 9876;
  private requestLog: RequestLogEntry[] = [];
  private recording = false;
  private recordingSession: RequestLogEntry[] = [];
  private onRequestCallback?: (entry: RequestLogEntry) => void;

  isRunning(): boolean {
    return this.server?.listening || false;
  }

  isRecording(): boolean {
    return this.recording;
  }

  getPort(): number {
    return this.port;
  }

  getRoutes(): MockRoute[] {
    return [...this.routes];
  }

  getRequestLog(): RequestLogEntry[] {
    return [...this.requestLog];
  }

  getRecordingSession(): RequestLogEntry[] {
    return [...this.recordingSession];
  }

  onRequest(callback: (entry: RequestLogEntry) => void) {
    this.onRequestCallback = callback;
  }

  startRecording() {
    this.recording = true;
    this.recordingSession = [];
  }

  stopRecording(): RequestLogEntry[] {
    this.recording = false;
    return [...this.recordingSession];
  }

  clearLog() {
    this.requestLog = [];
  }

  addRoute(method: string, path: string, status: number, body: string, headers?: Record<string, string>) {
    this.routes.push({
      id: randomUUID(),
      method: method.toUpperCase(),
      path: path.startsWith('/') ? path : `/${path}`,
      status,
      body,
      headers: headers || { 'Content-Type': 'application/json' },
    });
  }

  removeRoute(id: string) {
    this.routes = this.routes.filter(r => r.id !== id);
  }

  async start(port: number = 9876): Promise<void> {
    if (this.server?.listening) {
      this.stop();
    }
    this.port = port;
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => this.handleRequest(req, res));
      this.server.on('error', reject);
      this.server.listen(port, () => resolve());
    });
  }

  stop() {
    if (this.server) {
      this.server.close();
      this.server = undefined;
    }
    this.recording = false;
  }

  private handleRequest(req: http.IncomingMessage, res: http.ServerResponse) {
    const method = (req.method || 'GET').toUpperCase();
    const fullUrl = req.url || '/';
    const [urlPath, queryString] = fullUrl.split('?');
    const reqHeaders: Record<string, string> = {};
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') { reqHeaders[key] = value; }
      else if (Array.isArray(value)) { reqHeaders[key] = value.join(', '); }
    }

    // Collect body.
    const bodyChunks: Buffer[] = [];
    req.on('data', (chunk) => bodyChunks.push(chunk));
    req.on('end', () => {
      const bodyStr = Buffer.concat(bodyChunks).toString('utf-8');

      // CORS preflight.
      if (method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': '*',
        });
        res.end();
        return;
      }

      // Find matching route.
      const route = this.routes.find(r =>
        r.method === method && this.pathMatches(urlPath, r.path)
      );

      let responseStatus: number;
      if (route) {
        const headers: Record<string, string> = {
          'Access-Control-Allow-Origin': '*',
          ...route.headers,
        };
        responseStatus = route.status;
        res.writeHead(route.status, headers);
        res.end(route.body);
      } else {
        responseStatus = 404;
        res.writeHead(404, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify({
          error: 'No mock route configured',
          method,
          path: urlPath,
          availableRoutes: this.routes.map(r => `${r.method} ${r.path}`),
        }));
      }

      // Log the request.
      const entry: RequestLogEntry = {
        id: randomUUID(),
        method,
        path: urlPath,
        query: queryString || '',
        headers: reqHeaders,
        body: bodyStr,
        matchedRoute: !!route,
        responseStatus,
        timestamp: Date.now(),
      };

      this.requestLog.push(entry);
      if (this.requestLog.length > 500) {
        this.requestLog = this.requestLog.slice(-250);
      }

      if (this.recording) {
        this.recordingSession.push(entry);
      }

      if (this.onRequestCallback) {
        try { this.onRequestCallback(entry); } catch {}
      }
    });
  }

  private pathMatches(requestPath: string, routePath: string): boolean {
    if (requestPath === routePath) { return true; }
    const routeParts = routePath.split('/');
    const reqParts = requestPath.split('/');
    if (routeParts.length !== reqParts.length) { return false; }
    return routeParts.every((part, i) =>
      part.startsWith('{') || part === reqParts[i]
    );
  }

  /** Generate a Karate .feature from a recording session. */
  generateFeatureFromSession(session?: RequestLogEntry[]): string {
    const entries = session || this.recordingSession;
    if (entries.length === 0) { return '# No hay requests grabadas'; }

    const lines: string[] = [
      'Feature: Requests grabadas desde Mock Server',
      '  Generado automáticamente por Karate Dojo',
      '',
      '  Background:',
      `    * url 'http://localhost:${this.port}'`,
      '',
    ];

    entries.forEach((entry, i) => {
      lines.push(`  Scenario: Request ${i + 1} - ${entry.method} ${entry.path}`);
      lines.push(`    Given path '${entry.path}'`);

      if (entry.query) {
        const params = new URLSearchParams(entry.query);
        params.forEach((value, key) => {
          lines.push(`    And param ${key} = '${value}'`);
        });
      }

      // Relevant headers (skip common ones).
      const skipHeaders = new Set(['host', 'connection', 'content-length', 'accept-encoding', 'user-agent']);
      for (const [key, value] of Object.entries(entry.headers)) {
        if (!skipHeaders.has(key.toLowerCase())) {
          lines.push(`    And header ${key} = '${value}'`);
        }
      }

      if (entry.body) {
        try {
          const parsed = JSON.parse(entry.body);
          lines.push(`    And request ${JSON.stringify(parsed)}`);
        } catch {
          lines.push(`    And request '${entry.body.replace(/'/g, "\\'")}'`);
        }
      }

      lines.push(`    When method ${entry.method.toLowerCase()}`);
      lines.push(`    Then status ${entry.responseStatus}`);
      lines.push('');
    });

    return lines.join('\n');
  }
}
