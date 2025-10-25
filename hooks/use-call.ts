// app/hooks/useGetCalls.ts
import { useUser } from '@clerk/clerk-expo';
import { Call, useStreamVideoClient } from '@stream-io/video-react-native-sdk';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

export const useGetCalls = () => {
  const [calls, setCalls] = useState<Call[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const client = useStreamVideoClient();
  const { user } = useUser();

  useEffect(() => {
    const loadCalls = async () => {
      if (!client || !user) return;

      setIsLoading(true);
      try {
        const { calls } = await client.queryCalls({
          sort: [{ field: 'starts_at', direction: -1 }],
          filter_conditions: {
            starts_at: { $exists: true },
          },
        });

        setCalls(calls);
      } catch (error) {
        console.error(error);
        Alert.alert('Error', 'Failed to fetch calls');
      } finally {
        setIsLoading(false);
      }
    };

    loadCalls();
  }, [client, user]);

  const now = new Date();

  const endedCalls = calls.filter(({ state: { startsAt, endedAt } }: Call) => {
    return (startsAt && new Date(startsAt) < now) || !!endedAt;
  });

  const upcomingCalls = calls.filter(({ state: { startsAt } }: Call) => {
    return startsAt && new Date(startsAt) > now;
  });

  const callRecordings = calls;

  const deleteCall = async (callId: string, type: string) => {
    // Implement delete functionality
    console.log('Delete call:', callId, type);
  };

  return {
    endedCalls,
    upcomingCalls,
    callRecordings,
    recordings: [],
    isLoading,
    deleteCall,
  };
};