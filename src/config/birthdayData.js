/**
 * Personalize everything for her here!
 * - Audio files: place .mp3 / .m4a / .mp4 / .wav files in `public/audio/`
 *   and reference them as `/audio/filename.mp3`.
 * - Photos: place images in `public/images/` and set `imageUrl: '/images/photo.jpg'` on any memory.
 * - Custom 3D avatar: place `girlfriend.glb` in `public/models/` and set `avatarGlbUrl: '/models/girlfriend.glb'`.
 */
export const BIRTHDAY_CONFIG = {
  herName: 'Vanshika',
  senderName: 'Yours Forever- Papad',
  // Set to her upcoming birthday in YYYY-MM-DD and HH:MM:SS (local time).
  // Set `requireBirthdayUnlock: true` before deploying if you want it locked until midnight
  // (you can still bypass the lock anytime with `?preview=1` in the URL).
  birthdayDate: '2027-01-18',
  birthdayTime: '00:00:00',
  requireBirthdayUnlock: false,
  subtitle: 'A tiny cosmos built just for your birthday',

  // Sweet notes shown in a floating speech bubble when tapping the 3D avatar
  avatarCompliments: [
    'Happy Birthday, Vanshika! Every star in here is for you.',
    'You make every ordinary day feel like magic.',
    'Tap any Polaroid or unbox your gift whenever you are ready!',
    'My favorite smile in the entire universe.',
  ],

  // Plays automatically when "Make a Wish" is opened (and ducks automatically while mic is listening)
  birthdaySongUrl: '/audio/happy_birthday_vanshika.mp4',
  birthdaySongTitle: 'Happy Birthday, Vanshika',

  // Optional: custom ambient music loop (.mp3/.m4a) while exploring the cosmos.
  // When null, a gentle synthesized music-box melody plays softly after entering.
  ambientMusicUrl: null,

  // Optional: set to '/audio/avatar-greeting.mp3' for a voice note when tapping the 3D avatar
  avatarVoiceNoteUrl: null,
  avatarVoiceNoteLabel: 'A little birthday note from me',

  // Optional: webhook URL (e.g. Formspree, Web3Forms, or custom endpoint) to receive a ping
  // when she sends her wish or claims a birthday coupon.
  notificationWebhookUrl: null,

  // Custom 3D .glb avatar loaded onto the crescent moon pedestal
  avatarGlbUrl: '/models/Saree_3D_Model_Refined.glb',

  // Built-in 3D avatar styling matched to Vanshika's purple saree & maang tikka look
  avatarStyle: {
    skinColor: '#dc9f7d',
    hairColor: '#241816',
    dressColor: '#462673',
    accentColor: '#f0cc7a',
    bangleColor: '#6d3fd4',
    eyeColor: '#2a1812',
    lipColor: '#b85468',
  },

  // Concept A: Orbiting 3D Polaroid Memory Stars
  // Add optional `imageUrl: '/images/...'` and `voiceNoteUrl: '/audio/...'` per memory.
  memories: [
    {
      id: 'mem-1',
      title: 'The Day Everything Changed',
      date: 'Chapter I',
      caption: 'I still remember how my heart skipped the moment you smiled across the table.',
      accent: '#ff9ebb',
      emoji: '✨',
      imageUrl: null,
      voiceNoteUrl: null,
      voiceNoteLabel: 'Story behind this memory',
    },
    {
      id: 'mem-2',
      title: 'Late Night Drives & Playlists',
      date: 'Chapter II',
      caption: 'Windows down, your favorite song on repeat, and nowhere we needed to be.',
      accent: '#a5b4fc',
      emoji: '🌙',
      imageUrl: null,
      voiceNoteUrl: null,
      voiceNoteLabel: 'Listen to my voice note',
    },
    {
      id: 'mem-3',
      title: 'Coffee & Quiet Mornings',
      date: 'Chapter III',
      caption: 'Even the most ordinary morning feels like my favorite place when you are there.',
      accent: '#fcd34d',
      emoji: '☕',
      imageUrl: null,
      voiceNoteUrl: null,
      voiceNoteLabel: 'Listen to my voice note',
    },
    {
      id: 'mem-4',
      title: 'Our Spontaneous Adventure',
      date: 'Chapter IV',
      caption: 'Wrong turns, too much laughter, and memories I want to replay forever.',
      accent: '#6ee7b7',
      emoji: '🌸',
      imageUrl: null,
      voiceNoteUrl: null,
      voiceNoteLabel: 'Listen to my voice note',
    },
    {
      id: 'mem-5',
      title: 'Right Here, Today',
      date: 'Happy Birthday',
      caption: 'Watching you grow, shine, and smile is the greatest gift of my life.',
      accent: '#f9a8d4',
      emoji: '🎂',
      imageUrl: null,
      voiceNoteUrl: null,
      voiceNoteLabel: 'Birthday voice note',
    },
  ],

  // Concept C: Gift Box Capsules ("Reasons I Love You" + Redeemable Coupons)
  giftCapsules: [
    {
      id: 'gift-1',
      kind: 'reason',
      label: 'Reason #01',
      title: 'The Way Your Eyes Light Up',
      message: 'Every time you talk about something you love, the whole room gets brighter.',
      color: '#fb7185',
    },
    {
      id: 'gift-2',
      kind: 'coupon',
      label: 'Birthday Coupon',
      title: 'Surprise Candlelight Dinner',
      message: 'Redeemable anytime: you pick the outfit, I handle everything else.',
      color: '#fbbf24',
    },
    {
      id: 'gift-3',
      kind: 'reason',
      label: 'Reason #07',
      title: 'Your Softest Laugh',
      message: 'It is still my favorite sound in the entire universe—bar none.',
      color: '#c084fc',
    },
    {
      id: 'gift-4',
      kind: 'coupon',
      label: 'Birthday Coupon',
      title: 'Midnight Ice Cream & Drive',
      message: 'Valid at any hour—even 2 AM cravings. No questions asked.',
      color: '#38bdf8',
    },
    {
      id: 'gift-5',
      kind: 'reason',
      label: 'Reason #14',
      title: 'How Safe You Make Home Feel',
      message: 'No matter how chaotic the day is, holding your hand resets my whole world.',
      color: '#34d399',
    },
    {
      id: 'gift-6',
      kind: 'coupon',
      label: 'Birthday Coupon',
      title: 'Weekend Getaway Pass',
      message: 'Two tickets to wherever you want to wake up next—mountains, beach, or city.',
      color: '#f472b6',
    },
  ],

  // "Open When..." Wax-Sealed Letters
  // Add optional `voiceNoteUrl: '/audio/open-birthday.mp3'` to attach a recorded voice message inside any envelope!
  openWhenLetters: [
    {
      id: 'open-birthday',
      prompt: 'Open on your birthday night',
      sealText: '♡',
      waxColor: '#d9466a',
      title: 'To My Favorite Person in Every Universe',
      body:
        'Happy Birthday, my love. Thank you for filling my days with warmth, laughter, and the kind of magic I used to think only existed in movies. Make a wish tonight—and know I will spend every year trying to make your wishes come true.',
      signOff: 'Always yours',
      voiceNoteUrl: null,
      voiceNoteLabel: 'Hear me say this out loud',
    },
    {
      id: 'open-miss-me',
      prompt: 'Open when you miss me',
      sealText: '✦',
      waxColor: '#7c3aed',
      title: 'Whenever We Are Apart',
      body:
        'Look up at the same sky for five seconds. Wherever I am, I am thinking about you too—probably replaying a photo of you or counting down until I get to hug you again.',
      signOff: 'Right beside you in spirit',
      voiceNoteUrl: null,
      voiceNoteLabel: 'Voice note for when you miss me',
    },
    {
      id: 'open-smile',
      prompt: 'Open when you need a smile',
      sealText: '✿',
      waxColor: '#e11d48',
      title: 'Emergency Smile Delivery',
      body:
        'Reminder: You are effortlessly gorgeous, ridiculously kind, and the person who still makes me smile just by texting "hey". Now go check your phone—you deserve a treat today.',
      signOff: 'Your biggest fan',
      voiceNoteUrl: null,
      voiceNoteLabel: 'Emergency smile voice note',
    },
    {
      id: 'open-tired',
      prompt: 'Open after a long, exhausting day',
      sealText: '☾',
      waxColor: '#0284c7',
      title: 'Rest Your Head, Love',
      body:
        'You do not have to carry everything by yourself. Tonight, let the world wait. Put on your comfiest hoodie, grab a warm drink, and let me take care of you.',
      signOff: 'Come rest here',
      voiceNoteUrl: null,
      voiceNoteLabel: 'Soft voice note for tonight',
    },
  ],
};
