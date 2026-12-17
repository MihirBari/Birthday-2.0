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
  senderShortName: 'Papad',
  // Set to the day you met or started dating (YYYY-MM-DD) for the "Together Since" cosmic counter
  relationshipStartDate: '2024-06-15',
  relationshipLabel: 'Falling for you',

  // Her Sun Sign constellation displayed behind her in the night sky (Jan 18 = Capricorn)
  zodiac: {
    sign: 'Capricorn',
    symbol: '♑',
    dates: 'December 22 – January 19',
    element: 'Earth · Cardinal',
    title: 'Written in the Stars — Capricorn',
    message:
      'Born under the Sea-Goat stars on January 18: fiercely determined, quietly protective, endlessly loyal, and somehow still pure warmth to everyone lucky enough to be in your orbit.',
  },

  // Vinyl Jukebox tracks (tap the spinning vinyl to cycle)
  jukeboxTracks: [
    {
      id: 'track-birthday',
      title: 'Happy Birthday, Vanshika',
      artist: 'Birthday Dedication',
      url: '/audio/happy_birthday_vanshika.mp4',
      mode: 'audio',
    },
    {
      id: 'track-musicbox',
      title: 'Starlight Music Box',
      artist: 'Cosmic Lullaby',
      url: null,
      mode: 'musicbox',
    },
    {
      id: 'track-serenade',
      title: 'Our Song (Midnight Serenade)',
      artist: 'Dreamy Synth Pad',
      url: null,
      mode: 'serenade',
    },
  ],

  // Date Night Jar ideas (tapped from the 3D glass jar beside the pedestal)
  dateIdeas: [
    {
      id: 'date-1',
      title: 'Midnight Ice Cream & Long Drive',
      vibe: 'Spontaneous',
      note: 'Windows down, your playlist on full volume, and zero plans except driving nowhere.',
    },
    {
      id: 'date-2',
      title: 'Sunset Rooftop Picnic',
      vibe: 'Golden Hour',
      note: 'Fairy lights, warm blankets, your favorite snacks, and watching the stars appear.',
    },
    {
      id: 'date-3',
      title: 'Cook Dinner Together (No Recipes)',
      vibe: 'Cozy Night In',
      note: 'You pick the dessert, I handle the mess, and we dance in the kitchen while it cooks.',
    },
    {
      id: 'date-4',
      title: 'Sunrise Coffee & Polaroid Walk',
      vibe: 'Early Morning',
      note: 'Just us, warm coffee, and capturing candid photos before the city wakes up.',
    },
    {
      id: 'date-5',
      title: 'No-Phone Movie Marathon Fort',
      vibe: 'Blanket Fort',
      note: 'Pillows everywhere, popcorn bowls, and your favorite movies back-to-back.',
    },
  ],

  // "Our Places" 3D Star Globe pins (customize lat/lng & memories!)
  ourPlaces: [
    {
      id: 'place-1',
      name: 'Where Our Story Started',
      tag: 'First Memory',
      lat: 19.076,
      lng: 72.8777,
      color: '#f472b6',
      note: 'The city where my favorite chapter began—still feels magical every time we pass by.',
    },
    {
      id: 'place-2',
      name: 'Late Night Coastal Drive',
      tag: 'Favorite Spot',
      lat: 15.2993,
      lng: 74.124,
      color: '#fcd34d',
      note: 'Ocean breeze, endless laughter, and wishing the night would never end.',
    },
    {
      id: 'place-3',
      name: 'Paris Under Fairy Lights',
      tag: 'Dream Trip',
      lat: 48.8566,
      lng: 2.3522,
      color: '#a78bfa',
      note: 'Bucket-list promise: croissants at dawn and dancing near the Eiffel Tower at midnight.',
    },
    {
      id: 'place-4',
      name: 'Northern Lights Escape',
      tag: 'Bucket List',
      lat: 64.1466,
      lng: -21.9426,
      color: '#34d399',
      note: 'Watching the aurora borealis together wrapped in the same blanket.',
    },
    {
      id: 'place-5',
      name: 'Cherry Blossoms in Kyoto',
      tag: 'Dream Trip',
      lat: 35.0116,
      lng: 135.7681,
      color: '#fb7185',
      note: 'Walking beneath pink sakura petals holding your hand.',
    },
  ],

  // 3-Question "Only You Know" Secret Vault (customize questions & accepted answers!)
  secretVault: {
    title: 'The Secret Star Vault',
    subtitle: 'Answer 3 little questions only we know to unlock your hidden birthday surprise.',
    questions: [
      {
        id: 'q1',
        prompt: 'What cute nickname is on the sender signature of this site?',
        hint: 'Check the top or letters — starts with P!',
        accepted: ['papad'],
      },
      {
        id: 'q2',
        prompt: 'What month is your birthday universe built for?',
        hint: 'Think winter — Jan 18!',
        accepted: ['january', 'jan', '01', '1'],
      },
      {
        id: 'q3',
        prompt: 'What is your sun sign shining behind you in the sky?',
        hint: 'Sea-goat stars (Dec 22 – Jan 19)',
        accepted: ['capricorn', 'makara'],
      },
    ],
    unlockedTitle: 'Secret Birthday Promise Unlocked',
    unlockedMessage:
      'You know us better than anyone. Whenever you redeem this secret vault pass, you get one "Say Yes to Anything" day—planned completely around your wishes, zero limits, all love.',
    unlockedCouponCode: 'CAPRICORN-VIP-0118',
  },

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

  // Add a recording in public/audio and set its URL here to use your own voice.
  birthdayDuet: {
    voiceNoteUrl: null,
    message: 'Happy birthday, Vanshika. I love getting to share the little things with you. I hope this year gives us more long drives, more songs to sing together, and more reasons to stay up talking. I love you. Now cut yourself the biggest slice.',
  },

  futureLetter: {
    title: 'A Letter From the Two of Us',
    senderMessage: 'When we open this on your next birthday, I hope we have a new favorite song, another place we call ours, and a story that still makes us laugh every time we tell it.',
  },

  // Optional: custom ambient music loop (.mp3/.m4a) while exploring the cosmos.
  // When null, a gentle synthesized music-box melody plays softly after entering.
  ambientMusicUrl: null,

  // Optional: set to '/audio/avatar-greeting.mp3' for a voice note when tapping the 3D avatar
  avatarVoiceNoteUrl: null,
  avatarVoiceNoteLabel: 'A little birthday note from me',

  // Express backend base URL (leave '' to use same-origin /api via Vite proxy or Express static hosting)
  apiBaseUrl: '',

  // Optional: external webhook URL (e.g. Formspree, Web3Forms) to also receive a ping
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
