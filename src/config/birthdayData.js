/**
 * Personalize everything for your girlfriend here!
 * When you generate her real 3D model (.glb from Avaturn, Meshy, or Tripo3D),
 * place it in `public/models/girlfriend.glb` and set `avatarGlbUrl: '/models/girlfriend.glb'`.
 */
export const BIRTHDAY_CONFIG = {
  herName: 'My Love',
  senderName: 'Yours Forever',
  // Set to her upcoming birthday in YYYY-MM-DD and HH:MM:SS (local time).
  // Use the top-right "Preview / Lock" toggle to test both the countdown teaser & unlocked universe!
  birthdayDate: '2026-12-25',
  birthdayTime: '00:00:00',
  subtitle: 'A tiny cosmos built just for your birthday',

  // Optional: set to '/models/girlfriend.glb' once you drop in her .glb file
  avatarGlbUrl: null,

  // Customize the built-in stylized 3D model's look until you add a .glb
  avatarStyle: {
    skinColor: '#f5cbb7',
    hairColor: '#2a1b18',
    dressColor: '#e879a0',
    accentColor: '#ffd28e',
    eyeColor: '#2d1c19',
  },

  // Concept A: Orbiting 3D Polaroid Memory Stars
  memories: [
    {
      id: 'mem-1',
      title: 'The Day Everything Changed',
      date: 'Chapter I',
      caption: 'I still remember how my heart skipped the moment you smiled across the table.',
      accent: '#ff9ebb',
      emoji: '✨',
    },
    {
      id: 'mem-2',
      title: 'Late Night Drives & Playlists',
      date: 'Chapter II',
      caption: 'Windows down, your favorite song on repeat, and nowhere we needed to be.',
      accent: '#a5b4fc',
      emoji: '🌙',
    },
    {
      id: 'mem-3',
      title: 'Coffee & Quiet Mornings',
      date: 'Chapter III',
      caption: 'Even the most ordinary morning feels like my favorite place when you are there.',
      accent: '#fcd34d',
      emoji: '☕',
    },
    {
      id: 'mem-4',
      title: 'Our Spontaneous Adventure',
      date: 'Chapter IV',
      caption: 'Wrong turns, too much laughter, and memories I want to replay forever.',
      accent: '#6ee7b7',
      emoji: '🌸',
    },
    {
      id: 'mem-5',
      title: 'Right Here, Today',
      date: 'Happy Birthday',
      caption: 'Watching you grow, shine, and smile is the greatest gift of my life.',
      accent: '#f9a8d4',
      emoji: '🎂',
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
    },
  ],
};
