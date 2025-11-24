import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    ImageBackground,
    Image,
    Animated,
    ActivityIndicator,
    useWindowDimensions,
    Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppshalaLogo from '../../assets/logo.svg';
import { fetchVideos } from '../api/mockApiService';

// ---------- COLORS ----------
const COLORS = {
    background: '#0a0e28',
    white: '#fff',
    gray: '#a9a9a6',
    darkCard: '#1a1f3a',
    accent: '#00D9FF',
};

// ---------- PUBG-STYLE RESPONSIVE SCALE (based on short side) ----------
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHORT_SIDE = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT); // landscape-safe
const BASE_WIDTH = 360; // your Figma base

const rs = value => (SHORT_SIDE / BASE_WIDTH) * value; // responsive scale

// Weeks & Tabs
const weeks = Array.from({ length: 36 }, (_, i) => ({
    id: i + 1,
    name: `Week ${i + 1}`,
}));

const TABS = [
    { id: 'search', icon: 'magnify', label: 'Search' },
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'AR', icon: 'cube-outline', label: 'AR' },
    { id: 'Attendance', icon: 'account', label: 'Attendance' },
];

// ---------- Tab Bar ----------
const VerticalTabBar = ({ activeTab, onSelect }) => (
    <View
        style={{
            position: 'absolute',
            right: rs(8),
            top: '50%',
            transform: [{ translateY: -rs(100) }],
            zIndex: 30,
            backgroundColor: 'rgba(20,23,49,0.92)',
            borderRadius: rs(18),
            paddingVertical: rs(4),
            paddingHorizontal: rs(2),
            alignItems: 'center',
        }}
    >
        {TABS.map(tab => (
            <TouchableOpacity
                key={tab.id}
                style={{
                    marginVertical: rs(6),
                    padding: rs(8),
                    borderRadius: rs(14),
                    backgroundColor: activeTab === tab.id ? '#181D35' : 'transparent',
                }}
                onPress={() => onSelect(tab.id)}
                activeOpacity={0.8}
            >
                <Icon
                    name={tab.icon}
                    size={rs(28)}
                    color={activeTab === tab.id ? COLORS.accent : COLORS.white}
                />
            </TouchableOpacity>
        ))}
    </View>
);

// ---------- Week Button ----------
const WeekButton = React.memo(
    ({ item, selected, onPress, minWidth, height, fontSize }) => (
        <TouchableOpacity
            style={{
                minWidth: rs(minWidth),
                height: rs(height),
                marginRight: rs(12),
                paddingHorizontal: rs(16),
                borderRadius: rs(8),
                backgroundColor: selected ? COLORS.white : COLORS.darkCard,
                flexDirection: 'row',
                alignItems: 'center',
            }}
            onPress={() => onPress(item.id)}
            activeOpacity={0.7}
        >
            {selected && (
                <Icon
                    name="check"
                    size={rs(18)}
                    color={COLORS.background}
                    style={{ marginRight: rs(8) }}
                />
            )}
            <Text
                style={{
                    color: selected ? COLORS.background : COLORS.gray,
                    fontSize: rs(fontSize),
                    fontWeight: '600',
                }}
            >
                {item.name}
            </Text>
        </TouchableOpacity>
    ),
);

