import { ALLOWED_IMAGE_ORIGINS } from '../data/constants.js';

export const sanitizeText = (value, maxLength = 240) => {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u200B-\u200F\uFEFF]/g, '')
    .trim()
    .slice(0, maxLength);
};

export const stripDangerousKeys = (input) => {
  if (Array.isArray(input)) return input.map(stripDangerousKeys);
  if (input && typeof input === 'object') {
    const clean = {};
    for (const key of Object.keys(input)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      clean[key] = stripDangerousKeys(input[key]);
    }
    return clean;
  }
  return input;
};

export const isValidSafeImageUrl = (url) => {
  if (typeof url !== 'string' || !url.trim()) return false;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ALLOWED_IMAGE_ORIGINS.includes(parsed.origin);
  } catch {
    return false;
  }
};

export const clampNumber = (val, min, max, fallback = min) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
};

export const validatePhone = (phone) => {
  const digits = sanitizeText(phone, 20).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15 ? digits : null;
};

export const validateEmail = (email) => {
  const clean = sanitizeText(email, 120).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean) ? clean : null;
};

export const safeStorageGet = (key, fallback, validator = null) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw.length > 500000) return fallback;
    const parsed = stripDangerousKeys(JSON.parse(raw));
    if (validator && !validator(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
};

export const safeStorageSet = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(stripDangerousKeys(value)));
    return true;
  } catch {
    return false;
  }
};

export const generateSecureHex = (byteLength = 16) => {
  try {
    if (window.crypto && window.crypto.getRandomValues) {
      const bytes = new Uint8Array(byteLength);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback for restricted non-secure preview sandboxes
  }
  return Array.from({ length: byteLength }, () =>
    Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
  ).join('');
};

export const sha256Hex = async (text) => {
  try {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Web Crypto subtle requires HTTPS or localhost; fallback for local HTTP LAN preview
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fallback-${(h >>> 0).toString(16)}`;
};

export const safeEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

export const isValidCartArray = (value) =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof item.productId === 'string' &&
      typeof item.key === 'string' &&
      Number.isFinite(Number(item.qty)) &&
      Number(item.qty) > 0
  );