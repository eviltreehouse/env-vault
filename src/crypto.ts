import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export const ALG = 'aes-256-gcm';
export const KEY_LENGTH = 32;
const IV_LENGTH = 12;
const GCMTAG_LENGTH = 16;

export function cipherValue(key: Buffer, value: string): string {
    if (key.length !== KEY_LENGTH) {
        throw new Error(`Provided key length is not ${KEY_LENGTH}`);
    }

    const iv = randomBytes(IV_LENGTH);
    const ciph = createCipheriv(ALG, key, iv);

    let ev = ciph.update(value, 'utf8', 'hex');
    ev += ciph.final('hex');
    const gcmTag = ciph.getAuthTag();

    const eBuf = Buffer.concat([
        iv,
        gcmTag,
        Buffer.from(ev, 'hex'),
    ]);

    return eBuf.toString('base64url');
}

export function decipherValue(key: Buffer, encryptedValueBase64UrlSafe: string): string {
    if (key.length !== KEY_LENGTH) {
        throw new Error(`Provided key length is not ${KEY_LENGTH} (${key.length})`);
    }

    let src: Buffer;
    try {
        src = Buffer.from(encryptedValueBase64UrlSafe, 'base64url');
    } catch (err: unknown) {
        throw new Error('Failed to decode value, not valid Base64UrlSafe string');
    }

    if (src.length < (IV_LENGTH + GCMTAG_LENGTH + 1)) {
        throw new Error('Value does not contain any encrypted data');
    }

    const iv = src.subarray(0, IV_LENGTH);
    const gcmTag = src.subarray(IV_LENGTH, IV_LENGTH + GCMTAG_LENGTH);
    const data = src.subarray(IV_LENGTH + GCMTAG_LENGTH);

    try {
        const deciph = createDecipheriv(ALG, key, iv);
        deciph.setAuthTag(gcmTag);

        let raw = deciph.update(data.toString('hex'), 'hex', 'utf8');
        raw += deciph.final('utf8');

        return raw;
    } catch (err: unknown) {
        throw new Error('Failed to decrypt value');
    }
}