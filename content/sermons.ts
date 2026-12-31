export interface SermonTranscriptParagraph {
  time: string;
  seconds: number;
  text: string;
}

export interface SermonMeta {
  slug: string;
  title: string;
  publishedAt: string;
  duration: string;
  durationIso: string;
  speaker: string;
  youtubeId: string;
  embedUrl: string;
  excerpt: string;
  referencedPoems: {
    title: string;
    path: string;
  }[];
  transcript: SermonTranscriptParagraph[];
}

export const sermons: SermonMeta[] = [
  {
    slug: "peace-over-success",
    title: "Peace Over Success",
    publishedAt: "2026-12-29",
    duration: "5:36",
    durationIso: "PT5M36S",
    speaker: "Alex Woodman",
    youtubeId: "ScUFy-gV9tc",
    embedUrl: "https://www.youtube.com/embed/ScUFy-gV9tc?si=9_G_UAchOZ8f105N",
    excerpt:
      "The devil grants success while God grants peace. A direct reflection on money, earthly desires, relying on God, and letting Jesus into your world.",
    referencedPoems: [
      { title: "Seek Not Earth", path: "/the-way/seek-not-earth" },
      { title: "Peace with Less", path: "/worry-and-painful-thoughts/peace-with-less" },
      { title: "Be Generous", path: "/salvation/be-generous" },
      { title: "Do Good", path: "/the-way/do-good" },
      { title: "Peaceful Thoughts", path: "/worry-and-painful-thoughts/peaceful-thoughts" },
      { title: "Temptations", path: "/worry-and-painful-thoughts/temptations" },
      { title: "Follow Jesus", path: "/salvation/follow-jesus" },
    ],
    transcript: [
      {
        time: "0:03",
        seconds: 3,
        text: "The devil grants success while God grants peace. It's something you're not going to hear ordinarily because people love money. They love earthly gain.",
      },
      {
        time: "0:31",
        seconds: 31,
        text: "Here's the truth. You have two choices. You can either worship money or you can hate money. There is no in between.",
      },
      {
        time: "0:50",
        seconds: 50,
        text: "God. He promises to satisfy our needs. Don't delude yourself into thinking that he wants to give you everything that you desire. In fact, the things you desire are most likely nothing but distractions from what you should really be doing and really be focused on.",
      },
      {
        time: "1:28",
        seconds: 88,
        text: "People forever and ever will and always have made excuses. They've found ways around this. They've lied to themselves and to other people because they want to feel that money is okay.",
      },
      {
        time: "1:58",
        seconds: 118,
        text: "I've had money, some as a programmer. I made six figures at one point. I understand money. I also understand poverty.",
      },
      {
        time: "2:21",
        seconds: 141,
        text: "I think people simply wish that the Bible or the Gospels, the New Testament, the Old Testament, they wish that these books loved money. So they say, oh, you know, it talks about money. It talks about money so much. But what are they really doing? They're lying.",
      },
      {
        time: "2:58",
        seconds: 178,
        text: "They're lying to themselves because at the end of the day, Jesus Christ made it very clear. He doesn't want everything. He denied the devil when the devil told him, I will grant you everything if you bow down and worship me.",
      },
      {
        time: "3:23",
        seconds: 203,
        text: "I wasn't joking when I said all success comes from the devil, at least earthly success. Peace is not earthly success. Peace is heavenly success. And that's what you want. And in fact, that's what most people seek in life.",
      },
      {
        time: "3:51",
        seconds: 231,
        text: "I understand that it can be a hard lesson. It can even be scary because people feel that they rely on money. But once you grow, you will find that you do not rely on money at all. You rely on God.",
      },
      {
        time: "4:20",
        seconds: 260,
        text: "People, like I said, they get scared. Truth be told, they get scared so they lie to themselves. They synthesize a teaching out of the Bible, which simply does not exist.",
      },
      {
        time: "4:38",
        seconds: 278,
        text: "I tell you, I have a visceral hatred for money. I hate the dollar. I hate physical money. I hate the idea of money. I hate what money causes people to do, think, and feel.",
      },
      {
        time: "4:59",
        seconds: 299,
        text: "I think you should join me because ultimately, the reason that Jesus Christ spends his time with me, ultimately opens the door to God is because of those sorts of things. So, as you will, let Jesus in to your world.",
      },
    ],
  },
];
