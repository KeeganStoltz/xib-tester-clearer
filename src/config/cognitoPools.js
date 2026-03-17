/**
 * Cognito pool configurations.
 * Each entry represents an environment the user can log in to.
 * Replace the placeholder values with your actual Cognito pool details.
 */
export const COGNITO_POOLS = [
  {
    label: 'Blueoaks - Development',
    value: 'bos-dev',
    userPoolId: 'af-south-1_hCqeNCPW8',
    clientId: '63jpk0r628o48463rqrdltcm2',
    apiBaseUrl: 'https://switch.apps.xivaas.com/dev/v2/xiva/api/xm-switch/report/generate/1576926f4bfw34g4ngvwrdg3?pid=9ivolzdvc1jlgy6752b2a91e&auth_type=cognito',
  },
  {
    label: 'EzDebt - Production',
    value: 'ezdebt-prod',
    userPoolId: 'af-south-1_L43H5R6xp',
    clientId: '67li9q38v34b8contapgll8lsi',
    apiBaseUrl: 'https://switch.apps.xivaas.com/prod/v2/xiva/api/xm-switch/report/ezdebt/1dbp2dzo2tyojc69944e0aae?pid=9ivolzdvc1jlgy6752b2a91e&auth_type=cognito',
  }
];

/**
 * Hardcoded list of phone numbers / identifiers displayed on the dashboard.
 * Each number represents a lead that can be cleared via the API.
 */
export const PHONE_NUMBERS = [
  { label: 'Tariq Harris', value: '27763015009' },
  { label: 'Keegan Stoltz', value: '27733213857' },
  { label: 'Mariam Badat', value: '27651253317' },
  { label: 'Julian Quenet', value: '27813536004' },
  { label: 'Adam Soloman', value: '27712937580' }
];
