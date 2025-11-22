
// export const fetchVideos = (weekId = 1, dayId = 1) => {
//   const allDummyVideos = [
//     {
//       id: 'vid_1',
//       title: 'Animals Around Us',
//       thumbnailUrl: require('../../assets/thumbnails/Animals_Around_Us_thumb.png'),
//       videoUrl: require('../../assets/media/Animals_Around_Us.mp4'),
//       duration: '01:57',
//     },
//     {
//       id: 'vid_2',
//       title: 'Lesson 2',
//       thumbnailUrl: require('../../assets/thumbnails/lesson2.png'),
//       videoUrl: require('../../assets/media/Lesson2.mp4'),
//       duration: '01:30',
//     },
//     {
//       id: 'vid_3',
//       title: 'Lesson 3',
//       thumbnailUrl: require('../../assets/thumbnails/lesson3.png'),
//       videoUrl: require('../../assets/media/Lesson3.mp4'),
//       duration: '02:05',
//     },
//     {
//       id: 'vid_4',
//       title: 'Lesson 4',
//       thumbnailUrl: require('../../assets/thumbnails/lesson4.png'),
//       videoUrl: require('../../assets/media/Lesson4.mp4'),
//       duration: '01:22',
//     },
//     {
//       id: 'vid_5',
//       title: 'Lesson 5',
//       thumbnailUrl: require('../../assets/thumbnails/lesson5.png'),
//       videoUrl: require('../../assets/media/Lesson5.mp4'),
//       duration: '01:56',
//     },
//   ];

