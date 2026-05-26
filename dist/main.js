import { decipherValue } from './crypto';
;
const DEFAULT_PREFIX = 'SECRET;';
export function decryptEnv(options) {
    let finalOptions = {
        inject: false,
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
    }
    const unlocked = {};
    for (const key of Object.keys(process.env)) {
        if (key.startsWith(finalOptions.secretValuePrefix)) {
            const value = (process.env[key] ?? '').substring(finalOptions.secretValuePrefix.length);
            const unlockedValue = decipherValue(finalOptions.key, value);
            unlocked[key] = unlockedValue;
        }
    }
    if (finalOptions.inject) {
        for (const key of Object.keys(unlocked)) {
            process.env[key] = unlocked[key];
        }
    }
    return unlocked;
}
export function injectEnv(options) {
    let finalOptions = {
        key: Buffer.from([]),
        inject: true,
        secretValuePrefix: DEFAULT_PREFIX
    };
    if (options instanceof Buffer) {
        finalOptions.key = options;
    }
    else {
        finalOptions = options;
        finalOptions.inject = true;
        finalOptions.secretValuePrefix = finalOptions.secretValuePrefix ?? DEFAULT_PREFIX;
    }
    return decryptEnv(finalOptions);
}
