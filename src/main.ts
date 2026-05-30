import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { decipherValue } from './crypto';

export interface EnvVaultOptions {
    inject: boolean,
    secretValuePrefix: string,
    key: Buffer,
    bail: boolean
};

const DEFAULT_PREFIX = 'SECRET;';

export function loadKeyFromFile(filename: string): Buffer {
    const raw = readFileSync(resolve(filename));
    return Buffer.from(raw.toString('utf8'), 'base64url');
}

export function loadKeyFromEnv(value: string): Buffer {
    return Buffer.from(value, 'base64url');
}

type VaultEnvManifest = Record<string, string | undefined>;

export function decryptEnv(options: Partial<EnvVaultOptions>): VaultEnvManifest;
export function decryptEnv(key: Buffer): VaultEnvManifest;
export function decryptEnv(options: Partial<EnvVaultOptions> | Buffer): VaultEnvManifest {
    let finalOptions: EnvVaultOptions = {
        inject: false,
        bail: true,
        secretValuePrefix: DEFAULT_PREFIX,
        key: Buffer.from([])
    };

    if (options instanceof Buffer) {
        finalOptions.key = options;
    } else {
        finalOptions = options as EnvVaultOptions;
        finalOptions.inject = finalOptions.inject === true;
        finalOptions.secretValuePrefix = finalOptions.secretValuePrefix ?? DEFAULT_PREFIX;
        finalOptions.bail = finalOptions.bail === false ? false : true;
    }

    const unlocked: Record<string, string | undefined> = {};

    for (const key of Object.keys(process.env)) {
        const val = process.env[key] ?? '';
        if (val.startsWith(finalOptions.secretValuePrefix)) {
            const truncVal = (val ?? '').substring(finalOptions.secretValuePrefix.length);
            let unlockedValue: string | undefined;
            try {
                unlockedValue = decipherValue(finalOptions.key, truncVal);

            } catch (err: unknown) {
                if (finalOptions.bail) {
                    // by default any failure will throw
                    throw new Error(`Failed to decrypt ${key}`);
                }

                // if bail=false, we will unset it and continue onward (up to the app to decide how to respond)
            }

            unlocked[key] = unlockedValue;
        } else {
            // pass-through everything else
            unlocked[key] = val;
        }
    }

    if (finalOptions.inject) {
        // update process.env inline with anything we've changed
        for (const key of Object.keys(unlocked)) {
            if (process.env[key] !== unlocked[key]) {
                process.env[key] = unlocked[key];
            }
        }
    }

    // return the new ENV (in case we didn't inject we need to fetch it manually)
    return unlocked;
}

export function injectEnv(options: Partial<Omit<EnvVaultOptions, 'inject'>>): VaultEnvManifest;
export function injectEnv(key: Buffer): VaultEnvManifest;
export function injectEnv(options: Partial<Omit<EnvVaultOptions, 'inject'>> | Buffer): VaultEnvManifest {
    let finalOptions: EnvVaultOptions = {
        key: Buffer.from([]),
        inject: true,
        secretValuePrefix: DEFAULT_PREFIX,
        bail: true
    };

    if (options instanceof Buffer) {
        finalOptions.key = options;
    } else {
        finalOptions = options as EnvVaultOptions;
        finalOptions.inject = true;
        finalOptions.secretValuePrefix = finalOptions.secretValuePrefix ?? DEFAULT_PREFIX;
        finalOptions.bail = finalOptions.bail === false ? false : true;
    }

    return decryptEnv(finalOptions);
}