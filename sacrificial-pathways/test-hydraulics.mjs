import { runnerImport } from 'vite';

const { module: suite } = await runnerImport('./src/utils/flowCalculator.test.ts');
const results = suite.runFlowCalculatorUnitTests();

console.log('Illustrative model results — not hydraulically validated.');
for (const { name, passed, message } of results) {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${name}: ${message}`);
}

const passed = results.filter(result => result.passed).length;
console.log(`${passed} passed, ${results.length - passed} failed`);
if (results.length === 0 || passed !== results.length) process.exitCode = 1;
