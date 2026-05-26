export interface EnvVaultOptions {
    inject: boolean;
    secretValuePrefix: string;
    key: Buffer;
    bail: boolean;
}
export declare function loadKeyFromFile(filename: string): Buffer;
export declare function loadKeyFromEnv(value: string): Buffer;
type VaultEnvManifest = Record<string, string | undefined>;
export declare function decryptEnv(options: Partial<EnvVaultOptions> | Buffer): VaultEnvManifest;
export declare function injectEnv(options: EnvVaultOptions | Buffer): VaultEnvManifest;
export {};
