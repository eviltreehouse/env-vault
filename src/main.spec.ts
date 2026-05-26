import * as main from './main';

describe('main TODO', () => {
    it('resolves', () => {
        expect(main.decryptEnv).toBeTruthy();
        expect(main.injectEnv).toBeTruthy();
    });
});