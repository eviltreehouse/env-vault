import { createDefaultPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultPreset();

// apply custom tsconfig
tsJestTransformCfg["^.+\\.tsx?$"][1].tsconfig = 'support/jest.tsconfig.json';

/** @type {import("jest").Config} **/
export default {
  preset: "ts-jest",
  testEnvironment: "node",
  transform: {
    ...tsJestTransformCfg,
  },
};