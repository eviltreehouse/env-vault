import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { decipherValue } from './crypto.js';
;
const DEFAULT_PREFIX = 'SECRET;';
export function loadKeyFromFile(filename) {
    const raw = readFileSync(resolve(filename));
    return Buffer.from(raw.toString('utf8'), 'base64url');
}
export function loadKeyFromEnv(value) {
    return Buffer.from(value, 'base64url');
}
export function decryptEnv(options) {
    let finalOptions = {
        inject: false,
        bail: true,
        secretValuePrefix: DEFAULT_PREFIX,
        key: Buffer.from([])
    };
    if (options instanceof Buffer) {
        finalOptions.key = options;
    }
    else {
        finalOptions = options;
        finalOptions.inject = finalOptions.inject === true;
        finalOptions.secretValuePrefix = finalOptions.secretValuePrefix ?? DEFAULT_PREFIX;
        finalOptions.bail = finalOptions.bail === false ? false : true;
    }
    const unlocked = {};
    for (const key of Object.keys(process.env)) {
        const val = process.env[key] ?? '';
        if (val.startsWith(finalOptions.secretValuePrefix)) {
            const truncVal = (val ?? '').substring(finalOptions.secretValuePrefix.length);
            let unlockedValue;
            try {
                unlockedValue = decipherValue(finalOptions.key, truncVal);
            }
            catch (err) {
                if (finalOptions.bail) {
                    throw new Error(`Failed to decrypt ${key}`);
                }
            }
            unlocked[key] = unlockedValue;
        }
        else {
            unlocked[key] = val;
        }
    }
    if (finalOptions.inject) {
        for (const key of Object.keys(unlocked)) {
            if (process.env[key] !== unlocked[key]) {
                process.env[key] = unlocked[key];
            }
        }
    }
    return unlocked;
}
export function injectEnv(options) {
    let finalOptions = {
        key: Buffer.from([]),
        inject: true,
        secretValuePrefix: DEFAULT_PREFIX,
        bail: true
    };
    if (options instanceof Buffer) {
        finalOptions.key = options;
    }
    else {
        finalOptions = options;
        finalOptions.inject = true;
        finalOptions.secretValuePrefix = finalOptions.secretValuePrefix ?? DEFAULT_PREFIX;
        finalOptions.bail = finalOptions.bail === false ? false : true;
    }
    return decryptEnv(finalOptions);
}
