#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { KEY_LENGTH } from './crypto.js';
import { cipherValue, decipherValue } from './crypto.js';
function usage() {
    console.log('Usage Examples:');
    console.log('');
    console.log('  - env-vault --create-key');
    console.log('  - cat credential.txt | env-vault --encrypt --key <keyfile> [--prefix "SECRET;"]');
    console.log('  - echo "SECRET;...." | env-vault --decrypt --key <keyfile> [--prefix "SECRET;"]');
    process.exit(127);
}
function getArg(argName, argv, defaultValue) {
    let rv;
    for (const [idx, arg] of Object.entries(argv)) {
        if (arg === `--${argName}`) {
            rv = argv[Number(idx) + 1];
            break;
        }
    }
    return rv === undefined ? defaultValue : rv;
}
function slurp(fd) {
    let desc;
    if (typeof fd === 'number') {
        desc = fd;
    }
    else {
        desc = path.resolve(fd);
        if (!existsSync(desc)) {
            throw new Error(`Cannot read: ${fd}`);
        }
    }
    const raw = readFileSync(desc, { encoding: 'utf8' });
    return Buffer.from(raw.trimEnd());
}
;
if (process.stdin.isTTY) {
    doBin({ argv: process.argv.slice(2) });
}
else {
    doBin({ piped: slurp(process.stdin.fd),
        argv: process.argv.slice(2)
    });
}
function doBin(binOpts) {
    const DEFAULT_SECRET_PREFIX = 'SECRET;';
    switch (binOpts.argv[0]) {
        case '--create-key': {
            const rand = randomBytes(KEY_LENGTH);
            console.log(rand.toString('base64url'));
            break;
        }
        case '--encrypt': {
            if (!binOpts.piped)
                return usage();
            const keyExp = getArg('key', binOpts.argv);
            const prefix = getArg('prefix', binOpts.argv, DEFAULT_SECRET_PREFIX);
            if (keyExp == undefined)
                return usage();
            const key = Buffer.from(slurp(keyExp).toString('utf8'), 'base64url');
            const vaultv = cipherValue(key, binOpts.piped.toString('utf8'));
            console.log(`${prefix ?? ''}${vaultv}`);
            break;
        }
        case '--decrypt': {
            if (!binOpts.piped)
                return usage();
            const keyExp = getArg('key', binOpts.argv);
            if (keyExp == undefined)
                return usage();
            const prefix = getArg('prefix', binOpts.argv, DEFAULT_SECRET_PREFIX);
            const key = Buffer.from(slurp(keyExp).toString('utf8'), 'base64url');
            let encv = binOpts.piped.toString('utf8');
            if (encv.startsWith(prefix)) {
                encv = encv.substring(prefix.length);
            }
            const rawv = decipherValue(key, encv);
            console.log(rawv);
            break;
        }
        default:
            usage();
    }
}
