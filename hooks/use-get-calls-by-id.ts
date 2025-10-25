// app/hooks/useGetCallById.ts
import { Call, useStreamVideoClient } from "@stream-io/video-react-native-sdk";
import { useEffect, useState } from "react";

export const useGetCallById = (id: string) => {
  const [call, setCall] = useState<Call>();
  const [isCallLoading, setIsCallLoading] = useState(true);
  const client = useStreamVideoClient();

  useEffect(() => {
    if (!client) return;

    const loadCall = async () => {
      try {
        // Try to get the call directly by ID first
        const callInstance = client.call("default", id);

        // Try to get call state to see if it exists
        try {
          await callInstance.get();
          setCall(callInstance);
        } catch (error) {
          console.log("Call doesn't exist or can't be accessed:", error);
          // If direct call fails, try querying
          const { calls } = await client.queryCalls({
            filter_conditions: {
              id,
            },
          });

          if (calls.length > 0) {
            setCall(calls[0]);
          }
        }
      } catch (error) {
        console.error("Failed to load call:", error);
      } finally {
        setIsCallLoading(false);
      }
    };

    loadCall();
  }, [client, id]);

  return { call, isCallLoading };
};
