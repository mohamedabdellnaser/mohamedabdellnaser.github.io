/* AI video ads shown in the "Ads" section of the home page.
   Add one entry per ad. Put video files in assets/ads/ (MP4, ideally under 25 MB each) with a poster image,
   or use a YouTube video id instead of a file.

   Fields:
     title:  { ar: '...', en: '...' }      shown under the video
     note:   { ar: '...', en: '...' }      optional second line (client, product, tools used)
     src:    'assets/ads/my-ad.mp4'        a video file (H.264 Main, yuv420p) ...
     webm:   'assets/ads/my-ad.webm'       optional VP9 copy for browsers without H.264
     poster: 'assets/ads/my-ad.jpg'        ... and its cover image
     youtube:'VIDEO_ID'                    or a YouTube id instead of src
     shape:  'tall' (9:16, default) | 'wide' (16:9) | 'square' (1:1)

   Example:
     { title: { ar: 'إعلان عطر', en: 'Perfume ad' }, src: 'assets/ads/perfume.mp4', poster: 'assets/ads/perfume.jpg', shape: 'tall' },
     { title: { ar: 'إعلان مطعم', en: 'Restaurant ad' }, youtube: 'VIDEO_ID', shape: 'wide' },
*/
window.ADS = [
  {
    title: { ar: 'كافيه سكون — الأقصر', en: 'Sukoon Café — Luxor' },
    note: { ar: 'إعلان فيديو بالذكاء الاصطناعي', en: 'AI video ad' },
    src: 'assets/ads/sukoon-cafe-v2.mp4', webm: 'assets/ads/sukoon-cafe-v2.webm', poster: 'assets/ads/sukoon-cafe.jpg', shape: 'tall'
  }
];
