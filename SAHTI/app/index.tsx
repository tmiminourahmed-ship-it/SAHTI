import * as Font from 'expo-font';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import LoadingScreen from './components/LoadingScreen';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function prepare() {
      await Font.loadAsync({
        'Montserrat-Medium': require('../assets/fonts/Montserrat-Medium.ttf'),
      });

      await new Promise(resolve => setTimeout(resolve, 5000));

      router.replace('/components/optionButton');
    }

    prepare();
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return null;
}
