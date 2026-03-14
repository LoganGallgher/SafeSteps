import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { RootNavigator } from '../src/navigation/RootNavigator';
import { initializeDatabase } from '../src/database/DatabaseInit';

export default function RootLayout() {
  useEffect(() => {
    // Initialize database on app startup
    const initializeApp = async () => {
      try {
        await initializeDatabase();
        console.log('[App] Database initialized successfully');
      } catch (error) {
        console.error('[App] Failed to initialize database:', error);
      }
    };

    initializeApp();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <RootNavigator />
    </GestureHandlerRootView>
  );
}