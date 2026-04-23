/**
 * Copy helper — resolves dot-notated keys from the Prompt Spine SSOT.
 * In dev, missing keys surface as "[missing copy: <key>]".
 * In prod, a safe generic fallback is returned.
 */
import { workcentralPromptSpine } from '@/content/promptSpine/workcentralPromptSpine';

function resolve(obj: any, path: string): string | undefined {
  return path.split('.').reduce((acc, part) => acc?.[part], obj);
}

function interpolate(template: string, params?: Record<string, any>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    return params[key] !== undefined ? String(params[key]) : `{${key}}`;
  });
}

/**
 * Retrieve governed copy by dot-notated key with optional param interpolation.
 * @example copy("errors.actionFailed", { action: "save settings" })
 */
export function copy(key: string, params?: Record<string, any>): string {
  const raw = resolve(workcentralPromptSpine, key);
  if (typeof raw === 'string') {
    return interpolate(raw, params);
  }
  // Fallback
  if (import.meta.env.DEV) {
    return `[missing copy: ${key}]`;
  }
  return 'Something went wrong. Please try again.';
}

/**
 * Check if a key exists in the spine.
 */
export function copyExists(key: string): boolean {
  return typeof resolve(workcentralPromptSpine, key) === 'string';
}
