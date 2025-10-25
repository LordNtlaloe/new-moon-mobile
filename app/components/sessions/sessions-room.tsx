// app/components/sessions/SessionRoom.tsx
import { Ionicons } from '@expo/vector-icons';
import {
  CallingState,
  ParticipantView,
  StreamCall,
  StreamTheme,
  useCallStateHooks
} from '@stream-io/video-react-native-sdk';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Loader from '../../../components/ui/loader';
import EndCallButton from './end-call-button';
const { width, height } = Dimensions.get('window');

type CallLayoutType = 'grid' | 'spotlight';

interface SessionRoomProps {
  call: any;
}

// Separate component that uses call hooks
function SessionRoomContent({ onLeave }: { onLeave: () => void }) {
  const [layout, setLayout] = useState<CallLayoutType>('grid');
  const [showParticipants, setShowParticipants] = useState(false);
  const { useCallCallingState, useParticipants } = useCallStateHooks();
  const callingState = useCallCallingState();
  const participants = useParticipants();

  if (callingState !== CallingState.JOINED) {
    return (
      <View style={styles.loadingContainer}>
        <Loader />
        <Text style={styles.loadingText}>Joining session...</Text>
      </View>
    );
  }

  // Custom grid layout implementation with actual video
  const GridLayout = () => {
    return (
      <View style={styles.gridContainer}>
        {participants.map((participant) => (
          <View key={participant.sessionId} style={styles.gridItem}>
            <ParticipantView
              participant={participant}
              style={styles.participantVideo}
              trackType="videoTrack"
            />
          </View>
        ))}
      </View>
    );
  };

  // Custom spotlight layout (focus on first participant) with actual video
  const SpotlightLayout = () => {
    const mainParticipant = participants[0];
    const otherParticipants = participants.slice(1);

    return (
      <View style={styles.spotlightContainer}>
        {/* Main participant */}
        {mainParticipant && (
          <View style={styles.mainSpotlight}>
            <ParticipantView
              participant={mainParticipant}
              style={styles.mainVideo}
              trackType="videoTrack"
            />
          </View>
        )}

        {/* Other participants grid */}
        {otherParticipants.length > 0 && (
          <View style={styles.spotlightGrid}>
            {otherParticipants.map((participant) => (
              <View key={participant.sessionId} style={styles.spotlightGridItem}>
                <ParticipantView
                  participant={participant}
                  style={styles.gridVideo}
                  trackType="videoTrack"
                />
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const CallLayoutView = () => {
    switch (layout) {
      case 'spotlight':
        return <SpotlightLayout />;
      default:
        return <GridLayout />;
    }
  };

  const handleToggleLayout = () => {
    setLayout(layout === 'grid' ? 'spotlight' : 'grid');
  };

  return (
    <View style={styles.container}>
      {/* Main Call Content */}
      <View style={styles.mainContent}>
        <CallLayoutView />
      </View>

      {/* Participants List */}
      {showParticipants && (
        <View style={styles.participantsContainer}>
          <View style={styles.participantsList}>
            {participants.map((participant, index) => (
              <View key={participant.sessionId} style={styles.participantItem}>
                <Text style={styles.participantListName}>
                  {participant.name || `User ${index + 1}`}
                </Text>
                <Text style={styles.participantStatus}>
                  {participant.isSpeaking ? 'Speaking' : 'Silent'}
                </Text>
              </View>
            ))}
          </View>
          <TouchableOpacity
            style={styles.closeParticipantsButton}
            onPress={() => setShowParticipants(false)}
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}

      {/* Controls Bar */}
      <View style={styles.controlsContainer}>
        {/* Layout Selector */}
        <TouchableOpacity
          style={styles.controlButton}
          onPress={handleToggleLayout}
        >
          <Ionicons
            name={layout === 'grid' ? 'grid' : 'person'}
            size={24}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        {/* Participants Toggle */}
        <TouchableOpacity
          style={[
            styles.controlButton,
            showParticipants && styles.controlButtonActive
          ]}
          onPress={() => setShowParticipants(!showParticipants)}
        >
          <Ionicons name="people" size={24} color="#FFFFFF" />
          <Text style={styles.participantCount}>
            {participants.length}
          </Text>
        </TouchableOpacity>

        {/* End Call Button */}
        <EndCallButton onLeave={onLeave} />
      </View>
    </View>
  );
}

export default function SessionRoom({ call }: SessionRoomProps) {
  const router = useRouter();

  const handleLeaveCall = () => {
    router.push('/(tabs)/sessions');
  };

  return (
    <StreamCall call={call}>
      <StreamTheme>
        <SessionRoomContent onLeave={handleLeaveCall} />
      </StreamTheme>
    </StreamCall>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C1E',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
  mainContent: {
    flex: 1,
  },
  gridContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  gridItem: {
    width: '50%',
    height: '50%',
    padding: 4,
  },
  participantVideo: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  participantName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  spotlightContainer: {
    flex: 1,
    padding: 8,
  },
  mainSpotlight: {
    flex: 2,
    marginBottom: 8,
  },
  mainVideo: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  mainParticipantName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  spotlightGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  spotlightGridItem: {
    width: '33.33%',
    height: '100%',
    padding: 4,
  },
  gridVideo: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  gridParticipantName: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  participantsContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: width * 0.3,
    height: '100%',
    backgroundColor: '#2C2C2E',
    zIndex: 10,
  },
  participantsList: {
    padding: 16,
    marginTop: 60,
  },
  participantItem: {
    padding: 12,
    backgroundColor: '#3A3A3C',
    borderRadius: 8,
    marginBottom: 8,
  },
  participantListName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  participantStatus: {
    color: '#CCCCCC',
    fontSize: 12,
    marginTop: 4,
  },
  closeParticipantsButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
    backgroundColor: '#333333',
    borderRadius: 20,
    zIndex: 11,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  controlButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonActive: {
    backgroundColor: '#007AFF',
  },
  participantCount: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF3B30',
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    textAlign: 'center',
  },
});