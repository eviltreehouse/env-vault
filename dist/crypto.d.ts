export declare const ALG = "aes-256-gcm";
export declare const KEY_LENGTH = 32;
export declare function cipherValue(key: Buffer, value: string): string;
export declare function decipherValue(key: Buffer, encryptedValueBase64UrlSafe: string): string;
