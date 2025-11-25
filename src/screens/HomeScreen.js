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
    Platform,
} from 'react-native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppshalaLogo from '../../assets/logo.svg';
import { fetchVideos } from '../api/mockApiService';

/* -----------------------------------------------------------
   COLORS
----------------------------------------------------------- */
const COLORS = {
    background: '#0a0e28',
    white: '#fff',
    gray: '#a9a9a6',
    darkCard: '#1a1f3a',
    accent: '#00D9FF',
};

/* -----------------------------------------------------------
   RESPONSIVE HELPER - Fixed for Landscape
----------------------------------------------------------- */
// Calculate scale based on width (since always landscape)
const getResponsiveSize = (size, windowWidth, isTablet) => {
    if (isTablet) {
        // Tablet: scale based on 1024 baseline
        return (windowWidth / 1024) * size;
    } else {
        // Phone: scale based on 640 baseline (landscape phone)
        return (windowWidth / 640) * size;
    }
};

/* -----------------------------------------------------------
   WEEKS & TABS
----------------------------------------------------------- */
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

/* -----------------------------------------------------------
   VERTICAL TAB BAR
----------------------------------------------------------- */
const VerticalTabBar = ({ activeTab, onSelect, width, isTablet }) => {
    const iconSize = getResponsiveSize(isTablet ? 32 : 24, width, isTablet);
    const padding = getResponsiveSize(isTablet ? 12 : 8, width, isTablet);
    const marginVertical = getResponsiveSize(isTablet ? 8 : 6, width, isTablet);

    return (
        <View
            style={{
                position: 'absolute',
                right: getResponsiveSize(isTablet ? 16 : 8, width, isTablet),
                top: '50%',
                transform: [{ translateY: -100 }],
                zIndex: 30,
                backgroundColor: 'rgba(20,23,49,0.92)',
                borderRadius: getResponsiveSize(isTablet ? 20 : 16, width, isTablet),
                paddingVertical: getResponsiveSize(isTablet ? 8 : 4, width, isTablet),
                paddingHorizontal: getResponsiveSize(isTablet ? 6 : 2, width, isTablet),
                alignItems: 'center',
            }}
        >
            {TABS.map(tab => (
                <TouchableOpacity
                    key={tab.id}
                    style={{
                        marginVertical,
                        padding,
                        borderRadius: getResponsiveSize(isTablet ? 16 : 12, width, isTablet),
                        backgroundColor: activeTab === tab.id ? '#181D35' : 'transparent',
                    }}
                    onPress={() => onSelect(tab.id)}
                    activeOpacity={0.8}
                >
                    <Icon
                        name={tab.icon}
                        size={iconSize}
                        color={activeTab === tab.id ? COLORS.accent : COLORS.white}
                    />
                </TouchableOpacity>
            ))}
        </View>
    );
};

/* -----------------------------------------------------------
   WEEK BUTTON
----------------------------------------------------------- */
const WeekButton = React.memo(({ item, selected, onPress, width, isTablet }) => {
    const minWidth = getResponsiveSize(isTablet ? 120 : 90, width, isTablet);
    const height = getResponsiveSize(isTablet ? 44 : 36, width, isTablet);
    const fontSize = getResponsiveSize(isTablet ? 16 : 14, width, isTablet);
    const iconSize = getResponsiveSize(isTablet ? 20 : 16, width, isTablet);
    const paddingH = getResponsiveSize(isTablet ? 20 : 16, width, isTablet);
    const marginRight = getResponsiveSize(isTablet ? 12 : 10, width, isTablet);

    return (
        <TouchableOpacity
            style={{
                minWidth,
                height,
                marginRight,
                paddingHorizontal: paddingH,
                borderRadius: getResponsiveSize(isTablet ? 10 : 8, width, isTablet),
                backgroundColor: selected ? COLORS.white : COLORS.darkCard,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
            }}
            onPress={() => onPress(item.id)}
            activeOpacity={0.7}
        >
            {selected && (
                <Icon
                    name="check"
                    size={iconSize}
                    color={COLORS.background}
                    style={{ marginRight: getResponsiveSize(isTablet ? 8 : 6, width, isTablet) }}
                />
            )}

            <Text
                style={{
                    color: selected ? COLORS.background : COLORS.gray,
                    fontSize,
                    fontWeight: '600',
                }}
            >
                {item.name}
            </Text>
        </TouchableOpacity>
    );
});

