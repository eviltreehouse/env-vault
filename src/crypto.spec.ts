import { randomBytes } from 'node:crypto';
import { cipherValue, decipherValue, KEY_LENGTH } from './crypto';

describe('crypto', () => {
    let testKey: Buffer;
    beforeAll(() => {
        testKey = randomBytes(KEY_LENGTH);
    });

    describe('cipherValue', () => {
        it('works', () => {
            const ciphValue = cipherValue(testKey, 'hello');
            expect(ciphValue).toMatch(/^[A-Za-z0-9-_]+$/);
        })
    });

    describe('decipherValue', () => {
        it('works', () => {
            const deciphValue = decipherValue(testKey, cipherValue(testKey, 'hello'));
            expect(deciphValue).toBe('hello');
        })
    })
});
