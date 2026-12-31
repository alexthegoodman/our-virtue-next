export interface BlogPostMeta {
  slug: string;
  title: string;
  subtitle: string;
  publishedAt: string;
  readingTime: string;
  excerpt: string;
  sourceArticle: {
    title: string;
    publication: string;
    author: string;
    publishedAt: string;
    url: string;
  };
  referencedPoems: {
    title: string;
    path: string;
  }[];
}

export const blogPosts: BlogPostMeta[] = [
  {
    slug: "a-good-name-in-secret",
    title:
      "A Good Name in Secret: Reputation, Gossip, and Fearing God Alone",
    subtitle:
      "Reflecting on Matthew Lee Anderson’s Christianity Today essay on reputation and God’s glory through Our Virtue’s poems on acting in secret, integrity, wise speech, charitable trust, and fearless obedience.",
    publishedAt: "2026-12-31",
    readingTime: "9 min read",
    excerpt:
      "A good name is better than riches—yet chasing status hollows out the soul. Reading Matthew Lee Anderson alongside Our Virtue’s poems shows how to guard integrity in private, refuse gossip and evil suspicions, and fear God more than the crowd.",
    sourceArticle: {
      title: "The Glory of God and the Good of Reputation",
      publication: "Christianity Today",
      author: "Matthew Lee Anderson",
      publishedAt: "2026-12-30",
      url: "https://www.christianitytoday.com/2026/12/glory-of-god-good-of-reputation-honor-theology/",
    },
    referencedPoems: [
      { title: "Act in Secret", path: "/the-straight-path/act-in-secret" },
      { title: "Be Humble", path: "/the-straight-path/be-humble" },
      { title: "Act Honorably", path: "/the-straight-path/act-honorably" },
      { title: "Speak Wisely", path: "/the-straight-path/speak-wisely" },
      { title: "Trust Each Other", path: "/being-together/trust-each-other" },
      { title: "Judge Righteously", path: "/the-straight-path/judge-righteously" },
      { title: "Walk Straight", path: "/the-straight-path/walk-straight" },
      { title: "Blame Yourself", path: "/being-together/blame-yourself" },
      { title: "Being Hated", path: "/evildoers-and-wicked-people/being-hated" },
      { title: "Have Courage", path: "/his-design/have-courage" },
      { title: "Fear Him", path: "/the-way/fear-him" },
    ],
  },
  {
    slug: "the-cost-of-staying",
    title:
      "The Cost of Staying: Caregiving, Lament, and Being Seen in the Low Spot",
    subtitle:
      "Reflecting on Wendy Kiyomi’s Christianity Today essay on full-time caregiving through Our Virtue’s poems on love as suffering, honest prayer, carrying burdens together, and serving in secret.",
    publishedAt: "2026-12-30",
    readingTime: "9 min read",
    excerpt:
      "When a mother caring full-time for her disabled adult daughter names the loneliness, exhaustion, and silence of unanswered prayer, what does faith have to offer? Our Virtue’s poems on costly love, lament, and taking action for the helpless meet caregivers in the low spot—and call the church to show up.",
    sourceArticle: {
      title: "Blessed Are the Caregivers",
      publication: "Christianity Today",
      author: "Wendy Kiyomi",
      publishedAt: "2026-12-30",
      url: "https://www.christianitytoday.com/2026/12/blessed-are-the-caregivers-wendy-kiyomi/",
    },
    referencedPoems: [
      { title: "Love One Another", path: "/salvation/love-one-another" },
      { title: "Blessed Costs", path: "/the-way/blessed-costs" },
      { title: "Follow The Doctor", path: "/being-together/follow-the-doctor" },
      { title: "Cry No More", path: "/suffering/cry-no-more" },
      { title: "Call to Him", path: "/salvation/call-to-him" },
      { title: "Endure Affliction", path: "/suffering/endure-affliction" },
      { title: "Be Not Weak", path: "/suffering/be-not-weak" },
      { title: "Be Humble", path: "/the-straight-path/be-humble" },
      { title: "Be Generous", path: "/salvation/be-generous" },
      { title: "Act in Secret", path: "/the-straight-path/act-in-secret" },
      { title: "Be Understanding", path: "/being-together/be-understanding" },
      {
        title: "Peaceful Thoughts",
        path: "/worry-and-painful-thoughts/peaceful-thoughts",
      },
    ],
  },
  {
    slug: "scripture-under-bamboo-stalks",
    title:
      "Scripture Under Bamboo Stalks: Audio Bibles, Courage, and Carrying the Word",
    subtitle:
      "Reflecting on the surge of Bible apps and solar-powered audio Scripture across Africa through Our Virtue’s poems on modern tools, enduring affliction, literacy, and serving the poor.",
    publishedAt: "2026-12-24",
    readingTime: "8 min read",
    excerpt:
      "From forty worshipers meeting under bamboo stalks in rural Nigeria to translators laboring from hideouts, how should believers view technology, literacy, and sacrifice in spreading Scripture? Our Virtue’s poems on modern tools, endurance, and caring for the poor offer a grounded answer.",
    sourceArticle: {
      title: "Use of Bible Apps Surges in Africa",
      publication: "Christianity Today",
      author: "Emmanuel Nwachukwu",
      publishedAt: "2026-12-18",
      url: "https://www.christianitytoday.com/2026/12/use-of-bible-apps-surges-in-parts-of-africa/",
    },
    referencedPoems: [
      { title: "Be Generous", path: "/salvation/be-generous" },
      { title: "One Church", path: "/the-people/one-church" },
      { title: "Spread the Word", path: "/the-way/spread-the-word" },
      { title: "Practice the Word", path: "/the-straight-path/practice-the-word" },
      { title: "One Book", path: "/the-people/one-book" },
      { title: "Being Hated", path: "/evildoers-and-wicked-people/being-hated" },
      { title: "Endure Affliction", path: "/suffering/endure-affliction" },
      { title: "Our Mission", path: "/salvation/our-mission" },
      { title: "Blessed Costs", path: "/the-way/blessed-costs" },
    ],
  },
  {
    slug: "a-manger-without-walls",
    title:
      "A Manger Without Walls: Hospitality, Peace, and Sharing Jesus in Bethlehem",
    subtitle:
      "Reflecting on Bethlehem’s walk-through Nativity encounter through Our Virtue’s poems on befriending unbelievers, honoring neighbors of other faiths, and the timeless Gospel.",
    publishedAt: "2026-12-20",
    readingTime: "8 min read",
    excerpt:
      "When a Bethlehem pastor’s walk-through Nativity draws thousands of Muslim and Christian neighbors amid regional conflict, how should believers share Jesus across deep divides? Our Virtue’s poems on friendship, humility, honoring others’ faith rhythms, and peace point a gentle way forward.",
    sourceArticle: {
      title:
        "Nativity Exhibit in Bethlehem Draws Thousands, Including Local Muslims",
      publication: "Christianity Today",
      author: "Jill Nelson",
      publishedAt: "2026-12-17",
      url: "https://www.christianitytoday.com/2026/12/bethlehem-christmas-nativity-encounter-jerusalem/",
    },
    referencedPoems: [
      { title: "Spread the Word", path: "/the-way/spread-the-word" },
      { title: "One Church", path: "/the-people/one-church" },
      { title: "Mind the Times", path: "/the-way/mind-the-times" },
      { title: "One Book", path: "/the-people/one-book" },
      { title: "His Servants", path: "/the-people/his-servants" },
      { title: "Believe in God", path: "/salvation/believe-in-god" },
      { title: "Be Humble", path: "/the-straight-path/be-humble" },
      { title: "Love One Another", path: "/salvation/love-one-another" },
      { title: "Make Peace", path: "/being-together/make-peace" },
    ],
  },
  {
    slug: "pastor-sheriff-and-the-law-bringer",
    title: "When a Pastor Wears the Badge: Authority, Mercy, and Caesar",
    subtitle:
      "Reflecting on Alamance County’s newly elected sheriff through Our Virtue’s poems on governance, penalty, and the church.",
    publishedAt: "2026-12-12",
    readingTime: "8 min read",
    excerpt:
      "When a North Carolina pastor steps from a barber-shop church into a sheriff’s office scarred by civil rights controversies, how should believers weigh the badge against the kingdom? Our Virtue’s poems on authority, mercy, and keeping Caesar out of worship offer a nuanced lens.",
    sourceArticle: {
      title: "The Pastor Elected to Run a Controversial Sheriff’s Office",
      publication: "Christianity Today",
      author: "Randi Richardson",
      publishedAt: "2026-12-11",
      url: "https://www.christianitytoday.com/2026/12/the-pastor-elected-to-run-a-controversial-sheriffs-office-shannon-long-alamance-county/",
    },
    referencedPoems: [
      { title: "The Law-Bringer", path: "/authority/the-law-bringer" },
      { title: "Penalty and Mercy", path: "/authority/penalty-and-mercy" },
      { title: "Like a King", path: "/authority/like-a-king" },
      { title: "One Church", path: "/the-people/one-church" },
      { title: "Make Peace", path: "/being-together/make-peace" },
      { title: "Judge Righteously", path: "/the-straight-path/judge-righteously" },
      { title: "Have Forgiveness", path: "/salvation/have-forgiveness" },
      { title: "Be Humble", path: "/the-straight-path/be-humble" },
    ],
  },
];
