// import React, { useState, useCallback, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   FlatList,
//   ImageBackground,
//   Image,
//   Animated,
//   ActivityIndicator,
//   ScrollView,
//   useWindowDimensions,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import LinearGradient from 'react-native-linear-gradient';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import AppshalaLogo from '../../assets/logo.svg';
// import { fetchVideos } from '../api/mockApiService';

// // COLORS and STATIC DATA
// const COLORS = {
//   background: '#0a0e28',
//   white: '#FFFFFF',
//   gray: '#a9a9a6',
//   darkCard: '#1a1f3a',
//   accent: '#00D9FF',
// };
// const weeks = Array.from({ length: 36 }, (_, i) => ({ id: i + 1, name: `Week ${i + 1}` }));

// // Right Vertical Tab Data
// const TABS = [
//   { id: 'search', icon: 'magnify', label: 'Search' },
//   { id: 'home', icon: 'home', label: 'Home' },
//   { id: 'AR', icon: 'cube-outline', label: 'AR' },
//   { id: 'Attendance', icon: 'account', label: 'Attendance' },
// ];

// // --- Tab Bar Component (Vertical, Right-Aligned) ---
// const VerticalTabBar = ({ activeTab, onSelect }) => (
//   <View style={styles.tabBarContainer}>
//     {TABS.map(tab => (
//       <TouchableOpacity
//         key={tab.id}
//         style={[
//           styles.tabButton,
//           activeTab === tab.id && styles.activeTabButton
//         ]}
//         onPress={() => onSelect(tab.id)}
//         activeOpacity={0.8}>
//         <Icon
//           name={tab.icon}
//           size={28}
//           color={activeTab === tab.id ? COLORS.accent : '#fff'}
//         />
//       </TouchableOpacity>
//     ))}
//   </View>
// );

// // --- Week Button ---
// const WeekButton = React.memo(({ item, selected, onPress }) => (
//   <TouchableOpacity
//     style={[styles.weekBtn, selected && styles.weekBtnSelected]}
//     onPress={() => onPress(item.id)}
//     activeOpacity={0.7}
//   >
//     {selected && <Icon name="check" size={18} color={COLORS.background} style={{ marginRight: 8 }} />}
//     <Text style={[styles.weekBtnText, selected && styles.weekBtnTextSelected]}>
//       {item.name}
//     </Text>
//   </TouchableOpacity>
// ));

// // --- Video Card ---
// const VideoCard = React.memo(({ video, onPress, width }) => {
//   const scaleAnim = React.useRef(new Animated.Value(1)).current;
//   useEffect(() => {
//     Animated.spring(scaleAnim, {
//       toValue: 1,
//       useNativeDriver: true,
//     }).start();
//   }, []);
//   const imageSource =
//     typeof video.thumbnailUrl === 'number'
//       ? video.thumbnailUrl
//       : { uri: video.thumbnailUrl };
//   return (
//     <Animated.View style={{ width, transform: [{ scale: scaleAnim }] }}>
//       <TouchableOpacity
//         style={styles.videoCard}
//         onPress={() => onPress(video)}
//         activeOpacity={0.85}
//       >
//         <Image
//           source={imageSource}
//           style={styles.videoThumbnail}
//           resizeMode="cover"
//         />
//         <View style={styles.videoDuration}>
//           <Text style={styles.durationText}>{video.duration}</Text>
//         </View>
//         <View style={styles.videoInfo}>
//           <Text style={styles.videoTitle} numberOfLines={2}>
//             {video.title}
//           </Text>
//         </View>
//       </TouchableOpacity>
//     </Animated.View>
//   );
// });

// // --- Day Section ---
// const DaySection = React.memo(({ weekId, dayId, videos, isLoading, onVideoPress, windowWidth }) => {
//   // Responsive grid settings
//   const CARD_MIN_WIDTH = 170;
//   const GAP = 16;
//   const PADDING = windowWidth >= 700 ? 36 : 14;
//   const numCols = Math.max(2, Math.floor((windowWidth - PADDING * 2 + GAP) / (CARD_MIN_WIDTH + GAP)));
//   const cardWidth = Math.min(
//     (windowWidth - PADDING * 2 - GAP * (numCols - 1)) / numCols,
//     280 // cap card width
//   );

