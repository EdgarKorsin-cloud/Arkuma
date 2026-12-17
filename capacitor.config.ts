// Capacitor configuration for Android Google Play release (`npx cap sync android`)
const config = {
  appId: 'com.arkuma.spacestrategy',
  appName: 'Arkuma: Space Strategy Odyssey',
  webDir: 'dist',
  bundledWebRuntime: false,
  backgroundColor: '#020617',
  server: {
    androidScheme: 'https'
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#020617',
      showSpinner: false
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#020617'
    }
  }
};

export default config;
