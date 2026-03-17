/**
 * Cognito pool configurations.
 * Each entry represents an environment the user can log in to.
 * Replace the placeholder values with your actual Cognito pool details.
 */
export const COGNITO_POOLS = [
  {
    label: 'Development',
    value: 'dev',
    userPoolId: 'us-east-1_DEV000001',
    clientId: 'dev_client_id_placeholder',
    apiBaseUrl: 'https://api.dev.example.com',
  },
  {
    label: 'Staging',
    value: 'staging',
    userPoolId: 'us-east-1_STG000002',
    clientId: 'staging_client_id_placeholder',
    apiBaseUrl: 'https://api.staging.example.com',
  },
  {
    label: 'Production',
    value: 'prod',
    userPoolId: 'us-east-1_PRD000003',
    clientId: 'prod_client_id_placeholder',
    apiBaseUrl: 'https://api.prod.example.com',
  },
];

/**
 * Hardcoded list of phone numbers / identifiers displayed on the dashboard.
 * Each number represents a lead that can be cleared via the API.
 */
export const PHONE_NUMBERS = [
  { label: '(555) 100-0001', value: '5551000001' },
  { label: '(555) 100-0002', value: '5551000002' },
  { label: '(555) 100-0003', value: '5551000003' },
  { label: '(555) 100-0004', value: '5551000004' },
  { label: '(555) 100-0005', value: '5551000005' },
  { label: '(555) 100-0006', value: '5551000006' },
  { label: '(555) 100-0007', value: '5551000007' },
  { label: '(555) 100-0008', value: '5551000008' },
  { label: '(555) 100-0009', value: '5551000009' },
  { label: '(555) 100-0010', value: '5551000010' },
];