/* -----------------------------------------------------------
   VIDEO CARD
----------------------------------------------------------- */
const VideoCard = React.memo(({ video, onPress, cardWidth, windowWidth, isTablet }) => {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;
    const imageHeight = getResponsiveSize(isTablet ? 140 : 100, windowWidth, isTablet);
    const fontSize = getResponsiveSize(isTablet ? 14 : 12, windowWidth, isTablet);
    const durationFontSize = getResponsiveSize(isTablet ? 11 : 10, windowWidth, isTablet);
    const padding = getResponsiveSize(isTablet ? 10 : 8, windowWidth, isTablet);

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
        <Animated.View style={{ width: cardWidth, transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                style={{
                    borderRadius: getResponsiveSize(isTablet ? 14 : 12, windowWidth, isTablet),
                    overflow: 'hidden',
                    backgroundColor: COLORS.darkCard,
                    marginRight: getResponsiveSize(isTablet ? 16 : 12, windowWidth, isTablet),
                }}
                onPress={() => onPress(video)}
                activeOpacity={0.85}
            >
                <Image
                    source={imageSource}
                    style={{
                        width: '100%',
                        height: imageHeight,
                        backgroundColor: '#2a2f5a',
                    }}
                    resizeMode="cover"
                />

                {/* duration */}
                <View
                    style={{
                        position: 'absolute',
                        bottom: getResponsiveSize(isTablet ? 54 : 42, windowWidth, isTablet),
                        right: getResponsiveSize(isTablet ? 10 : 8, windowWidth, isTablet),
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        paddingHorizontal: getResponsiveSize(isTablet ? 8 : 6, windowWidth, isTablet),
                        paddingVertical: getResponsiveSize(isTablet ? 4 : 3, windowWidth, isTablet),
                        borderRadius: getResponsiveSize(isTablet ? 6 : 4, windowWidth, isTablet),
                    }}
                >
                    <Text
                        style={{
                            color: COLORS.white,
                            fontSize: durationFontSize,
                            fontWeight: '600',
                        }}
                    >
                        {video.duration}
                    </Text>
                </View>

                {/* title */}
                <View style={{
                    padding,
                    minHeight: getResponsiveSize(isTablet ? 50 : 42, windowWidth, isTablet)
                }}>
                    <Text
                        style={{
                            color: COLORS.white,
                            fontSize,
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

/* -----------------------------------------------------------
   DAY SECTION (HORIZONTAL ROW)
----------------------------------------------------------- */
const DaySection = React.memo(
    ({ dayId, videos, isLoading, onVideoPress, windowWidth, isTablet }) => {
        // Calculate card width based on screen size
        // Phone: ~4 cards visible, Tablet: ~5 cards visible
        const tabBarWidth = getResponsiveSize(isTablet ? 80 : 60, windowWidth, isTablet);
        const sidePadding = getResponsiveSize(isTablet ? 24 : 16, windowWidth, isTablet);
        const availableWidth = windowWidth - tabBarWidth - (sidePadding * 2);

        const cardsVisible = isTablet ? 3.5 : 3.5;
        const cardSpacing = getResponsiveSize(isTablet ? 16 : 12, windowWidth, isTablet);
        const cardWidth = (availableWidth - (cardSpacing * cardsVisible)) / cardsVisible;

        const titleFontSize = getResponsiveSize(isTablet ? 18 : 16, windowWidth, isTablet);
        const marginTop = getResponsiveSize(isTablet ? 24 : 20, windowWidth, isTablet);
        const marginBottom = getResponsiveSize(isTablet ? 12 : 10, windowWidth, isTablet);

        return (
            <View
                style={{
                    marginTop,
                    width: '100%',
                }}
            >
                <Text
                    style={{
                        color: COLORS.white,
                        fontSize: titleFontSize,
                        fontWeight: '600',
                        marginBottom,
                    }}
                >
                    Day {dayId}
                </Text>

                {isLoading ? (
                    <View
                        style={{
                            height: getResponsiveSize(isTablet ? 100 : 80, windowWidth, isTablet),
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <ActivityIndicator size="large" color={COLORS.white} />
                    </View>
                ) : videos.length === 0 ? (
                    <View
                        style={{
                            height: getResponsiveSize(isTablet ? 100 : 80, windowWidth, isTablet),
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Text
                            style={{
                                color: COLORS.gray,
                                fontSize: getResponsiveSize(isTablet ? 16 : 14, windowWidth, isTablet),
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
                        keyExtractor={(item, index) => (item?.id ? String(item.id) : String(index))}
                        contentContainerStyle={{
                            paddingVertical: getResponsiveSize(isTablet ? 8 : 6, windowWidth, isTablet),
                        }}
                        renderItem={({ item }) => (
                            <VideoCard
                                video={item}
                                onPress={onVideoPress}
                                cardWidth={cardWidth}
                                windowWidth={windowWidth}
                                isTablet={isTablet}
                            />
                        )}
                    />
                )}
            </View>
        );
    }
);

/* -----------------------------------------------------------
   MAIN SCREEN
----------------------------------------------------------- */
const HomeScreen = ({ navigation }) => {
    const [selectedWeekId, setSelectedWeekId] = useState(1);
    const [weekVideos, setWeekVideos] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [bannerVideo, setBannerVideo] = useState(null);
    const [activeTab, setActiveTab] = useState('home');

    const { width, height } = useWindowDimensions();

    // Determine if tablet based on width (since always landscape)
    const isTablet = width >= 768;

    // Tab bar takes up space on the right
    const tabBarSpace = getResponsiveSize(isTablet ? 80 : 60, width, isTablet);
    const horizontalPadding = getResponsiveSize(isTablet ? 24 : 16, width, isTablet);

    /* ---------------- TAB HANDLING ---------------- */
    const handleTabSelect = useCallback(
        tabId => {
            setActiveTab(tabId);
            if (tabId === 'search') navigation.navigate('Search');
            else if (tabId === 'AR') navigation.navigate('AR');
            else if (tabId === 'Attendance') navigation.navigate('Attendance');
            else if (tabId === 'home') navigation.navigate('Home');
        },
        [navigation]
    );

    /* ---------------- BANNER FETCH ---------------- */
    useEffect(() => {
        const fetchBanner = async () => {
            try {
                const response = await fetchVideos(1, 1);
                if (response?.data?.videos?.length > 0) {
                    setBannerVideo(response.data.videos[0]);
                }
            } catch (e) {
                console.error('Banner fetch error:', e);
            }
        };
        fetchBanner();
    }, []);

    /* ---------------- WEEK VIDEOS FETCH ---------------- */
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
            console.error('Week videos fetch error:', error);
            setWeekVideos({});
        }

        setIsLoading(false);
    }, [selectedWeekId]);

    useEffect(() => {
        loadWeekVideos();
    }, [loadWeekVideos]);

    /* ---------------- VIDEO PRESS ---------------- */
    const handleVideoPress = useCallback(
        video => {
            if (!video?.videoUrl) return;
            navigation.navigate('Player', {
                videoTitle: video.title,
                videoUrl: video.videoUrl,
            });
        },
        [navigation]
    );

    const handleWeekSelect = id => setSelectedWeekId(id);

    /* -----------------------------------------------------------
       UI RENDER
    ----------------------------------------------------------- */
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
            <FlatList
                data={[1, 2, 3, 4, 5]}
                keyExtractor={d => d.toString()}
                contentContainerStyle={{
                    paddingBottom: getResponsiveSize(isTablet ? 40 : 30, width, isTablet),
                    paddingRight: tabBarSpace, // Space for vertical tab bar
                }}
                style={{
                    width: '100%',
                    paddingHorizontal: horizontalPadding,
                }}
                ListHeaderComponent={
                    <View style={{ width: '100%' }}>
                        {/* HEADER */}
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginBottom: getResponsiveSize(isTablet ? 20 : 16, width, isTablet),
                                marginTop: getResponsiveSize(isTablet ? 8 : 4, width, isTablet),
                            }}
                        >
                            <AppshalaLogo
                                width={getResponsiveSize(isTablet ? 60 : 48, width, isTablet)}
                                height={getResponsiveSize(isTablet ? 60 : 48, width, isTablet)}
                            />

                            <Text
                                style={{
                                    color: COLORS.white,
                                    fontSize: getResponsiveSize(isTablet ? 24 : 20, width, isTablet),
                                    fontWeight: 'bold',
                                    marginLeft: getResponsiveSize(isTablet ? 16 : 12, width, isTablet),
                                }}
                            >
                                Good Morning!
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={{
                                position: 'absolute',
                                bottom: 100,
                                right: 20,
                                backgroundColor: '#00D9FF',
                                padding: 16,
                                borderRadius: 50,
                            }}
                            onPress={() => navigation.navigate('ARTest')}
                        >
                            <Text style={{ color: '#fff', fontWeight: 'bold' }}>Test AR</Text>
                        </TouchableOpacity>

                        {/* BANNER */}
                        <TouchableOpacity
                            style={{
                                height: getResponsiveSize(isTablet ? 200 : 140, width, isTablet),
                                borderRadius: getResponsiveSize(isTablet ? 24 : 20, width, isTablet),
                                marginVertical: getResponsiveSize(isTablet ? 12 : 10, width, isTablet),
                                overflow: 'hidden',
                            }}
                            onPress={() => bannerVideo && handleVideoPress(bannerVideo)}
                            activeOpacity={0.9}
                        >
                            <ImageBackground
                                source={require('../../assets/banner.png')}
                                style={{ flex: 1 }}
                                imageStyle={{
                                    borderRadius: getResponsiveSize(isTablet ? 24 : 20, width, isTablet)
                                }}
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
                                        borderRadius: getResponsiveSize(isTablet ? 24 : 20, width, isTablet),
                                        padding: getResponsiveSize(isTablet ? 32 : 24, width, isTablet),
                                    }}
                                >
                                    <Text
                                        style={{
                                            color: '#e0e0e0',
                                            fontSize: getResponsiveSize(isTablet ? 20 : 16, width, isTablet),
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        Let's Play Today's Session
                                    </Text>

                                    <Text
                                        style={{
                                            color: '#c0c0c0',
                                            fontSize: getResponsiveSize(isTablet ? 15 : 13, width, isTablet),
                                            marginVertical: getResponsiveSize(isTablet ? 6 : 4, width, isTablet),
                                        }}
                                    >
                                        14th November 2025 | 1 Hour 40 Minutes
                                    </Text>

                                    <Text
                                        style={{
                                            color: '#c0c0c0',
                                            fontSize: getResponsiveSize(isTablet ? 15 : 13, width, isTablet),
                                            marginBottom: getResponsiveSize(isTablet ? 10 : 8, width, isTablet),
                                        }}
                                    >
                                        Week 1, Day 1
                                    </Text>

                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            backgroundColor: '#fff',
                                            borderRadius: getResponsiveSize(isTablet ? 32 : 28, width, isTablet),
                                            paddingVertical: getResponsiveSize(isTablet ? 10 : 8, width, isTablet),
                                            paddingHorizontal: getResponsiveSize(isTablet ? 18 : 14, width, isTablet),
                                            alignSelf: 'flex-start',
                                            marginTop: getResponsiveSize(isTablet ? 8 : 6, width, isTablet),
                                        }}
                                    >
                                        <Icon
                                            name="play"
                                            size={getResponsiveSize(isTablet ? 24 : 20, width, isTablet)}
                                            color={COLORS.background}
                                        />
                                        <Text
                                            style={{
                                                color: COLORS.background,
                                                fontSize: getResponsiveSize(isTablet ? 16 : 14, width, isTablet),
                                                fontWeight: 'bold',
                                                marginLeft: getResponsiveSize(isTablet ? 10 : 8, width, isTablet),
                                            }}
                                        >
                                            Start session
                                        </Text>
                                    </View>
                                </LinearGradient>
                            </ImageBackground>
                        </TouchableOpacity>

                        {/* WEEK SELECTOR */}
                        <View
                            style={{
                                marginTop: getResponsiveSize(isTablet ? 24 : 20, width, isTablet),
                                height: getResponsiveSize(isTablet ? 60 : 50, width, isTablet),
                            }}
                        >
                            <FlatList
                                horizontal
                                data={weeks}
                                keyExtractor={item => item.id.toString()}
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{
                                    alignItems: 'center',
                                }}
                                renderItem={({ item }) => (
                                    <WeekButton
                                        item={item}
                                        selected={selectedWeekId === item.id}
                                        onPress={handleWeekSelect}
                                        width={width}
                                        isTablet={isTablet}
                                    />
                                )}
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

            {/* TAB BAR */}
            <VerticalTabBar
                activeTab={activeTab}
                onSelect={handleTabSelect}
                width={width}
                isTablet={isTablet}
            />
        </SafeAreaView>
    );
};

export default HomeScreen;
