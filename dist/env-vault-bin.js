#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { KEY_LENGTH } from './crypto.js';
import { cipherValue, decipherValue } from './crypto.js';
const PKG_VERSION = '0.1.1';
function usage() {
    console.log(`env-vault v${PKG_VERSION}`);
    console.log('Usage Examples:');
    console.log('');
    console.log('  - env-vault --create-key');
    console.log('  - cat credential.txt | env-vault --encrypt [--key <keyfile> | --key-env <keyname>] [--prefix "SECRET;"]');
    console.log('  - echo "SECRET;...." | env-vault --decrypt [--key <keyfile> | --key-env <keyname>] [--prefix "SECRET;"]');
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
function resolveKey(fileName, envKey) {
    let key;
    if (fileName) {
        key = slurp(fileName);
    }
    else if (envKey && process.env[envKey] !== undefined) {
        key = Buffer.from(process.env[envKey], 'base64url');
    }
    return key;
}
;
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
            const envKeyExp = getArg('key-env', binOpts.argv);
            const prefix = getArg('prefix', binOpts.argv, DEFAULT_SECRET_PREFIX);
            const key = resolveKey(keyExp, envKeyExp);
            if (!key)
                return usage();
            const vaultv = cipherValue(key, binOpts.piped.toString('utf8'));
            console.log(`${prefix ?? ''}${vaultv}`);
            break;
        }
        case '--decrypt': {
            if (!binOpts.piped)
                return usage();
            const keyExp = getArg('key', binOpts.argv);
            const envKeyExp = getArg('key-env', binOpts.argv);
            const key = resolveKey(keyExp, envKeyExp);
            if (!key)
                return usage();
            const prefix = getArg('prefix', binOpts.argv, DEFAULT_SECRET_PREFIX);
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
if (process.stdin.isTTY) {
    doBin({ argv: process.argv.slice(2) });
}
else {
    doBin({ piped: slurp(process.stdin.fd),
        argv: process.argv.slice(2)
    });
}
