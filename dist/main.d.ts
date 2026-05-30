export interface EnvVaultOptions {
    inject: boolean;
    secretValuePrefix: string;
    key: Buffer;
    bail: boolean;
}
export declare function loadKeyFromFile(filename: string): Buffer;
export declare function loadKeyFromEnv(value: string): Buffer;
type VaultEnvManifest = Record<string, string | undefined>;
export declare function decryptEnv(options: Partial<EnvVaultOptions>): VaultEnvManifest;
export declare function decryptEnv(key: Buffer): VaultEnvManifest;
export declare function injectEnv(options: Partial<Omit<EnvVaultOptions, 'inject'>>): VaultEnvManifest;
export declare function injectEnv(key: Buffer): VaultEnvManifest;
export {};
