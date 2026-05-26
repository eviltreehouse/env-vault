import { decipherValue } from './crypto';

export interface EnvVaultOptions {
    inject: boolean,
    secretValuePrefix: string,
    key: Buffer
};

const DEFAULT_PREFIX = 'SECRET;';

export function decryptEnv(options: Partial<EnvVaultOptions> | Buffer): Record<string,string> {
    let finalOptions: EnvVaultOptions = {
        inject: false,
        secretValuePrefix: DEFAULT_PREFIX,
        key: Buffer.from([])
    };

    if (options instanceof Buffer) {
        finalOptions.key = options;
    } else {
        finalOptions = options as EnvVaultOptions;
        finalOptions.inject = finalOptions.inject === true;
        finalOptions.secretValuePrefix = finalOptions.secretValuePrefix ?? DEFAULT_PREFIX;
    }

    const unlocked: Record<string, string> = {};

    for (const key of Object.keys(process.env)) {
        if (key.startsWith(finalOptions.secretValuePrefix)) {
            const value = (process.env[key] ?? '').substring(finalOptions.secretValuePrefix.length);
            const unlockedValue = decipherValue(finalOptions.key, value);
            unlocked[key] = unlockedValue;
        }
    }

    if (finalOptions.inject) {
        // update process.env inline with the decrypted values
        for (const key of Object.keys(unlocked)) {
            process.env[key] = unlocked[key];
        }
    }

    // return the unlocked values
    return unlocked;
}

export function injectEnv(options: EnvVaultOptions | Buffer): Record<string, string> {
    let finalOptions: EnvVaultOptions = {
        key: Buffer.from([]),
        inject: true,
        secretValuePrefix: DEFAULT_PREFIX
    };

    if (options instanceof Buffer) {
        finalOptions.key = options;
    } else {
        finalOptions = options as EnvVaultOptions;
        finalOptions.inject = true;
        finalOptions.secretValuePrefix = finalOptions.secretValuePrefix ?? DEFAULT_PREFIX;
    }

    return decryptEnv(finalOptions);
}