//   return new Promise((resolve) => {
//     setTimeout(() => {
//       // For now, return all videos regardless of week/day
//       // Later you can add logic to filter by weekId and dayId
//       resolve({
//         data: { videos: allDummyVideos },
//       });
//     }, 300); 
//   });
// };
//  export const fetchVideos = (weekId = 1, dayId = 1) => {
//   const videosByDay = {
//     1: [ // Day 1
//       {
//         id: 'vid_1',
//         title: 'Animals Around Us',
//         thumbnailUrl: require('../../assets/thumbnails/Animals_Around_Us_thumb.png'),
//         videoUrl: require('../../assets/media/Animals_Around_Us.mp4'),
//         duration: '01:57',
//       },
//       {
//         id: 'vid_2',
//         title: 'Beera in the Forest',
//         thumbnailUrl: require('../../assets/thumbnails/Beera_in_the_forest_thumb.png'),
//         videoUrl: require('../../assets/media/Beera_in_the_forest.mp4'),
//         duration: '01:49',
//       },
//       {
//         id: 'vid_3',
//         title: 'Keep Me Where I Belong',
//         thumbnailUrl: require('../../assets/thumbnails/Keep_Me_Where_I_Belong_thumb.png'),
//         videoUrl: require('../../assets/media/Keep_Me_Where_I_Belong.mp4'),
//         duration: '02:42',
//       },
//       {
//         id: 'vid_4',
//         title: 'My Family and Me',
//         thumbnailUrl: require('../../assets/thumbnails/My_Family_and_Me_thumb.png'),
//         videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
//         duration: '01:40',
//       },
//       {
//         id: 'vid_5',
//         title: 'Stamp and Print',
//         thumbnailUrl: require('../../assets/thumbnails/Stamp_and_Print_thumb.png'),
//         videoUrl: require('../../assets/media/Stamp_and_Print.mp4'),
//         duration: '01:37',
//       },
//     ],
//     2: [ // Day 2
//       {
//         id: 'vid_6',
//         title: 'Artistic Adventure',
//         thumbnailUrl: require('../../assets/thumbnails/Artistic_Adventure_thumb.png'),
//         videoUrl: require('../../assets/media/Artistic_Adventure.mp4'),
//         duration: '02:30',
//       },
//       {
//         id: 'vid_7',
//         title: 'Colors Around Us',
//         thumbnailUrl: require('../../assets/thumbnails/Colors_around_us_thumb.png'),
//         videoUrl: require('../../assets/media/Colors_around_us.mp4'),
//         duration: '01:58',
//       },
//       {
//         id: 'vid_8',
//         title: 'Grow a Plant',
//         thumbnailUrl: require('../../assets/thumbnails/Grow_a_Plant_thumb.png'),
//         videoUrl: require('../../assets/media/Grow_a_plant.mp4'),
//         duration: '01:45',
//       },
//       {
//         id: 'vid_9',
//         title: 'Guess the Sound',
//         thumbnailUrl: require('../../assets/thumbnails/Guess_the_sounds_thumb.png'),
//         videoUrl: require('../../assets/media/Guess_the_sounds.mp4'),
//         duration: '02:17',
//       },
//       {
//         id: 'vid_10',
//         title: 'Vegetables',
//         thumbnailUrl: require('../../assets/thumbnails/vegetables_thumb.png'),
//         videoUrl: require('../../assets/media/Guess_the_sounds.mp4'),
//         duration: '04:55',
//       },
//     ],
//     3: [ // Day 3
//       {
//         id: 'vid_11',
//         title: 'Nonu Cleans the Forest',
//         thumbnailUrl: require('../../assets/thumbnails/Nonu_cleans_the_forest_thumb.png'),
//         videoUrl: require('../../assets/media/Nonu_cleans_the_forest.mp4'),
//         duration: '05:30',
//       },
//       {
//         id: 'vid_12',
//         title: 'Sandy Discoveries',
//         thumbnailUrl: require('../../assets/thumbnails/Sandy_Discoveries_thumb.png'),
//         videoUrl: require('../../assets/media/Sandy_Discoveries.mp4'),
//         duration: '00:59',
//       },
//       {
//         id: 'vid_13',
//         title: 'Scavenger Hunt',
//         thumbnailUrl: require('../../assets/thumbnails/Scavenger_Hunt_thumb.png'),
//         videoUrl: require('../../assets/media/Scavenger_Hunt.mp4'),
//         duration: '02:03',
//       },
//       {
//         id: 'vid_14',
//         title: 'Shapes Around Us',
//         thumbnailUrl: require('../../assets/thumbnails/Shapes_Around_Us_thumb.png'),
//         videoUrl: require('../../assets/media/Shapes_around_us.mp4'),
//         duration: '02:42',
//       },
//       {
//         id: 'vid_15',
//         title: 'Who am I',
//         thumbnailUrl: require('../../assets/thumbnails/Who_am_I_thumb.png'),
//         videoUrl: require('../../assets/media/Who_am_I.mp4'),
//         duration: '02:47',
//       },
//     ],
//     4: [ // Day 4
//       {
//         id: 'vid_16',
//         title: 'Exploring my Aanganwadi Centre',
//         thumbnailUrl: require('../../assets/thumbnails/Exploring_my_aanganwadi_centre_thumb.png'),
//         videoUrl: require('../../assets/media/Exploring_my_aanganwadi_centre.mp4'),
//         duration: '02:30',
//       },
//       {
//         id: 'vid_17',
//         title: 'My Family and Me',
//         thumbnailUrl: require('../../assets/thumbnails/My_Family_and_Me_thumb.png'),
//         videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
//         duration: '01:40',
//       },
//       {
//         id: 'vid_18',
//         title: 'My Storage Box',
//         thumbnailUrl: require('../../assets/thumbnails/My_storage_box_thumb.png'),
//         videoUrl: require('../../assets/media/My_storage_box.mp4'),
//         duration: '01:23',
//       },
//       {
//         id: 'vid_19',
//         title: 'Playing with Sounds',
//         thumbnailUrl: require('../../assets/thumbnails/Playing_with_Sounds_thumb.png'),
//         videoUrl: require('../../assets/media/Playing_with_Sounds.mp4'),
//         duration: '00:59',
//       },
//       {
//         id: 'vid_20',
//         title: 'The Grand Tower Adventure',
//         thumbnailUrl: require('../../assets/thumbnails/The_grand_tower_adventure_thumb.png'),
//         videoUrl: require('../../assets/media/The_grand_tower_adventure.mp4'),
//         duration: '04:33',
//       },
//     ],
//     5: [ // Day 5
//       {
//         id: 'vid_21',
//         title: 'Animal Around Us',
//         thumbnailUrl: require('../../assets/thumbnails/Animals_Around_Us_thumb.png'),
//         videoUrl: require('../../assets/media/Animals_Around_Us.mp4'),
//         duration: '01:57',
//       },
//       {
//         id: 'vid_22',
//         title: 'Body Parts Rhyme',
//         thumbnailUrl: require('../../assets/thumbnails/Body_parts_rhyme_thumb.png'),
//         videoUrl: require('../../assets/media/Body_parts_rhyme.mp4'),
//         duration: '00:21',
//       },
//       {
//         id: 'vid_23',
//         title: 'Guess the Sounds',
//         thumbnailUrl: require('../../assets/thumbnails/Guess_the_sounds_thumb.png'),
//         videoUrl: require('../../assets/media/Guess_the_sounds.mp4'),
//         duration: '01:28',
//       },
//       {
//         id: 'vid_24',
//         title: 'Loud or Soft',
//         thumbnailUrl: require('../../assets/thumbnails/Loud_or_Soft_thumb.png'),
//         videoUrl: require('../../assets/media/Loud_or_Soft.mp4'),
//         duration: '02:49',
//       },
//       {
//         id: 'vid_25',
//         title: 'Paper Ball Mosaic',
//         thumbnailUrl: require('../../assets/thumbnails/Paper_Ball_Mosaic_Thumb.png'),
//         videoUrl: require('../../assets/media/Paper_Ball_Mosaic.mp4'),
//         duration: '03:12',
//       },
//     ],
//   };

