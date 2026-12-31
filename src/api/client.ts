import type { APIRequestContext } from '@playwright/test';
import type { ApiResult } from './types';

/**
 * Thin typed wrapper over Playwright's request context.
 * Tests assert on status and body; nothing here hides a
 * failure behind a thrown exception, so negative tests
 * (401, 403, 410, 422) read the same as happy paths.
 */
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  /**
   * Paths are written as '/products' for readability, but a
   * leading slash would resolve against the host root and
   * drop the /api/v1 base path, so strip it here once.
   */
  private rel(path: string): string {
    return path.replace(/^\//, '');
  }

  async get<T = unknown>(path: string): Promise<ApiResult<T>> {
    return this.unwrap<T>(await this.request.get(this.rel(path)));
  }

  async post<T = unknown>(path: string, data?: unknown): Promise<ApiResult<T>> {
    return this.unwrap<T>(await this.request.post(this.rel(path), { data }));
  }

  async patch<T = unknown>(path: string, data?: unknown): Promise<ApiResult<T>> {
    return this.unwrap<T>(await this.request.patch(this.rel(path), { data }));
  }

  async delete<T = unknown>(path: string): Promise<ApiResult<T>> {
    return this.unwrap<T>(await this.request.delete(this.rel(path)));
  }

  async postMultipart<T = unknown>(
    path: string,
    multipart: Record<string, string | number | boolean | { name: string; mimeType: string; buffer: Buffer }>,
  ): Promise<ApiResult<T>> {
    return this.unwrap<T>(await this.request.post(this.rel(path), { multipart }));
  }

  private async unwrap<T>(response: { status(): number; text(): Promise<string> }): Promise<ApiResult<T>> {
    const text = await response.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = text;
    }
    return { status: response.status(), body: body as T };
  }
}