//   return (
//     <View style={styles.daySection}>
//       <Text style={styles.daySectionTitle}>Day {dayId}</Text>
//       {isLoading ? (
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color="#FFFFFF" />
//         </View>
//       ) : videos.length === 0 ? (
//         <View style={styles.emptyContainer}>
//           <Text style={styles.emptyText}>No videos available for this day.</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={videos}
//           renderItem={({ item }) => (
//             <VideoCard video={item} onPress={onVideoPress} width={cardWidth} />
//           )}
//           numColumns={numCols}
//           columnWrapperStyle={{
//             justifyContent: 'center',
//             gap: GAP,
//           }}
//           key={numCols}
//           contentContainerStyle={{
//             marginVertical: 10,
//             paddingBottom: 8,
//           }}
//         />
//       )}
//     </View>
//   );
// });

// // --- Main Screen ---
// const HomeScreen = ({ navigation }) => {
//   const [selectedWeekId, setSelectedWeekId] = useState(1);
//   const [weekVideos, setWeekVideos] = useState({});
//   const [isLoading, setIsLoading] = useState(false);
//   const [bannerVideo, setBannerVideo] = useState(null);
//   const [activeTab, setActiveTab] = useState('home');
//   const { width: windowWidth } = useWindowDimensions();

//   // Navigation logic for tab press
//   const handleTabSelect = useCallback(
//     (tabId) => {
//       setActiveTab(tabId);
//       if (tabId === 'search') navigation.navigate('Search');
//       else if (tabId === 'AR') navigation.navigate('AR');
//       else if (tabId === 'Attendance') navigation.navigate('Attendance');
//       else if (tabId === 'home') navigation.navigate('Home');
//     },
//     [navigation]
//   );

//   useEffect(() => {
//     const fetchBanner = async () => {
//       try {
//         const response = await fetchVideos(1, 1);
//         if (response.data.videos && response.data.videos.length > 0) {
//           setBannerVideo(response.data.videos[0]);
//         }
//       } catch (e) { }
//     };
//     fetchBanner();
//   }, []);

//   const loadWeekVideos = useCallback(async () => {
//     setIsLoading(true);
//     const videosData = {};
//     try {
//       for (let dayId = 1; dayId <= 5; dayId++) {
//         const response = await fetchVideos(selectedWeekId, dayId);
//         videosData[dayId] = response.data.videos || [];
//       }
//       setWeekVideos(videosData);
//     } catch (error) {
//       setWeekVideos({});
//     }
//     setIsLoading(false);
//   }, [selectedWeekId]);

//   useEffect(() => {
//     loadWeekVideos();
//   }, [loadWeekVideos]);

//   const handleVideoPress = useCallback(
//     (video) => {
//       if (!video?.videoUrl) return;
//       navigation.navigate('Player', {
//         videoTitle: video.title,
//         videoUrl: video.videoUrl,
//       });
//     },
//     [navigation]
//   );

//   const handleWeekSelect = (weekId) => setSelectedWeekId(weekId);

//   // Responsive paddings and maxWidth
//   const CONTENT_MAX_WIDTH = 1100;
//   const isTablet = windowWidth > 700;
//   const wrapperStyle = {
//     width: '100%',
//     maxWidth: CONTENT_MAX_WIDTH,
//     alignSelf: 'center',
//     paddingHorizontal: isTablet ? 36 : 14,
//   };

