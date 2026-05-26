import { createDefaultEsmPreset } from "ts-jest";

const esmPreset = createDefaultEsmPreset();
esmPreset.transform['^.+\\.m?tsx?$'][1].tsconfig = 'support/jest.tsconfig.json';

console.log(esmPreset);

export default {
  ...esmPreset
};