//   return new Promise((resolve) => {
//     setTimeout(() => {
//       const dayVideos = videosByDay[dayId] || [];
//       resolve({
//         data: { videos: dayVideos },
//       });
//     }, 300); 
//   });
// };
export const fetchVideos = (weekId = 1, dayId = 1) => {
  // Base video data - only Day 1 and Day 2
  const baseVideos = {
    1: [ // Day 1
      {
        id: 'vid_1',
        title: 'Animals Around Us',
        thumbnailUrl: require('../../assets/thumbnails/Animals_Around_Us_thumb.png'),
        videoUrl: require('../../assets/media/Animals_Around_Us.mp4'),
        duration: '01:57',
      },
      {
        id: 'vid_2',
        title: 'Beera in the Forest',
        thumbnailUrl: require('../../assets/thumbnails/Beera_in_the_forest_thumb.png'),
        videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
        duration: '01:49',
      },
      {
        id: 'vid_3',
        title: 'Keep Me Where I Belong',
        thumbnailUrl: require('../../assets/thumbnails/Keep_Me_Where_I_Belong_thumb.png'),
        videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
        duration: '02:42',
      },
      {
        id: 'vid_4',
        title: 'My Family and Me',
        thumbnailUrl: require('../../assets/thumbnails/My_Family_and_Me_thumb.png'),
        videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
        duration: '01:40',
      },
      {
        id: 'vid_5',
        title: 'Stamp and Print',
        thumbnailUrl: require('../../assets/thumbnails/Stamp_and_Print_thumb.png'),
        videoUrl: require('../../assets/media/Animals_Around_Us.mp4'),
        duration: '01:37',
      },
    ],
    2: [ // Day 2
      {
        id: 'vid_6',
        title: 'Artistic Adventure',
        thumbnailUrl: require('../../assets/thumbnails/Artistic_Adventure_thumb.png'),
        videoUrl: require('../../assets/media/Animals_Around_Us.mp4'),
        duration: '02:30',
      },
      {
        id: 'vid_7',
        title: 'Colors Around Us',
        thumbnailUrl: require('../../assets/thumbnails/Colors_around_us_thumb.png'),
        videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
        duration: '01:58',
      },
      {
        id: 'vid_8',
        title: 'Grow a Plant',
        thumbnailUrl: require('../../assets/thumbnails/Grow_a_Plant_thumb.png'),
        videoUrl: require('../../assets/media/Animals_Around_Us.mp4'),
        duration: '01:45',
      },
      {
        id: 'vid_9',
        title: 'Guess the Sound',
        thumbnailUrl: require('../../assets/thumbnails/Guess_the_sounds_thumb.png'),
        videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
        duration: '02:17',
      },
      {
        id: 'vid_10',
        title: 'Vegetables',
        thumbnailUrl: require('../../assets/thumbnails/vegetables_thumb.png'),
        videoUrl: require('../../assets/media/My_Family_and_Me.mp4'),
        duration: '04:55',
      },
    ],
  };

  return new Promise((resolve) => {
    setTimeout(() => {

      const normalizedDayId = dayId % 2 === 0 ? 2 : 1;
      const dayVideos = baseVideos[normalizedDayId] || [];
      
      resolve({
        data: { videos: dayVideos },
      });
    }, 300); 
  });
};
