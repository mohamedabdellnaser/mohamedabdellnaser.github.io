/* Do not name files, folders, ids or classes with the word "ads": content blockers block them.
   AI video ads shown in the "Ads" section of the home page.
   Add one entry per ad. Put video files in assets/videos/ (MP4, ideally under 25 MB each) with a poster image,
   or use a YouTube video id instead of a file.

   Fields:
     title:  { ar: '...', en: '...' }      shown under the video
     note:   { ar: '...', en: '...' }      optional second line (client, product, tools used)
     src:    'assets/videos/my-ad.mp4'        a video file (H.264 Main, yuv420p) ...
     webm:   'assets/videos/my-ad.webm'       optional VP9 copy for browsers without H.264
     poster: 'assets/videos/my-ad.jpg'        ... and its cover image
     youtube:'VIDEO_ID'                    or a YouTube id instead of src
     shape:  'tall' (9:16, default) | 'wide' (16:9) | 'square' (1:1)

   Example:
     { title: { ar: 'إعلان عطر', en: 'Perfume ad' }, src: 'assets/videos/perfume.mp4', poster: 'assets/videos/perfume.jpg', shape: 'tall' },
     { title: { ar: 'إعلان مطعم', en: 'Restaurant ad' }, youtube: 'VIDEO_ID', shape: 'wide' },
*/
window.VIDEOS = [
  {
    title: { ar: 'كافيه سكون — الأقصر', en: 'Sukoon Café — Luxor' },
    note: { ar: 'إعلان فيديو بالذكاء الاصطناعي', en: 'AI video ad' },
    src: 'assets/videos/sukoon-cafe.mp4', webm: 'assets/videos/sukoon-cafe.webm', poster: 'assets/videos/sukoon-cafe.jpg', shape: 'tall'
  },
  {
    title: { ar: 'كافيه سكون — اقفل على الدوشة', en: 'Sukoon Café — Shut Out the Noise' },
    note: { ar: 'إعلان فيديو', en: 'Video ad' },
    src: 'assets/videos/sukoon-cafe-2.mp4', webm: 'assets/videos/sukoon-cafe-2.webm', poster: 'assets/videos/sukoon-cafe-2.jpg', shape: 'tall'
  },
  {
    title: { ar: 'رماله — كل كوباية ليها حكاية', en: 'Rmallah Specialty Coffee — Every Cup Has a Story' },
    note: { ar: 'إعلان فيديو', en: 'Video ad' },
    src: 'assets/videos/rmallah-coffee.mp4', webm: 'assets/videos/rmallah-coffee.webm', poster: 'assets/videos/rmallah-coffee.jpg', shape: 'tall'
  }
];