// //   return (
// //     <SafeAreaView style={styles.container}>
// //       <ScrollView
// //         style={styles.mainContent}
// //         contentContainerStyle={{
// //           alignItems: 'center',
// //           paddingBottom: 40,
// //           paddingRight: 85, // extra space for tabbar
// //         }}
// //       >
// //         <View style={wrapperStyle}>
// //           <View style={styles.topHeader}>
// //             <AppshalaLogo width={50} height={50} />
// //             <Text style={styles.headerTitle}>Good Morning!</Text>
// //           </View>
// //           <TouchableOpacity
// //             style={styles.sessionBanner}
// //             onPress={() => bannerVideo && handleVideoPress(bannerVideo)}
// //             activeOpacity={0.9}
// //           >
// //             <ImageBackground
// //               source={require('../../assets/banner.png')}
// //               style={styles.bannerImage}
// //               imageStyle={{ borderRadius: 20 }}
// //             >
// //               <LinearGradient
// //                 colors={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.2)', 'rgba(0,0,0,0.7)']}
// //                 style={styles.bannerOverlay}
// //               >
// //                 <Text style={styles.bannerSubtitle}>Let's Play Today's Session</Text>
// //                 <Text style={styles.bannerDetails}>14th November 2025 | 1 Hour 40 Minutes</Text>
// //                 <Text style={styles.bannerWeekDay}>Week 1, Day 1</Text>
// //                 <View style={styles.startButton}>
// //                   <Icon name="play" size={22} color={COLORS.background} />
// //                   <Text style={styles.startButtonText}>Start session</Text>
// //                 </View>
// //               </LinearGradient>
// //             </ImageBackground>
// //           </TouchableOpacity>

// //           <View style={{ marginTop: 30 }}>
// //             <FlatList
// //               horizontal
// //               data={weeks}
// //               renderItem={({ item }) => (
// //                 <WeekButton
// //                   item={item}
// //                   selected={selectedWeekId === item.id}
// //                   onPress={handleWeekSelect}
// //                 />
// //               )}
// //               keyExtractor={(item) => item.id.toString()}
// //               showsHorizontalScrollIndicator={false}
// //             />
// //           </View>

// //           {[1, 2, 3, 4, 5].map((dayId) => (
// //             <DaySection
// //               key={dayId}
// //               weekId={selectedWeekId}
// //               dayId={dayId}
// //               videos={weekVideos[dayId] || []}
// //               isLoading={isLoading}
// //               onVideoPress={handleVideoPress}
// //               windowWidth={windowWidth}
// //             />
// //           ))}
// //         </View>
// //       </ScrollView>
// //       {/* Right side vertical tab bar */}
// //       <VerticalTabBar activeTab={activeTab} onSelect={handleTabSelect} />
// //     </SafeAreaView>
// //   );
// // };
// return (
//   <SafeAreaView style={styles.container}>
//     <FlatList
//       data={[1, 2, 3, 4, 5]} // Day ids are items
//       keyExtractor={dayId => String(dayId)}
//       contentContainerStyle={{
//         alignItems: 'center',
//         paddingBottom: 40,
//         paddingRight: 85 // extra space for tabbar
//       }}
//       style={wrapperStyle}
//       ListHeaderComponent={
//         <>
//           <View style={styles.topHeader}>
//             <AppshalaLogo width={50} height={50} />
//             <Text style={styles.headerTitle}>Good Morning!</Text>
//           </View>
//           <TouchableOpacity
//             style={styles.sessionBanner}
//             onPress={() => bannerVideo && handleVideoPress(bannerVideo)}
//             activeOpacity={0.9}
//           >
//             <ImageBackground
//               source={require('../../assets/banner.png')}
//               style={styles.bannerImage}
//               imageStyle={{ borderRadius: 20 }}
//             >
//               <LinearGradient
//                 colors={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.2)', 'rgba(0,0,0,0.7)']}
//                 style={styles.bannerOverlay}
//               >
//                 <Text style={styles.bannerSubtitle}>Let's Play Today's Session</Text>
//                 <Text style={styles.bannerDetails}>14th November 2025 | 1 Hour 40 Minutes</Text>
//                 <Text style={styles.bannerWeekDay}>Week 1, Day 1</Text>
//                 <View style={styles.startButton}>
//                   <Icon name="play" size={22} color={COLORS.background} />
//                   <Text style={styles.startButtonText}>Start session</Text>
//                 </View>
//               </LinearGradient>
//             </ImageBackground>
//           </TouchableOpacity>

