// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// The Casebook ships as an iPad app: Capacitor wraps the built web app (dist/) in a native
// iOS shell. See README "Run it on iPad".
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'edu.upenn.casebook',
  appName: 'The Casebook',
  webDir: 'dist',
  ios: {
    // Paper colour behind the web view, so launch and overscroll never flash white.
    backgroundColor: '#f3ecdd',
    contentInset: 'never',
  },
}

export default config
