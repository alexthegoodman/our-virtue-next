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