// ---------- Video Card ----------
const VideoCard = React.memo(({ video, onPress, width, fontSize }) => {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
        }).start();
    }, [scaleAnim]);

    const imageSource =
        typeof video.thumbnailUrl === 'number'
            ? video.thumbnailUrl
            : { uri: video.thumbnailUrl };

    return (
        <Animated.View style={{ width, transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                style={{
                    borderRadius: rs(12),
                    overflow: 'hidden',
                    backgroundColor: COLORS.darkCard,
                    marginRight: rs(10),
                }}
                onPress={() => onPress(video)}
                activeOpacity={0.85}
            >
                <Image
                    source={imageSource}
                    style={{ width: '100%', height: rs(95), backgroundColor: '#2a2f5a' }}
                    resizeMode="cover"
                />
                <View
                    style={{
                        position: 'absolute',
                        bottom: rs(28),
                        right: rs(7),
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        paddingHorizontal: rs(6),
                        paddingVertical: rs(2),
                        borderRadius: rs(4),
                    }}
                >
                    <Text
                        style={{ color: COLORS.white, fontSize: rs(10), fontWeight: '600' }}
                    >
                        {video.duration}
                    </Text>
                </View>
                <View style={{ padding: rs(7), height: rs(38) }}>
                    <Text
                        style={{
                            color: COLORS.white,
                            fontSize: rs(fontSize),
                            fontWeight: '600',
                        }}
                        numberOfLines={2}
                    >
                        {video.title}
                    </Text>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
});

// ---------- Day Section ----------
// ---------- Day Section (HORIZONTAL SCROLL) ----------
const DaySection = React.memo(
    ({ dayId, videos, isLoading, onVideoPress, windowWidth, isTablet }) => {

        const CARD_WIDTH = rs(isTablet ? 210 : 150);
        const TITLE_FONT = rs(isTablet ? 16 : 14);
        const VIDEO_FONT = rs(isTablet ? 12 : 10);

        return (
            <View
                style={{
                    marginTop: rs(20),
                    width: '100%',
                    maxWidth: windowWidth,
                }}
            >
                <Text
                    style={{
                        color: COLORS.white,
                        fontSize: TITLE_FONT,
                        fontWeight: '600',
                        marginBottom: rs(10),
                    }}
                >
                    Day {dayId}
                </Text>

                {/* Loader */}
                {isLoading ? (
                    <View
                        style={{
                            height: rs(80),
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <ActivityIndicator size="large" color={COLORS.white} />
                    </View>
                ) : videos.length === 0 ? (
                    <View
                        style={{
                            height: rs(80),
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Text
                            style={{
                                color: COLORS.gray,
                                fontSize: rs(15),
                                fontWeight: '600',
                                textAlign: 'center',
                            }}
                        >
                            No videos available for this day.
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={videos}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{
                            paddingRight: rs(20),
                        }}
                        renderItem={({ item }) => (
                            <VideoCard
                                video={item}
                                onPress={onVideoPress}
                                width={CARD_WIDTH}
                                fontSize={VIDEO_FONT}
                            />
                        )}
                        keyExtractor={(item, index) => index.toString()}
                    />
                )}
            </View>
        );
    }
);


// ---------- Main Screen ----------
const HomeScreen = ({ navigation }) => {
    const [selectedWeekId, setSelectedWeekId] = useState(1);
    const [weekVideos, setWeekVideos] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [bannerVideo, setBannerVideo] = useState(null);
    const [activeTab, setActiveTab] = useState('home');

    const { width, height } = useWindowDimensions();
    const shortSide = Math.min(width, height); // landscape-safe
    const isTablet = shortSide >= 600; // REAL tablet detection

    // layout width (use full width; cards will adapt)
    const CONTENT_MAX_WIDTH = width;
    const WRAPPER_PADDING = rs(isTablet ? 30 : 10);
    const WEEK_BUTTON_MIN_WIDTH = isTablet ? 100 : 70;
    const WEEK_BUTTON_HEIGHT = isTablet ? 38 : 28;
    const WEEK_BUTTON_FONT = isTablet ? 16 : 13;
    const HEADER_FONT = rs(isTablet ? 22 : 16);
    const BANNER_HEIGHT = rs(isTablet ? 170 : 120);

    // Tabs
    const handleTabSelect = useCallback(
        tabId => {
            setActiveTab(tabId);
            if (tabId === 'search') navigation.navigate('Search');
            else if (tabId === 'AR') navigation.navigate('AR');
            else if (tabId === 'Attendance') navigation.navigate('Attendance');
            else if (tabId === 'home') navigation.navigate('Home');
        },
        [navigation],
    );

    // Banner
    useEffect(() => {
        const fetchBanner = async () => {
            try {
                const response = await fetchVideos(1, 1);
                if (response?.data?.videos && response.data.videos.length > 0) {
                    setBannerVideo(response.data.videos[0]);
                }
            } catch (e) {
                // silent
            }
        };
        fetchBanner();
    }, []);

    // Week videos
    const loadWeekVideos = useCallback(async () => {
        setIsLoading(true);
        const videosData = {};
        try {
            for (let dayId = 1; dayId <= 5; dayId++) {
                const response = await fetchVideos(selectedWeekId, dayId);
                videosData[dayId] = response?.data?.videos || [];
            }
            setWeekVideos(videosData);
        } catch (error) {
            setWeekVideos({});
        }
        setIsLoading(false);
    }, [selectedWeekId]);

    useEffect(() => {
        loadWeekVideos();
    }, [loadWeekVideos]);

    const handleVideoPress = useCallback(
        video => {
            if (!video?.videoUrl) return;
            navigation.navigate('Player', {
                videoTitle: video.title,
                videoUrl: video.videoUrl,
            });
        },
        [navigation],
    );

    const handleWeekSelect = weekId => setSelectedWeekId(weekId);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
            <FlatList
                data={[1, 2, 3, 4, 5]}
                keyExtractor={dayId => String(dayId)}
                contentContainerStyle={{
                    alignItems: 'center',
                    paddingBottom: rs(40),
                    paddingRight: rs(80),
                }}
                style={{
                    width: '100%',
                    maxWidth: CONTENT_MAX_WIDTH,
                    alignSelf: 'center',
                    paddingHorizontal: WRAPPER_PADDING,
                }}
                ListHeaderComponent={
                    <View
                        style={{
                            width: '100%',
                            maxWidth: CONTENT_MAX_WIDTH,
                            alignSelf: 'center',
                            paddingHorizontal: WRAPPER_PADDING,
                        }}
                    >
                        {/* Header */}
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginBottom: rs(18),
                            }}
                        >
                            <AppshalaLogo width={rs(50)} height={rs(50)} />
                            <Text
                                style={{
                                    color: COLORS.white,
                                    fontSize: HEADER_FONT,
                                    fontWeight: 'bold',
                                    marginLeft: rs(14),
                                }}
                            >
                                Good Morning!
                            </Text>
                        </View>

                        {/* Banner */}
                        <TouchableOpacity
                            style={{
                                height: BANNER_HEIGHT,
                                borderRadius: rs(20),
                                marginVertical: rs(10),
                                overflow: 'hidden',
                            }}
                            onPress={() => bannerVideo && handleVideoPress(bannerVideo)}
                            activeOpacity={0.9}
                        >
                            <ImageBackground
                                source={require('../../assets/banner.png')}
                                style={{ flex: 1, borderRadius: rs(20) }}
                                imageStyle={{ borderRadius: rs(20) }}
                            >
                                <LinearGradient
                                    colors={[
                                        'rgba(0,0,0,0.7)',
                                        'rgba(0,0,0,0.2)',
                                        'rgba(0,0,0,0.7)',
                                    ]}
                                    style={{
                                        flex: 1,
                                        justifyContent: 'center',
                                        borderRadius: rs(20),
                                        padding: rs(30),
                                    }}
                                >
                                    <Text
                                        style={{
                                            color: '#e0e0e0',
                                            fontSize: rs(isTablet ? 19 : 15),
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        Let's Play Today's Session
                                    </Text>
                                    <Text
                                        style={{
                                            color: '#c0c0c0',
                                            fontSize: rs(isTablet ? 15 : 12),
                                            marginVertical: rs(5),
                                        }}
                                    >
                                        14th November 2025 | 1 Hour 40 Minutes
                                    </Text>
                                    <Text
                                        style={{
                                            color: '#c0c0c0',
                                            fontSize: rs(isTablet ? 15 : 12),
                                            marginBottom: rs(8),
                                        }}
                                    >
                                        Week 1, Day 1
                                    </Text>

                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            backgroundColor: '#fff',
                                            borderRadius: rs(28),
                                            paddingVertical: rs(7),
                                            paddingHorizontal: rs(13),
                                            alignSelf: 'flex-start',
                                            marginTop: rs(7),
                                        }}
                                    >
                                        <Icon
                                            name="play"
                                            size={rs(22)}
                                            color={COLORS.background}
                                        />
                                        <Text
                                            style={{
                                                color: COLORS.background,
                                                fontSize: rs(isTablet ? 15 : 12),
                                                fontWeight: 'bold',
                                                marginLeft: rs(9),
                                            }}
                                        >
                                            Start session
                                        </Text>
                                    </View>
                                </LinearGradient>
                            </ImageBackground>
                        </TouchableOpacity>

                        {/* Weeks List */}
                        <View
                            style={{
                                marginTop: rs(24),
                                height: rs(WEEK_BUTTON_HEIGHT + 14),
                            }}
                        >
                            <FlatList
                                horizontal
                                data={weeks}
                                renderItem={({ item }) => (
                                    <WeekButton
                                        item={item}
                                        selected={selectedWeekId === item.id}
                                        onPress={handleWeekSelect}
                                        minWidth={WEEK_BUTTON_MIN_WIDTH}
                                        height={WEEK_BUTTON_HEIGHT}
                                        fontSize={WEEK_BUTTON_FONT}
                                    />
                                )}
                                keyExtractor={item => item.id.toString()}
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{
                                    alignItems: 'center',
                                    minHeight: rs(WEEK_BUTTON_HEIGHT),
                                }}
                            />
                        </View>
                    </View>
                }
                renderItem={({ item: dayId }) => (
                    <DaySection
                        dayId={dayId}
                        videos={weekVideos[dayId] || []}
                        isLoading={isLoading}
                        onVideoPress={handleVideoPress}
                        windowWidth={width}
                        isTablet={isTablet}
                    />
                )}
            />

            <VerticalTabBar activeTab={activeTab} onSelect={handleTabSelect} />
        </SafeAreaView>
    );
};

export default HomeScreen;