//           {/* Week selector horizontal FlatList */}
//           <View style={{ marginTop: 30,  height: 54 }}>
//             <FlatList
//               horizontal
//               data={weeks}
//               renderItem={({ item }) => (
//                 <WeekButton
//                   item={item}
//                   selected={selectedWeekId === item.id}
//                   onPress={handleWeekSelect}
//                 />
//               )}
//               keyExtractor={(item) => item.id.toString()}
//               showsHorizontalScrollIndicator={false}
//             />
//           </View>
//         </>
//       }
//       renderItem={({ item: dayId }) => (
//         <DaySection
//           weekId={selectedWeekId}
//           dayId={dayId}
//           videos={weekVideos[dayId] || []}
//           isLoading={isLoading}
//           onVideoPress={handleVideoPress}
//           windowWidth={windowWidth}
//         />
//       )}
//     />

//     {/* Right side vertical tab bar */}
//     <VerticalTabBar activeTab={activeTab} onSelect={handleTabSelect} />
//   </SafeAreaView>
// );
// };
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: COLORS.background },
//   mainContent: { flex: 1 },
//   topHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
//   headerTitle: { color: COLORS.white, fontSize: 24, fontWeight: 'bold', marginLeft: 16 },
//   sessionBanner: { height: 260, borderRadius: 20, marginVertical: 12, overflow: 'hidden' },
//   bannerImage: { flex: 1, borderRadius: 20 },
//   bannerOverlay: { flex: 1, padding: 30, justifyContent: 'center', borderRadius: 20 },
//   bannerSubtitle: { color: '#e0e0e0', fontSize: 20, fontWeight: 'bold' },
//   bannerDetails: { color: '#c0c0c0', fontSize: 15, marginVertical: 6 },
//   bannerWeekDay: { color: '#c0c0c0', fontSize: 15, marginBottom: 10 },
//   startButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 30, paddingVertical: 10, paddingHorizontal: 20, alignSelf: 'flex-start', marginTop: 15 },
//   startButtonText: { color: COLORS.background, fontSize: 17, fontWeight: 'bold', marginLeft: 10 },
// //   weekBtn: { marginRight: 12, paddingVertical: 10, paddingHorizontal: 22, borderRadius: 8, backgroundColor: COLORS.darkCard, flexDirection: 'row', alignItems: 'center' },
// weekBtn: {
//   minWidth: 90,
//   height: 38,
//   marginRight: 12,
//   paddingHorizontal: 20,
//   borderRadius: 8,
//   backgroundColor: COLORS.darkCard,
//   flexDirection: 'row',
//   alignItems: 'center',
//   justifyContent: 'flex-start'
// },

//   weekBtnSelected: { backgroundColor: COLORS.white },
//   weekBtnText: { color: COLORS.gray, fontSize: 17, fontWeight: '600' },
//   weekBtnTextSelected: { color: COLORS.background },
//   daySection: { marginTop: 13, minHeight: 180 },
//   daySectionTitle: { color: COLORS.white, fontSize: 19, fontWeight: '600', marginBottom: 8 },
//   videoCard: { borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.darkCard, marginRight: 10 },
//   videoThumbnail: { width: '100%', height: 95, backgroundColor: '#2a2f5a' },
//   videoDuration: { position: 'absolute', bottom: 28, right: 7, backgroundColor: 'rgba(0, 0, 0, 0.8)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
//   durationText: { color: COLORS.white, fontSize: 10, fontWeight: '600' },
//   videoInfo: { padding: 7, height: 38 },
//   videoTitle: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
//   loadingContainer: { height: 150, justifyContent: 'center', alignItems: 'center' },
//   emptyContainer: { height: 120, justifyContent: 'center', alignItems: 'center' },
//   emptyText: { color: COLORS.gray, fontSize: 15, fontWeight: '600' },
//   // --- Tab bar styles ---
//   tabBarContainer: {
//     position: 'absolute',
//     right: 8,
//     top: '50%',
//     transform: [{ translateY: -100 }], // If bar is ~200px tall, half is 100px
//     zIndex: 30,
//     backgroundColor: 'rgba(20,23,49,0.92)',
//     borderRadius: 18,
//     paddingVertical: 4,
//     paddingHorizontal: 2,
//     alignItems: 'center'
//   },
//   tabButton: {
//     marginVertical: 6,
//     padding: 8,
//     borderRadius: 14,
//     backgroundColor: 'transparent'
//   },
//   activeTabButton: {
//     backgroundColor: '#181D35'
//   }
// });

// export default HomeScreen;

