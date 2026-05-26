export interface EnvVaultOptions {
    inject: boolean;
    secretValuePrefix: string;
    key: Buffer;
}
export declare function decryptEnv(options: Partial<EnvVaultOptions> | Buffer): Record<string, string>;
export declare function injectEnv(options: EnvVaultOptions | Buffer): Record<string, string>;
