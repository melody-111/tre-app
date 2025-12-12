const ENV = {
  development: {
    API_BASE_URL: 'http://localhost:5000/api',
    GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
    SOCKET_URL: 'http://localhost:5000',
    COMPANY_NAME: 'TRE - Transport Revolution Enterprise',
    COMPANY_PHONE: '+91 1800 123 456',
    COMPANY_EMAIL: 'support@tre-rides.com',
    COMPANY_WEBSITE: 'https://tre-rides.com',
  },
  production: {
    API_BASE_URL: 'https://api.tre-rides.com/api',
    GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
    SOCKET_URL: 'https://api.tre-rides.com',
    COMPANY_NAME: 'TRE - Transport Revolution Enterprise',
    COMPANY_PHONE: '+91 1800 123 456',
    COMPANY_EMAIL: 'support@tre-rides.com',
    COMPANY_WEBSITE: 'https://tre-rides.com',
  }
};

const currentEnv = __DEV__ ? 'development' : 'production';
export default ENV[currentEnv];
