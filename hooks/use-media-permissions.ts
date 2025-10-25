// app/hooks/useMediaPermissions.ts
import { Audio } from 'expo-av';
import { useCameraPermissions } from 'expo-camera';
import { useEffect, useState } from 'react';

export const useMediaPermissions = () => {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [hasMicrophonePermission, setHasMicrophonePermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const requestMicrophonePermissions = async () => {
      try {
        const { status } = await Audio.requestPermissionsAsync();
        setHasMicrophonePermission(status === 'granted');
      } catch (error) {
        console.error('Error requesting microphone permissions:', error);
        setHasMicrophonePermission(false);
      } finally {
        setIsLoading(false);
      }
    };

    requestMicrophonePermissions();
  }, []);

  const hasPermissions = (cameraPermission?.granted || false) && (hasMicrophonePermission || false);

  return { 
    hasPermissions, 
    isLoading,
    cameraPermission: cameraPermission?.granted || false,
    microphonePermission: hasMicrophonePermission || false
  };
};