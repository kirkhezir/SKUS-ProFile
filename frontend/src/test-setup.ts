// Test file to validate TypeScript setup
import { config } from './utils/config';

console.log('TypeScript setup working!', config.apiBaseUrl);

export const testSetup = () => {
  return 'TypeScript configuration is working correctly!';
};
