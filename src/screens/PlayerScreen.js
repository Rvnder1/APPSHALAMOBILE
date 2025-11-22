import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  FlatList,
  Image,
  Switch,
  Animated
} from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Slider from '@react-native-community/slider';
import { jaaduiPitaraItems } from '../api/mockJaaduiPitara';
import JaaduiPitaraModal from '../components/JaaduiPitaraModal';
import NextVideoPopup from '../components/NextVideoPopup.';
import { getModelsForVideo } from '../api/videoModelMap';

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const PlayerScreen = ({ route, navigation }) => {
  const videoRef = useRef(null);
  const playlistAnim = useRef(new Animated.Value(400)).current;

  const {
    videoUrl,
    videoTitle = 'Video',
    videoList = [],
    currentIndex = 0,
    weekId = 1,
    dayId = 1
  } = route.params || {};

  const [status, setStatus] = useState({
    isPaused: false,
    isMuted: false,
    isBuffering: true,
    duration: 0,
    currentTime: 0,
  });
  const [showControls, setShowControls] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [showJaaduiPitara, setShowJaaduiPitara] = useState(false);
  const [showNextVideoPopup, setShowNextVideoPopup] = useState(false);
  const [nextVideoCountdown, setNextVideoCountdown] = useState(5);
  const [videoEnded, setVideoEnded] = useState(false);
  const [userClosedPopup, setUserClosedPopup] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(currentIndex);

  const hasNextVideo = currentVideoIndex < videoList.length - 1;
  const currentLessonKey = `${weekId}_${dayId}_${currentVideoIndex + 1}`;
  const pitaraItems = jaaduiPitaraItems[currentLessonKey] || [];

  // Show/hide controls when tapping video area
  const handleToggleControls = () => {
    setShowControls(prev => !prev);
  };

  // Playlist slide-up animation
  useEffect(() => {
    Animated.spring(playlistAnim, {
      toValue: showPlaylist ? 0 : 400,
      useNativeDriver: true,
      friction: 8,
    }).start();
  }, [showPlaylist]);

  // Next video popup logic
  useEffect(() => {
    const timeRemaining = status.duration - status.currentTime;
    if (timeRemaining <= 5 && timeRemaining > 0 && hasNextVideo && !userClosedPopup && !videoEnded) {
      setShowNextVideoPopup(true);
      setNextVideoCountdown(Math.ceil(timeRemaining));
    } else {
      if (timeRemaining > 5) setShowNextVideoPopup(false);
    }
  }, [status.currentTime, status.duration, hasNextVideo, userClosedPopup, videoEnded]);

  useEffect(() => {
    if (videoEnded) setShowControls(true);
  }, [videoEnded]);

  const handlePlayPause = () => {
    setStatus(prev => ({ ...prev, isPaused: !prev.isPaused }));
  };

  const handleMuteToggle = () => {
    setStatus(prev => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const skipForward = () => {
    if (videoRef.current && status.currentTime + 10 < status.duration) {
      videoRef.current.seek(status.currentTime + 10);
      setShowControls(true);
    }
  };

  const skipBackward = () => {
    if (videoRef.current && status.currentTime - 10 > 0) {
      videoRef.current.seek(status.currentTime - 10);
      setShowControls(true);
    }
  };

  const handleVideoEnd = () => {
    setVideoEnded(true);
    setStatus(prev => ({ ...prev, isPaused: true }));
    if (autoPlay && hasNextVideo && !userClosedPopup) {
      playNextVideo();
    } else {
      setShowNextVideoPopup(false);
    }
  };

  const playNextVideo = () => {
    if (hasNextVideo) {
      const nextIndex = currentVideoIndex + 1;
      const nextVid = videoList[nextIndex];
      setUserClosedPopup(false);
      setVideoEnded(false);
      setShowNextVideoPopup(false);
      navigation.replace('Player', {
        videoUrl: nextVid.videoUrl,
        videoTitle: nextVid.title,
        videoList: videoList,
        currentIndex: nextIndex,
        weekId: weekId,
        dayId: dayId,
      });
    }
  };

  const playVideoFromList = (video, index) => {
    setShowPlaylist(false);
    setUserClosedPopup(false);
    setVideoEnded(false);
    navigation.replace('Player', {
      videoUrl: video.videoUrl,
      videoTitle: video.title,
      videoList: videoList,
      currentIndex: index,
      weekId: weekId,
      dayId: dayId,
    });
  };

  const handleARButtonPress = () => {
    const availableModels = getModelsForVideo(weekId, dayId, currentVideoIndex);
    if (availableModels.length === 0) {
      return;
    } else if (availableModels.length === 1) {
      navigation.navigate('ARView', {
        modelUrl: availableModels[0].modelUrl,
        modelName: availableModels[0].name,
        backgroundUrl:
          'https://ik.imagekit.io/bhho2i1sm/panoramic-view-wavy-fields-with-lines-winter-crops-background-blue-sky%20(1).jpg?updatedAt=1763038163952',
      });
    } else {
      navigation.navigate('ModelSelection', {
        models: availableModels,
        characterName: `Week ${weekId}, Day ${dayId} - Lesson ${currentVideoIndex + 1}`,
        sourceScreen: 'Player',
      });
    }
  };

  const renderThumbnail = ({ item, index }) => {
    const isCurrentVideo = index === currentVideoIndex;
    const imageSource =
      typeof item.thumbnailUrl === 'number'
        ? item.thumbnailUrl
        : { uri: item.thumbnailUrl };
    return (
      <TouchableOpacity
        style={[
          styles.playlistItem,
          isCurrentVideo && styles.playlistItemSelected
        ]}
        onPress={() => playVideoFromList(item, index)}
      >
        <Image
          source={imageSource}
          style={styles.playlistThumbnail}
          resizeMode="cover"
        />
        <View style={styles.playlistInfo}>
          <Text style={styles.playlistTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.playlistDuration}>{item.duration}</Text>
        </View>
        {isCurrentVideo && (
          <View style={styles.playingOverlay}>
            <Icon name="play-circle" size={32} color="#FF0000" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.videoTouchArea} activeOpacity={1} onPress={handleToggleControls}>
        <Video
          ref={videoRef}
          source={typeof videoUrl === 'string' ? { uri: videoUrl } : videoUrl}
          style={styles.videoPlayer}
          controls={false}
          paused={status.isPaused}
          muted={status.isMuted}
          resizeMode="contain"
          onEnd={handleVideoEnd}
          onLoadStart={() => setStatus(prev => ({ ...prev, isBuffering: true }))}
          onLoad={meta => setStatus(prev => ({ ...prev, duration: meta.duration, isBuffering: false }))}
          onProgress={progress => setStatus(prev => ({ ...prev, currentTime: progress.currentTime }))}
          onError={(error) => console.error("Video Error:", error)}
        />

        {/* Buffering Loader */}
        {status.isBuffering &&
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="white" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>}

        {/* Controls Overlay */}
        {showControls && !status.isBuffering && (
          <View style={styles.controlsOverlay}>
            {/* Top Bar */}
            <View style={styles.topBar}>
              <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Icon name="arrow-left" size={36} color="white" />
              </TouchableOpacity>
              <View style={styles.titleContainer}>
                <Text style={styles.videoTitle}>{videoTitle}</Text>
                <Text style={styles.videoSubtitle}>
                  Week {weekId}, Day {dayId} - Lesson {currentVideoIndex + 1}
                </Text>
              </View>
            </View>

            <View style={styles.spacer} />

            {/* Bottom Controls */}
            <View style={styles.bottomControls}>
              <View style={styles.progressContainer}>
                <Text style={styles.timeText}>{formatTime(status.currentTime)}</Text>
                <TouchableOpacity onPress={skipBackward} style={styles.skipButton}>
                  <Icon name="rewind-10" size={24} color="white" />
                </TouchableOpacity>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={status.duration}
                  value={status.currentTime}
                  minimumTrackTintColor="#FF0000"
                  maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                  thumbTintColor="#FF0000"
                  onSlidingComplete={value => videoRef.current && videoRef.current.seek(value)}
                />
                <TouchableOpacity onPress={skipForward} style={styles.skipButton}>
                  <Icon name="fast-forward-10" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.timeText}>{formatTime(status.duration)}</Text>
              </View>

              <View style={styles.controlsRow}>
                <TouchableOpacity style={styles.iconButton} onPress={handlePlayPause}>
                  <Icon
                    name={videoEnded ? "replay" : (status.isPaused ? "play" : "pause")}
                    size={36}
                    color="white"
                  />
                  <Text style={styles.buttonLabel}>
                    {videoEnded ? "Replay" : (status.isPaused ? "Play" : "Pause")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.iconButton} onPress={handleMuteToggle}>
                  <Icon
                    name={status.isMuted ? "volume-off" : "volume-high"}
                    size={36}
                    color="white"
                  />
                  <Text style={styles.buttonLabel}>Sound</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.iconButton} onPress={playNextVideo} disabled={!hasNextVideo}>
                  <Icon name="skip-next" size={36} color={hasNextVideo ? "white" : "#999"} />
                  <Text style={styles.buttonLabel}>Next</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.iconButton} onPress={() => setShowPlaylist(true)}>
                  <Icon name="playlist-play" size={36} color="white" />
                  <Text style={styles.buttonLabel}>Playlist</Text>
                </TouchableOpacity>

                <View style={styles.autoPlayContainer}>
                  <Switch
                    value={autoPlay}
                    onValueChange={setAutoPlay}
                    trackColor={{ false: '#767577', true: '#81b0ff' }}
                    thumbColor={autoPlay ? '#f5dd4b' : '#f4f3f4'}
                  />
                  <Text style={styles.autoPlayText}>AutoPlay</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Playlist Overlay */}
        {showPlaylist && (
          <Animated.View style={[
            styles.playlistOverlay,
            { transform: [{ translateY: playlistAnim }] }
          ]}>
            <View style={styles.playlistHeader}>
              <Text style={styles.playlistHeaderTitle}>Episodes ({videoList.length})</Text>
              <TouchableOpacity style={styles.closeButton} onPress={() => setShowPlaylist(false)}>
                <Icon name="close" size={32} color="white" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={videoList}
              renderItem={renderThumbnail}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.playlistContent}
            />
          </Animated.View>
        )}

        {/* Jaadui Pitara Modal & Next Video Popup */}
        <JaaduiPitaraModal
          visible={showJaaduiPitara}
          onClose={() => setShowJaaduiPitara(false)}
          items={pitaraItems}
        />
        <NextVideoPopup
          visible={showNextVideoPopup}
          onClose={() => {
            setShowNextVideoPopup(false);
            setUserClosedPopup(true);
          }}
          onPlayNow={() => {
            setShowNextVideoPopup(false);
            playNextVideo();
          }}
          nextVideo={hasNextVideo ? videoList[currentVideoIndex + 1] : null}
          countdown={nextVideoCountdown}
        />
      </TouchableOpacity>

      {/* AR and Jaadui Pitara floating buttons (optional) */}
      <View style={styles.floatingButtons}>
        <TouchableOpacity style={styles.arButton} onPress={handleARButtonPress}>
          <Icon name="rotate-3d-variant" size={20} color="white" />
          <Text style={styles.arButtonText}>AR View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.jaaduiButton} onPress={() => setShowJaaduiPitara(true)}>
          <Text style={styles.jaaduiButtonText}>Jaadui Pitara</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// --- Styles are the same as your mobile-friendly version above ---

// (Re-use your previous detailed styles)

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  invisibleOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    marginTop: 10,
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 40,
    paddingBottom: 20,
  },
  backButton: {
    padding: 10,
    marginRight: 20,
    borderRadius: 8,
  },
  buttonFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: [{ scale: 1.1 }],
  },
  titleContainer: {
    flex: 1,
  },
  videoTitle: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
  },
  videoSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    marginTop: 5,
  },
  floatingButtons: {
    position: 'absolute',
    top: '55%',
    right: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 10,
  },
  arButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  arButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  jaaduiButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  jaaduiButtonText: {
    color: '#0a0e28',
    fontSize: 15,
    fontWeight: 'bold',
  },
  spacer: {
    flex: 1,
  },
  bottomControls: {
    paddingHorizontal: 40,
    paddingBottom: 30,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  slider: {
    flex: 1,
    marginHorizontal: 10,
    height: 40,
  },
  skipButton: {
    padding: 8,
    borderRadius: 30,
    marginHorizontal: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  timeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 25,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 25,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  buttonLabel: {
    color: 'white',
    fontSize: 14,
    marginTop: 5,
  },
  autoPlayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  autoPlayText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  playlistOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: 'rgba(10, 10, 10, 0.95)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  playlistHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  playlistHeaderTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 8,
  },
  playlistContent: {
    padding: 20,
  },
  playlistItem: {
    flexDirection: 'row',
    marginBottom: 15,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  playlistItemFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    transform: [{ scale: 1.02 }],
  },
  playlistThumbnail: {
    width: 180,
    height: 100,
  },
  playingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 180,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  playlistInfo: {
    flex: 1,
    padding: 15,
    justifyContent: 'center',
  },
  playlistTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  playlistDuration: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
});

export default PlayerScreen;
