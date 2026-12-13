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
