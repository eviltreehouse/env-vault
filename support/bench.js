import { read, readFileSync } from 'node:fs';
import { loadKeyFromFile, decryptEnv, injectEnv } from '../dist/main.js'

const envKey = loadKeyFromFile('./support/bench-key.txt');

if (process.argv[2] === '--inject') {
    injectEnv({
        key: envKey,
        bail: false
    });

    for (const check of ['CRED1','CRED2','PLAINTEXT_VALUE']) {
        console.log(process.env[check]);
    }

} else {
    const unvaulted = decryptEnv({
        key: envKey,
        bail: false
    });

    for (const check of ['CRED1','CRED2','BADCRED','PLAINTEXT_VALUE']) {
        console.log(check, '=', unvaulted[check]);
    }
}
