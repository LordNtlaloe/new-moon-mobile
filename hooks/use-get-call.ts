// app/hooks/useGetCalls.ts
import { useUser } from "@clerk/clerk-expo";
import {
    Call,
    CallRecording,
    useStreamVideoClient,
} from "@stream-io/video-react-native-sdk";
import { useEffect, useState } from "react";

export const useGetCalls = () => {
  const [calls, setCalls] = useState<Call[]>([]);
  const [recordings, setRecordings] = useState<CallRecording[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingRecordings, setIsLoadingRecordings] = useState(false);
  const client = useStreamVideoClient();
  const { user } = useUser();

  useEffect(() => {
    const loadCalls = async () => {
      if (!client || !user?.id) return;

      setIsLoading(true);
      try {
        const { calls } = await client.queryCalls({
          sort: [{ field: "starts_at", direction: -1 }],
          filter_conditions: {
            $or: [
              { created_by_user_id: user.id },
              { members: { $in: [user.id] } },
            ],
          },
        });

        setCalls(calls);
      } catch (error) {
        console.error("Error fetching calls:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCalls();
  }, [client, user]);

  // Fetch recordings separately
  useEffect(() => {
    const fetchRecordings = async () => {
      if (!client || !user?.id) return;

      setIsLoadingRecordings(true);
      try {
        // Get all calls first
        const { calls: allCalls } = await client.queryCalls({
          sort: [{ field: "starts_at", direction: -1 }],
          filter_conditions: {
            $or: [
              { created_by_user_id: user.id },
              { members: { $in: [user.id] } },
            ],
          },
        });

        // Check each call for recordings and associate call ID with recordings
        const callsWithRecordings = await Promise.all(
          allCalls.map(async (call) => {
            try {
              const recordingsResponse = await call.queryRecordings();
              // Add callId to each recording for easier mapping
              const recordingsWithCallId = recordingsResponse.recordings.map(
                (recording) => ({
                  ...recording,
                  _callId: call.id, // Add custom property to track which call this recording belongs to
                })
              );
              return {
                call,
                recordings: recordingsWithCallId,
              };
            } catch (error) {
              console.error(
                "Error checking recordings for call:",
                call.id,
                error
              );
              return { call, recordings: [] };
            }
          })
        );

        // Flatten all recordings
        const allRecordings = callsWithRecordings.flatMap(
          (item) => item.recordings
        );
        setRecordings(allRecordings);
      } catch (error) {
        console.error("Error fetching recordings:", error);
      } finally {
        setIsLoadingRecordings(false);
      }
    };

    fetchRecordings();
  }, [client, user]);

  const now = new Date();

  const endedCalls = calls.filter((call) => {
    const startsAt = call.state.startsAt;
    const endedAt = call.state.endedAt;
    return (startsAt && new Date(startsAt) < now) || !!endedAt;
  });

  const upcomingCalls = calls.filter((call) => {
    const startsAt = call.state.startsAt;
    return startsAt && new Date(startsAt) > now && !call.state.endedAt;
  });

  // Get unique calls that have recordings using our custom _callId property
  const callRecordings = calls.filter((call) => {
    return recordings.some(
      (recording) => (recording as any)._callId === call.id
    );
  });

  const deleteCall = async (
    callId: string,
    type: "ended" | "upcoming" | "recordings"
  ) => {
    try {
      if (type === "recordings") {
        // For recordings, remove from recordings state using our custom _callId
        setRecordings((prev) =>
          prev.filter((recording) => (recording as any)._callId !== callId)
        );
      } else {
        // For calls, end the call and remove from calls state
        const call = client?.call("default", callId);
        if (call) {
          await call.endCall();
        }
        setCalls((prev) => prev.filter((call) => call.id !== callId));
        // Also remove any recordings associated with this call
        setRecordings((prev) =>
          prev.filter((recording) => (recording as any)._callId !== callId)
        );
      }
    } catch (error) {
      console.error("Failed to delete call:", error);
      throw error;
    }
  };

  return {
    endedCalls,
    upcomingCalls,
    callRecordings,
    recordings,
    isLoading: isLoading || isLoadingRecordings,
    deleteCall,
  };
};
