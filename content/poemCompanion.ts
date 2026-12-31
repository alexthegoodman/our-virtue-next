export interface SupportingVerseRef {
  reference: string;
  note: string;
}

export interface PoemCompanionEntry {
  summary: string;
  themes: string[];
  reflectionQuestions: string[];
  practicalStep: string;
  /**
   * Scripture context for poems that do not already include a
   * "### Supporting Verses" section inside their MDX body.
   */
  supportingVerses?: SupportingVerseRef[];
}

export const poemCompanion: Record<string, PoemCompanionEntry> = {
  // ===== SALVATION =====
  "/salvation/believe-in-god": {
    summary:
      "Introduces God as mighty yet deeply personal—one who lifts the humble, rescues the poor, sees every secret, and answers with mercy and generosity when we call on Him.",
    themes: ["Faith", "God's Mercy", "Humility", "Hope"],
    reflectionQuestions: [
      "Where in your life do you feel small or overlooked, and how does knowing God lifts the humble change that?",
      "What makes it hard to trust that God's mercy is meant for you personally?",
    ],
    practicalStep:
      "Begin today with a brief, honest prayer naming one thing you cannot control and entrusting it to God.",
  },
  "/salvation/follow-jesus": {
    summary:
      "Presents Jesus Christ as the selfless Son of God who chose poverty and hardship to show us love, peace, and the path back to the Father.",
    themes: ["Jesus Christ", "Love", "Humility", "Peace"],
    reflectionQuestions: [
      "What does it mean to follow a Savior who lived in poverty rather than chasing comfort or status?",
      "Which quality of Jesus—love, peace, or selflessness—feels most urgent for you to imitate this week?",
    ],
    practicalStep:
      "Read one short Gospel passage where Jesus interacts with someone on the margins, and mirror one gesture of kindness from it.",
    supportingVerses: [
      {
        reference: "John 14:6",
        note: "Jesus declares himself the way, the truth, and the life leading to the Father.",
      },
      {
        reference: "Philippians 2:6-8",
        note: "Describes Christ humbling himself to take the form of a servant even to the point of death.",
      },
      {
        reference: "Matthew 8:20",
        note: "Highlights Jesus' earthly poverty—having nowhere to lay his head.",
      },
    ],
  },
  "/salvation/have-forgiveness": {
    summary:
      "Teaches that God forgives freely yet calls us to extend that same mercy to others—warning that resentment imprisons us while forgiveness frees the heart and stops seeking revenge.",
    themes: ["Forgiveness", "Mercy", "Letting Go", "Grace"],
    reflectionQuestions: [
      "Is there a resentment you have kept alive because it feels justified—and what is it costing your peace?",
      "What is the difference between forgiving someone from the heart and pretending the hurt never happened?",
    ],
    practicalStep:
      "Name one person you still hold a grudge against and pray specifically for their good today, choosing not to rehearse the offense.",
  },
  "/salvation/love-one-another": {
    summary:
      "Centers on the two greatest commandments: loving God above everything and loving neighbors—even enemies and the forgotten—through empathy, gentle speech, sacrifice, and unconditional care.",
    themes: ["Love", "Compassion", "Empathy", "Sacrifice"],
    reflectionQuestions: [
      "Where are you tempted to love only people who are easy to appreciate or who return the favor?",
      "Which expression of love in this poem—gentle words, empathy, or relieving someone's load—needs the most practice right now?",
    ],
    practicalStep:
      "Reach out to someone who is often overlooked or carrying a heavy load and offer an hour of concrete, unasked-for help.",
  },
  "/salvation/be-generous": {
    summary:
      "Calls believers to confront real human poverty with radical empathy and active generosity—sharing resources, time, and labor so the vulnerable are not left crying out alone.",
    themes: ["Generosity", "Poverty", "Compassion", "Service"],
    reflectionQuestions: [
      "How does comfort sometimes dull our awareness of what suffering actually feels like for others?",
      "What possession, habit, or portion of income do you hold onto most tightly—and why?",
    ],
    practicalStep:
      "Give a meaningful, quiet gift of food, money, or practical aid to someone facing hardship this week without mentioning it publicly.",
  },
  "/salvation/have-faith": {
    summary:
      "Reflects on faith as an invisible force known by the healing, perseverance, and transformation it leaves behind—turning seemingly immovable obstacles into moments of trust.",
    themes: ["Faith", "Trust", "Healing", "Perseverance"],
    reflectionQuestions: [
      "When have you seen faith quietly reshape a situation even when nothing looked different at first?",
      "What obstacle in front of you right now feels 'immovable' without God's help?",
    ],
    practicalStep:
      "Take one small step of obedience today that requires trusting God beyond what you can guarantee.",
  },
  "/salvation/call-to-him": {
    summary:
      "Opens with the Prayer of Virtue—asking God to trade conflict, impatience, pride, anger, and deceit for peace, humility, and self-control—and encourages direct, inward prayer.",
    themes: ["Prayer", "Humility", "Inner Peace", "Self-Control"],
    reflectionQuestions: [
      "Which line in the Prayer of Virtue hits closest to home for you right now?",
      "Do you usually bring God your polished thoughts or your raw struggles?",
    ],
    practicalStep:
      "Pray the opening Prayer of Virtue slowly each morning this week, pausing on the single line you resist most.",
  },
  "/salvation/our-mission": {
    summary:
      "Distills the entire vision of Our Virtue into two plain directives: relieve human poverty in every form and glorify God across the world.",
    themes: ["Mission", "Poverty", "Service", "Faith"],
    reflectionQuestions: [
      "How are relieving poverty and glorifying God directly connected in everyday life?",
      "What is one tangible way you can live out these two lines in your own neighborhood?",
    ],
    practicalStep:
      "Choose one simple, repeatable action this month that directly eases someone else's material or emotional poverty.",
    supportingVerses: [
      {
        reference: "Matthew 25:35-40",
        note: "Jesus equates feeding, clothing, and caring for the least with serving him directly.",
      },
      {
        reference: "Matthew 5:16",
        note: "Calls believers to let their light shine through good deeds so others glorify the Father.",
      },
    ],
  },

  // ===== BEING TOGETHER =====
  "/being-together/make-peace": {
    summary:
      "Urges ending conflict at every level—within ourselves, with neighbors, family, friends, and opponents—renouncing violence of hand, word, and expression in favor of peacemaking love.",
    themes: ["Peace", "Non-Violence", "Conflict Resolution", "Love"],
    reflectionQuestions: [
      "Where do subtle forms of fighting—sharp words, silence, or a cold look—show up most often in your relationships?",
      "What would it look like to stop fighting within yourself before responding to someone else?",
    ],
    practicalStep:
      "In the next tense conversation you encounter, lower your volume, pause before replying, and look for one conciliatory truth to affirm.",
  },
  "/being-together/reward-each-other": {
    summary:
      "Encourages shifting our focus from prosecuting opponents to actively recognizing, encouraging, and rewarding each other's steps toward peace and righteousness.",
    themes: ["Encouragement", "Grace", "Community", "Peace"],
    reflectionQuestions: [
      "Why is it often easier to point out someone's failures than to honor their quiet progress?",
      "Who around you has been trying to grow and would be strengthened by hearing you notice it?",
    ],
    practicalStep:
      "Send a sincere note or speak a specific word of appreciation today to someone whose good effort usually goes unmentioned.",
  },
  "/being-together/trust-each-other": {
    summary:
      "Celebrates honest, charitable trust as a seed that multiplies community growth, contrasting it with cynicism, deception, and the constant suspicion of hidden malice.",
    themes: ["Trust", "Honesty", "Community", "Grace"],
    reflectionQuestions: [
      "Where has past hurt made you quick to assume the worst motives in people who haven't earned suspicion?",
      "How does speaking plainly yourself build the kind of trust you hope to receive?",
    ],
    practicalStep:
      "Replace one cynical assumption today with a charitable interpretation—or ask a direct, gentle question instead of guessing motives.",
    supportingVerses: [
      {
        reference: "1 Corinthians 13:7",
        note: "Describes love as always trusting, always hoping, and always persevering.",
      },
      {
        reference: "Matthew 5:37",
        note: "Calls for straightforward honesty—letting your 'Yes' be yes and your 'No' be no.",
      },
    ],
  },
  "/being-together/be-understanding": {
    summary:
      "Reminds believers that everyone carries hidden weaknesses and past wounds, calling us to respond with patience, empathy, and gentleness instead of shaming or judging others by our own standards.",
    themes: ["Empathy", "Humility", "Patience", "Community"],
    reflectionQuestions: [
      "Which personal weakness or hardship helps you have more patience when someone else stumbles?",
      "When are you most tempted to expect others to process life exactly the way you do?",
    ],
    practicalStep:
      "Listen to someone today without offering a quick fix or correction—simply reflect back that you understand what they carry.",
  },
  "/being-together/follow-the-doctor": {
    summary:
      "Portrays Jesus as the Great Physician who draws near to the sick, wounded, and estranged rather than turning away—calling us to care for those society avoids.",
    themes: ["Healing", "Jesus Christ", "Compassion", "Community"],
    reflectionQuestions: [
      "Who in your community is treated like an outsider because of illness, poverty, or past trauma?",
      "How does viewing Jesus as 'The Doctor' reshape the way you approach your own hidden wounds?",
    ],
    practicalStep:
      "Move toward rather than away from someone who feels isolated this week—with presence, warmth, and zero judgment.",
  },
  "/being-together/blame-yourself": {
    summary:
      "Teaches the uncommon humility of taking ownership for your own part in conflict—trusting truth to vindicate what is right rather than scrambling to deflect liability.",
    themes: ["Humility", "Accountability", "Conflict Resolution", "Integrity"],
    reflectionQuestions: [
      "What usually rises up in you first during a disagreement—defensiveness or curiosity about your own blind spots?",
      "How does trusting God with vindication free you to admit fault more quickly?",
    ],
    practicalStep:
      "Apologize plainly for your share of one recent friction point, without adding a 'but' or blaming the other person.",
    supportingVerses: [
      {
        reference: "Matthew 7:3-5",
        note: "Urges removing the plank from your own eye before pointing out the speck in another's.",
      },
      {
        reference: "Proverbs 28:13",
        note: "Contrasts concealing sins with confessing and renouncing them to find mercy.",
      },
    ],
  },

  // ===== THE STRAIGHT PATH =====
  "/the-straight-path/practice-the-word": {
    summary:
      "Emphasizes that Scripture is meant to be lived rather than merely discussed—yet reassures anyone who feels far off that a single honest prayer returns them to God's path.",
    themes: ["Obedience", "Grace", "Prayer", "Growth"],
    reflectionQuestions: [
      "What teaching of Jesus do you understand well in theory that still needs to move into daily practice?",
      "How does knowing 'no person is too far' help you recover faster after a setback?",
    ],
    practicalStep:
      "Pick one straightforward teaching you already know and practice it intentionally before the day ends.",
  },
  "/the-straight-path/be-humble": {
    summary:
      "Points to Jesus washing his disciples' feet as the pattern of greatness—choosing the low place over wealth, status, and power so love can flow freely.",
    themes: ["Humility", "Service", "Jesus Christ", "Leadership"],
    reflectionQuestions: [
      "Where in your week do you quietly compete for the 'high spot' or recognition?",
      "What ordinary act of service feels beneath you—and why?",
    ],
    practicalStep:
      "Do one unnoticed, unglamorous chore or favor for your household or team today without expecting thanks.",
  },
  "/the-straight-path/respect-your-family": {
    summary:
      "Addresses family harmony directly, lamenting how pride, violence, and bitter divisions fracture those meant to be united—and calling households back to self-control, gentleness, and care.",
    themes: ["Family", "Self-Control", "Peace", "Respect"],
    reflectionQuestions: [
      "Which recurring trigger inside your family most often pushes you away from gentleness?",
      "What small habit of honor could help heal distance between you and a relative?",
    ],
    practicalStep:
      "Check in on a family member today with patience and warmth, letting an old irritation go unmentioned.",
    supportingVerses: [
      {
        reference: "Ephesians 6:1-4",
        note: "Calls children and parents alike toward mutual honor and gentle instruction without provoking anger.",
      },
      {
        reference: "Colossians 3:12-14",
        note: "Urges clothing household relationships in compassion, patience, forgiveness, and love.",
      },
    ],
  },
  "/the-straight-path/speak-wisely": {
    summary:
      "Warns that careless words can unravel decades of good work while restrained, humble speech brings peace—calling readers to listen more, talk less, and avoid condemning petty faults.",
    themes: ["Wise Speech", "Humility", "Patience", "Integrity"],
    reflectionQuestions: [
      "Think of a recent conversation where saying less would have protected the peace—what prompted you to keep talking?",
      "How does remembering your own flaws soften the way you speak about others' mistakes?",
    ],
    practicalStep:
      "Pause for three slow breaths before offering criticism today, and cut out gossip or venting about someone not in the room.",
  },
  "/the-straight-path/judge-righteously": {
    summary:
      "Reminds us that only God possesses full knowledge of a human heart, warning against shallow surface judgments and calling us to extend the same mercy we hope to receive.",
    themes: ["Judgment", "Mercy", "Humility", "Wisdom"],
    reflectionQuestions: [
      "When are you quickest to form a verdict about someone from surface appearances alone?",
      "If God measured you by the exact patience you showed others this week, how would that feel?",
    ],
    practicalStep:
      "Catch yourself before writing someone off today and ask what unseen context you might be missing.",
  },
  "/the-straight-path/walk-straight": {
    summary:
      "Exposes double standards and hypocrisy—applying harsh rules to others while excusing oneself—and calls believers to steady, consistent integrity that aligns heart, word, and deed.",
    themes: ["Integrity", "Consistency", "Accountability", "Humility"],
    reflectionQuestions: [
      "Is there a standard you expect from other people that you sometimes quietly bend for yourself?",
      "What helps you notice hypocrisy in your own habits before it hardens?",
    ],
    practicalStep:
      "Hold yourself strictly to one rule of fairness today—especially in a small matter where no one would notice.",
  },
  "/the-straight-path/control-yourself": {
    summary:
      "Acknowledges real pressures like anger, desire, and poverty while assuring believers that God notices and rewards every quiet effort toward self-control—and invites us to ask Him for strength.",
    themes: ["Self-Control", "Prayer", "Perseverance", "Integrity"],
    reflectionQuestions: [
      "Which recurring pressure—anger, impulse, or scarcity—most tests your self-discipline?",
      "How does believing God notices hidden effort encourage you to keep trying?",
    ],
    practicalStep:
      "Identify your most predictable moment of weak self-control today and prepare a short prayer + pause beforehand.",
    supportingVerses: [
      {
        reference: "Galatians 5:22-23",
        note: "Names self-control alongside love, peace, and gentleness as fruit of the Spirit.",
      },
      {
        reference: "Proverbs 25:28",
        note: "Compares a person without self-control to a city with broken walls.",
      },
    ],
  },
  "/the-straight-path/act-honorably": {
    summary:
      "Encourages living in a way that is safe, steady, and worthy of imitation—learning from wise, loving examples while keeping your conduct repeatable and transparent.",
    themes: ["Integrity", "Wisdom", "Example", "Love"],
    reflectionQuestions: [
      "If someone copied your daily habits closely for a month, would those habits lead them toward goodness?",
      "Who is a quiet, honorable person whose steady wisdom you can learn from?",
    ],
    practicalStep:
      "Make one choice today explicitly guided by the question: 'Would I be glad if someone I love imitated this?'",
    supportingVerses: [
      {
        reference: "1 Corinthians 11:1",
        note: "Urges living in a way worthy of imitation, following the example of Christ.",
      },
      {
        reference: "Philippians 4:8-9",
        note: "Calls believers to think on what is honorable and put wise examples into practice.",
      },
    ],
  },
  "/the-straight-path/use-moderation": {
    summary:
      "Cautions against extremes—both excess and neglect—as tempting traps that distort wisdom, advocating mindful balance and care for one another.",
    themes: ["Moderation", "Wisdom", "Self-Control", "Health"],
    reflectionQuestions: [
      "Where in your habits are you tempted to swing between all-or-nothing extremes?",
      "What would steady, sustainable balance look like instead?",
    ],
    practicalStep:
      "Pick one area—work hours, screen time, food, or spending—and set a calm, moderate boundary today.",
    supportingVerses: [
      {
        reference: "Philippians 4:5",
        note: "Calls believers to let their gentleness and moderation be evident to everyone.",
      },
      {
        reference: "Proverbs 25:16",
        note: "Illustrates how even something good like honey becomes harmful when taken to excess.",
      },
    ],
  },
  "/the-straight-path/be-grateful": {
    summary:
      "Draws on the woman who poured perfume on Jesus to highlight heartfelt appreciation—reminding us not to take health, provision, or acts of love for granted in a scarce world.",
    themes: ["Gratitude", "Humility", "Joy", "Wisdom"],
    reflectionQuestions: [
      "What ordinary blessing—health, shelter, or a steady friend—have you quietly started taking for granted?",
      "How does gratitude change the way you respond when life still feels scarce?",
    ],
    practicalStep:
      "Write down three specific mercies from the past 24 hours and thank both God and any person involved.",
  },
  "/the-straight-path/work-in-peace": {
    summary:
      "Frames everyday work as honorable service—warning against deceitful shortcuts and haste while encouraging patience, honest craftsmanship, and respect for coworkers.",
    themes: ["Work", "Patience", "Integrity", "Peace"],
    reflectionQuestions: [
      "Where are you tempted to rush or cut a corner for faster payoff instead of doing steady, honest work?",
      "How can you become a calmer, more trustworthy coworker or partner?",
    ],
    practicalStep:
      "Complete one task today with unhurried thoroughness, and show genuine respect to someone working alongside you.",
    supportingVerses: [
      {
        reference: "Colossians 3:23-24",
        note: "Encourages working heartily as for the Lord rather than for human eyes.",
      },
      {
        reference: "1 Thessalonians 4:11-12",
        note: "Calls believers to lead a quiet life, mind their own affairs, and work diligently with their hands.",
      },
    ],
  },
  "/the-straight-path/act-in-secret": {
    summary:
      "Echoes Jesus' call to quiet sincerity—doing good deeds without flaunting faith or chasing applause, letting light shine naturally while trusting the Father who sees in secret.",
    themes: ["Humility", "Integrity", "Generosity", "Sincerity"],
    reflectionQuestions: [
      "Would you still want to do the good deed you're planning if no one ever found out it was you?",
      "How do you balance letting your light shine with refusing to show off?",
    ],
    practicalStep:
      "Perform one quiet act of kindness today and intentionally keep it private.",
  },

  // ===== THE WAY =====
  "/the-way/blessed-costs": {
    summary:
      "Counts the honest cost of caring for the poor—not merely sympathizing from afar, but befriending the vulnerable and sharing their burdens as God reshapes and strengthens His children.",
    themes: ["Poverty", "Sacrifice", "Service", "Compassion"],
    reflectionQuestions: [
      "What makes keeping a safe distance from poverty more comfortable than actual friendship?",
      "What part of comfort or pride might God be asking you to let go of for someone else's good?",
    ],
    practicalStep:
      "Spend time learning the actual name and story of someone facing hardship in your community rather than treating need as a statistic.",
    supportingVerses: [
      {
        reference: "Luke 14:27-33",
        note: "Jesus invites followers to count the real cost of discipleship honestly.",
      },
      {
        reference: "James 2:15-17",
        note: "Reminds believers that wishing the poor well means nothing without meeting tangible needs.",
      },
    ],
  },
  "/the-way/spread-the-word": {
    summary:
      "Portrays God's tender concern for every lost soul—far greater than His care for birds and bees—and blesses believers who persistently share hope and faith with compassion.",
    themes: ["Evangelism", "Compassion", "Hope", "Love"],
    reflectionQuestions: [
      "Do you think of sharing faith more as winning an argument or as rescuing someone God deeply loves?",
      "Who in your circle feels lost or spiritually exhausted and simply needs gentle hope?",
    ],
    practicalStep:
      "Share a single encouraging poem, verse, or honest reflection with a friend who has been searching for peace.",
  },
  "/the-way/mind-the-times": {
    summary:
      "Weighs religious rituals honestly—acknowledging they can foster solidarity yet warning they never replace a sincere heart, reminding believers to stay grounded in inward devotion.",
    themes: ["Sincerity", "Faith", "Humility", "Spiritual Life"],
    reflectionQuestions: [
      "Which religious or personal habit in your life still flows from a sincere heart, and which feels mechanical?",
      "How can you respect others' genuine traditions without relying on rituals alone for salvation?",
    ],
    practicalStep:
      "Pause before any routine prayer or habit today and ask God to make your motive honest rather than performative.",
  },
  "/the-way/seek-not-earth": {
    summary:
      "Contrasts fading earthly pursuits—perfume that vanishes and fires that burn out—with God's enduring love, inviting readers to invest their heart in what lasts.",
    themes: ["Contentment", "Eternal Life", "Peace", "Money"],
    reflectionQuestions: [
      "Which 'temporary perfume' or passing reward has been consuming too much of your attention lately?",
      "How does remembering God watches every morning help loosen anxiety over earthly success?",
    ],
    practicalStep:
      "Audit one hour of your evening and trade passive chasing or consumer scrolling for rest, prayer, or generous connection.",
  },
  "/the-way/do-good": {
    summary:
      "Challenges readers to apply the same fierce determination people spend chasing wealth toward doing good—noting that eternal treasure is open even to the poorest person alive.",
    themes: ["Service", "Generosity", "Eternal Life", "Purpose"],
    reflectionQuestions: [
      "What would your calendar look like if you pursued goodness with half the energy people pour into career ambition?",
      "How is it liberating that eternal richness requires zero money?",
    ],
    practicalStep:
      "Schedule one intentional good deed onto your calendar this week with the same seriousness you give an important appointment.",
  },
  "/the-way/go-his-way": {
    summary:
      "Draws a clear moral line between God's way of wisdom, light, and righteousness and the folly of wickedness—noting that trials can strengthen the faithful while condemning those who cause them.",
    themes: ["Wisdom", "Light", "Trials", "Righteousness"],
    reflectionQuestions: [
      "Where is a compromise starting to blur what you know is clearly right?",
      "How have past trials strengthened your resolve to stay on the side of light?",
    ],
    practicalStep:
      "Step cleanly away from one subtle habit or environment that nudges you toward cynicism or compromise.",
    supportingVerses: [
      {
        reference: "Matthew 7:13-14",
        note: "Contrasts the wide road to destruction with the narrow road that leads to life.",
      },
      {
        reference: "John 8:12",
        note: "Jesus calls himself the light of the world whose followers will not walk in darkness.",
      },
    ],
  },
  "/the-way/hope-for-a-new-life": {
    summary:
      "Speaks gently to those worn down by suffering, teaching that human hearts hunger for God's inexhaustible love more than bread—and encouraging hopeful trust in Heaven rather than fixation on fear.",
    themes: ["Hope", "Eternal Life", "Suffering", "God's Mercy"],
    reflectionQuestions: [
      "Do you think of God primarily with anxious fear or with hopeful trust in His love for you?",
      "How does imagining a home with God steady your spirit during exhausting seasons?",
    ],
    practicalStep:
      "When worry pulls your thoughts toward bleak outcomes today, spend two minutes thanking God for the hope of a new life.",
    supportingVerses: [
      {
        reference: "Matthew 4:4",
        note: "Reminds readers that people do not live on bread alone, but on God's word.",
      },
      {
        reference: "Revelation 21:4",
        note: "Promises a future where God wipes every tear and mourning and pain pass away.",
      },
    ],
  },
  "/the-way/fear-him": {
    summary:
      "Offers a sober wake-up call alongside mercy: God sees everything, and wealth cannot shield anyone from accountability—urging repentance, forgiveness, and open-handed generosity while there is time.",
    themes: ["Repentance", "Accountability", "Money", "Forgiveness"],
    reflectionQuestions: [
      "Why do comfort and wealth sometimes make people feel immune to spiritual accountability?",
      "What single shift—repenting, forgiving, or letting go of money—feels most overdue in your life?",
    ],
    practicalStep:
      "Do an honest self-check before sleep tonight: name one wrong to turn away from and one act of mercy to offer tomorrow.",
  },

  // ===== THE PEOPLE =====
  "/the-people/his-servants": {
    summary:
      "Honors the faithful prophets who labored and sacrificed for God across history while affirming that Jesus Christ stands uniquely above them as the one who reveals the Father directly.",
    themes: ["Jesus Christ", "Prophets", "Wisdom", "Faith"],
    reflectionQuestions: [
      "Why does honoring faithful teachers and prophets still leave room for Jesus at the very center?",
      "What example of devotion from past servants of God inspires you to stay faithful?",
    ],
    practicalStep:
      "Read a short chapter from the Gospels directly alongside a prophetic passage and notice how Jesus brings clarity to God's heart.",
    supportingVerses: [
      {
        reference: "Hebrews 1:1-2",
        note: "Explains that God once spoke through prophets, and now speaks uniquely through His Son.",
      },
      {
        reference: "John 1:17-18",
        note: "Affirms that Jesus uniquely makes the unseen Father known.",
      },
    ],
  },
  "/the-people/one-book": {
    summary:
      "Appreciates timeless wisdom literature like the Psalms and Proverbs while elevating the Gospel and the parables of Jesus as the clear, enduring Word of God without clever wordplay.",
    themes: ["Gospel", "Jesus Christ", "Scripture", "Wisdom"],
    reflectionQuestions: [
      "Which parable of Jesus feels most directly relevant to a decision you are facing right now?",
      "Where does over-analyzing or theological wordplay sometimes distract from simply obeying Jesus?",
    ],
    practicalStep:
      "Read one short parable of Jesus plainly today and write down one sentence summarizing what it asks you to do.",
    supportingVerses: [
      {
        reference: "Matthew 24:35",
        note: "Jesus states that heaven and earth will pass away, but his words will never pass away.",
      },
      {
        reference: "Luke 6:47-48",
        note: "Compares those who hear and practice Jesus' words to a builder laying a foundation on rock.",
      },
    ],
  },
  "/the-people/one-church": {
    summary:
      "Celebrates gathered fellowship centered on worship, teaching, and caring for the poor—while warning churches against self-investment and political entanglement, naming the mind as the first church.",
    themes: ["Church", "Community", "Poverty", "Personal Faith"],
    reflectionQuestions: [
      "What keeps a church community focused on serving the poor rather than protecting its own comfort or influence?",
      "How does remembering your own mind is your 'first church' shape your private thoughts during the week?",
    ],
    practicalStep:
      "Spend ten quiet minutes examining your inner life as a place of worship, then encourage or serve someone in your faith community.",
    supportingVerses: [
      {
        reference: "Matthew 22:21",
        note: "Jesus draws a clear boundary between what belongs to Caesar and what belongs to God.",
      },
      {
        reference: "1 Corinthians 3:16",
        note: "Reminds believers that God's Spirit dwells within them as His temple.",
      },
    ],
  },

  // ===== AUTHORITY =====
  "/authority/claim-gods-house": {
    summary:
      "Calls heads of households and community leaders to accept responsibility, reject neglect, protect those in their care, and dedicate their home to God's light and commandments.",
    themes: ["Leadership", "Family", "Accountability", "Protection"],
    reflectionQuestions: [
      "What does taking full responsibility—rather than passing blame—look like inside your home or circle of influence?",
      "What small rhythm could fill the place you lead with noticeably more peace and light?",
    ],
    practicalStep:
      "Identify one neglected practical or relational need in your household and take ownership of addressing it today.",
    supportingVerses: [
      {
        reference: "Joshua 24:15",
        note: "Declares the commitment to lead one's household in serving the Lord.",
      },
      {
        reference: "1 Timothy 5:8",
        note: "Underscores a leader's basic duty to care for and provide for those entrusted to their household.",
      },
    ],
  },
  "/authority/the-law-bringer": {
    summary:
      "Acknowledges society's need for just laws and protection against crime, while cautioning that authority must only be entrusted to the trustworthy—and always stands under God's higher rule.",
    themes: ["Justice", "Leadership", "Accountability", "Authority"],
    reflectionQuestions: [
      "What character traits make someone safe to trust with real authority over others?",
      "How does remembering God sits above every earthly law guard against abusing power?",
    ],
    practicalStep:
      "Pray for wisdom, restraint, and honesty for the leaders who hold real authority in your city or workplace.",
    supportingVerses: [
      {
        reference: "Proverbs 29:2",
        note: "Notes that when the righteous lead, people rejoice, while wicked rule causes suffering.",
      },
      {
        reference: "Micah 6:8",
        note: "Summarizes God's standard: act justly, love mercy, and walk humbly with God.",
      },
    ],
  },
  "/authority/like-a-king": {
    summary:
      "Redefines kingship in God's Kingdom: true leaders place themselves beneath those they serve, endure adversity with devotion, and remain worthy of support because they seek others' good.",
    themes: ["Servant Leadership", "Humility", "Perseverance", "Authority"],
    reflectionQuestions: [
      "How does servant leadership look practically different from demanding respect through status?",
      "Who around you leads humbly and could use your active support rather than criticism?",
    ],
    practicalStep:
      "If you lead anyone today, ask one question focused solely on removing a barrier for them.",
  },
  "/authority/penalty-and-mercy": {
    summary:
      "Teaches that godly leaders find punishment painful rather than gratifying—placing mercy above law, warning against harsh or hasty penalties, and praying for foresight before judging.",
    themes: ["Mercy", "Justice", "Wisdom", "Leadership"],
    reflectionQuestions: [
      "Why can rushing into punishment sometimes multiply harm instead of healing a wrong?",
      "How do you hold real accountability and genuine mercy together at the same time?",
    ],
    practicalStep:
      "Before correcting a mistake today, give clear warning, ask questions, and lead with the smallest necessary consequence.",
    supportingVerses: [
      {
        reference: "James 2:13",
        note: "Declares that mercy triumphs over judgment.",
      },
      {
        reference: "Matthew 9:13",
        note: "Jesus reminds critics that God desires mercy, not ritual sacrifice.",
      },
    ],
  },
  "/authority/never-violate-another": {
    summary:
      "Addresses sexual ethics with rare directness—contrasting the lifelong trauma caused by force, coercion, and abuse against the affection, respect, and safety rooted in sexual righteousness.",
    themes: ["Sexual Ethics", "Respect", "Safety", "Self-Control"],
    reflectionQuestions: [
      "How does recognizing the lasting human weight of harm reshape how we protect boundaries and consent?",
      "What creates genuine safety and honor inside intimate relationships?",
    ],
    practicalStep:
      "Commit to honoring every stated and unspoken boundary with total respect, and refuse media or humor that trivializes violation.",
    supportingVerses: [
      {
        reference: "1 Thessalonians 4:3-6",
        note: "Calls believers to sexual self-control and strictly warns against wronging or exploiting another person.",
      },
      {
        reference: "1 Corinthians 6:18-20",
        note: "Frames honoring one's body and boundaries as stewarding a dwelling for God.",
      },
    ],
  },

  // ===== HIS DESIGN =====
  "/his-design/have-courage": {
    summary:
      "Grounds courage not in self-confidence but in God's complete knowledge and presence—reminding anxious hearts not to fear people or failure because the Father answers when we call.",
    themes: ["Courage", "Faith", "Fear", "Trust"],
    reflectionQuestions: [
      "Whose opinion or what potential loss is making you hesitate to do what you know is right?",
      "How does remembering God's knowledge is complete free you from fearing worst-case scenarios?",
    ],
    practicalStep:
      "Take one honest step today that you have been postponing out of fear—big or small—after a brief prayer for courage.",
  },
  "/his-design/choose-freely": {
    summary:
      "Reflects on human free will as a sacred gift: God shapes each person as an individual with a real mind and heart inside a finite world so our moral choices genuinely matter.",
    themes: ["Free Will", "Accountability", "Purpose", "Wisdom"],
    reflectionQuestions: [
      "If love and goodness require real choice, how does that reframe the temptations you encounter?",
      "What daily habit quietly trains your heart to choose right more instinctively?",
    ],
    practicalStep:
      "Pause at one clear fork-in-the-road moment today and consciously choose the more generous, honest option.",
    supportingVerses: [
      {
        reference: "Deuteronomy 30:19",
        note: "Sets life and death before the people and urges them to choose life.",
      },
      {
        reference: "Galatians 5:13",
        note: "Teaches that freedom is not an excuse for selfishness, but an opportunity to serve one another in love.",
      },
    ],
  },
  "/his-design/value-the-weight": {
    summary:
      "Urges looking past glittering distractions and petty offenses to treasure what truly nourishes the soul—God's Word, love, and eternal life.",
    themes: ["Priorities", "Eternal Life", "Wisdom", "Grace"],
    reflectionQuestions: [
      "What minor annoyance or shiny distraction stole disproportionate energy from you this week?",
      "Which 'weighty matter'—love, mercy, or faithfulness—deserves your best focus instead?",
    ],
    practicalStep:
      "Let one small slight pass without escalating it, and invest that saved energy in something that genuinely feeds the soul.",
    supportingVerses: [
      {
        reference: "Matthew 23:23",
        note: "Calls attention to the weightier matters of the law: justice, mercy, and faithfulness.",
      },
      {
        reference: "2 Corinthians 4:18",
        note: "Contrasts temporary visible distractions with the enduring unseen realities of God.",
      },
    ],
  },

  // ===== SUBSTANCES AND HEALTH =====
  "/substances-and-health/stay-healthy": {
    summary:
      "Honors God as the greatest scientist who knows every microscopic detail of the body—encouraging thoughtful nourishment, bodily care, and wise awareness of modern health.",
    themes: ["Health", "Stewardship", "Wisdom", "Science"],
    reflectionQuestions: [
      "How does caring for your physical body shift when you view it as stewardship rather than vanity?",
      "Which everyday health habit have you put off because its consequences feel distant?",
    ],
    practicalStep:
      "Make one simple, nourishing choice today—better sleep, a glass of water, a walk, or a real meal—as grateful stewardship.",
    supportingVerses: [
      {
        reference: "1 Corinthians 6:19-20",
        note: "Calls believers to honor God with their bodies as temples of the Holy Spirit.",
      },
      {
        reference: "Psalm 139:14",
        note: "Celebrates the intricate, intentional craftsmanship of the human body.",
      },
    ],
  },
  "/substances-and-health/dont-love-poison": {
    summary:
      "Speaks with compassion to anyone wrestling with shame or addiction—reminding readers that God loves their soul deeply while warning plainly against destructive habits that slowly consume the body.",
    themes: ["Addiction", "Health", "Self-Control", "Compassion"],
    reflectionQuestions: [
      "Why does self-loathing often trap people deeper in a destructive habit instead of freeing them?",
      "What 'poisonous berry' promises momentary relief while quietly draining your long-term strength?",
    ],
    practicalStep:
      "If a destructive habit is pulling at you, replace one temptation trigger today and reach out to a trusted friend or doctor for support.",
    supportingVerses: [
      {
        reference: "1 Corinthians 6:12",
        note: "Reminds readers not to be mastered by anything, even things that initially feel permissible.",
      },
      {
        reference: "Proverbs 23:29-32",
        note: "Candidly portrays the seductive promise and bitter sting of destructive intoxication.",
      },
    ],
  },
  "/substances-and-health/use-right": {
    summary:
      "Encourages sober, measured judgment around substances—avoiding drunkenness, aggression, and heavy misuse while recognizing legitimate medical care belongs in the hands of doctors.",
    themes: ["Moderation", "Self-Control", "Health", "Wisdom"],
    reflectionQuestions: [
      "How do sober judgment and emotional steadiness protect the people around you?",
      "What helps you tell the difference between wise medical care and unhealthy escapism?",
    ],
    practicalStep:
      "Practice clear-headed patience when stress hits today rather than reaching automatically for a numbing shortcut.",
    supportingVerses: [
      {
        reference: "Ephesians 5:18",
        note: "Contrasts losing control to drunkenness with being filled and steadied by God's Spirit.",
      },
      {
        reference: "1 Peter 5:8",
        note: "Urges believers to remain alert and sober-minded in daily life.",
      },
    ],
  },

  // ===== SUFFERING =====
  "/suffering/endure-affliction": {
    summary:
      "Calls believers to meet long seasons of hardship with prayer, kindness, and steady fruitfulness—refusing despair even when attacks or pain linger, because God strengthens those who endure.",
    themes: ["Suffering", "Perseverance", "Patience", "Prayer"],
    reflectionQuestions: [
      "What keeps pain from hardening your heart into bitterness over a long stretch of difficulty?",
      "What good fruit can still grow quietly in a season that feels unbearably slow?",
    ],
    practicalStep:
      "Pray specifically for patience today—not just removal of the hardship—and offer one small kindness to someone else.",
    supportingVerses: [
      {
        reference: "Romans 5:3-5",
        note: "Traces how suffering produces perseverance, character, and hope grounded in God's love.",
      },
      {
        reference: "James 1:2-4",
        note: "Encourages viewing trials as a testing that builds steadfast maturity.",
      },
    ],
  },
  "/suffering/escape-the-fire": {
    summary:
      "Addresses intense, isolating suffering—feeling abandoned inside a furnace—and holds out real hope that faithful prayer, reverence, and love can carry a soul safely through captivity.",
    themes: ["Suffering", "Hope", "Prayer", "Faith"],
    reflectionQuestions: [
      "When pain feels overwhelming and isolating, what small anchor keeps you calling out to God?",
      "What does it mean to protect love in your heart even when circumstances feel cruel?",
    ],
    practicalStep:
      "Write down one short prayer asking God for rescue and steadiness, and return to it whenever fear spikes.",
    supportingVerses: [
      {
        reference: "Isaiah 43:2",
        note: "Promises God's presence through deep waters and fire so they do not consume His people.",
      },
      {
        reference: "Psalm 34:17-18",
        note: "Assures readers that the Lord is close to the brokenhearted and rescues the crushed in spirit.",
      },
    ],
  },
  "/suffering/cry-no-more": {
    summary:
      "Answers grief and disillusionment with steady confidence in God's providence: even when plans fail or shelter is lost, the Earth is not crumbling chaos—God prepares provision and peace ahead.",
    themes: ["Grief", "Hope", "Trust", "Suffering"],
    reflectionQuestions: [
      "Have you ever looked back on a painful loss and recognized a mercy or redirection you couldn't see at the time?",
      "Where do you most need reassurance right now that God is not indifferent to your grief?",
    ],
    practicalStep:
      "Allow yourself to grieve honestly before God today, then name one small sign of provision still surrounding you.",
    supportingVerses: [
      {
        reference: "Romans 8:28",
        note: "Assures believers that God works in all things for the good of those who love Him.",
      },
      {
        reference: "Matthew 5:4",
        note: "Jesus blesses those who mourn and promises they will be comforted.",
      },
    ],
  },
  "/suffering/be-not-weak": {
    summary:
      "Proclaims God as the advocate of the poor and unheard, reminding overwhelmed hearts that pride fails while humble prayer draws down real strength to weather earth-shaking devastation.",
    themes: ["Strength", "Prayer", "Poverty", "Perseverance"],
    reflectionQuestions: [
      "How is admitting weakness to God actually different from giving up?",
      "Who in your life feels unheard right now and could benefit from you standing beside them?",
    ],
    practicalStep:
      "Trade self-reliant tension for five quiet minutes asking God for strength specifically for the hardest item on your plate.",
    supportingVerses: [
      {
        reference: "2 Corinthians 12:9",
        note: "Affirms that God's grace is sufficient and His power is made perfect in weakness.",
      },
      {
        reference: "Psalm 10:14",
        note: "Celebrates God as the helper and defender of the vulnerable and afflicted.",
      },
    ],
  },
  "/suffering/beware-of-carnage": {
    summary:
      "Lifts up victims of disaster, chronic pain, and deep trauma with rare empathy—acknowledging the inner storms left behind while calling loving communities to understand and help rebuild.",
    themes: ["Trauma", "Compassion", "Suffering", "Healing"],
    reflectionQuestions: [
      "Why do invisible traumas often require even more patience and gentleness than visible wounds?",
      "How can a friend or church truly help someone 'rebuild' instead of offering hollow clichés?",
    ],
    practicalStep:
      "Reach out to someone walking through chronic illness, grief, or trauma with practical help and zero pressure to 'move on.'",
    supportingVerses: [
      {
        reference: "Galatians 6:2",
        note: "Calls believers to carry one another's heavy burdens and so fulfill the law of Christ.",
      },
      {
        reference: "2 Corinthians 1:3-4",
        note: "Portrays God as the Father of compassion who comforts us so we can comfort others.",
      },
    ],
  },

  // ===== WORRY AND PAINFUL THOUGHTS =====
  "/worry-and-painful-thoughts/peaceful-thoughts": {
    summary:
      "Addresses looping anxiety and intrusive conflict in the mind—inviting readers to release what they cannot control, practice acceptance, and rest their thoughts on God and Heaven.",
    themes: ["Anxiety", "Inner Peace", "Mental Health", "Hope"],
    reflectionQuestions: [
      "Which looping thought today is trying to control something genuinely outside your power?",
      "What truth about God helps calm your mind when worrying feels productive?",
    ],
    practicalStep:
      "When a painful thought repeats twice today, write it down, label it 'outside my control,' and turn your mind toward one concrete mercy.",
    supportingVerses: [
      {
        reference: "Philippians 4:6-8",
        note: "Invites trading anxiety for prayer and fixing the mind on whatever is true, noble, pure, and lovely.",
      },
      {
        reference: "Matthew 6:27-34",
        note: "Gently asks whether worry adds a single hour to life and points back to the Father's care.",
      },
    ],
  },
  "/worry-and-painful-thoughts/peace-with-less": {
    summary:
      "Names the crushing weight of poverty, homelessness, and loss without minimizing it, yet insists God's love can pierce the thickest clouds—offering steady hope and peace even with very little.",
    themes: ["Contentment", "Poverty", "Hope", "Inner Peace"],
    reflectionQuestions: [
      "How does acknowledging the real pain of poverty keep 'contentment' from sounding dismissive?",
      "Where have you seen peace survive even when material security disappeared?",
    ],
    practicalStep:
      "Simplify one expectation today and spend a moment praying for people facing homelessness or sudden loss.",
    supportingVerses: [
      {
        reference: "Philippians 4:11-13",
        note: "Paul testifies to learning contentment in both plenty and real need through Christ's strength.",
      },
      {
        reference: "Hebrews 13:5",
        note: "Pairs freedom from the love of money with God's promise never to leave or forsake His people.",
      },
    ],
  },
  "/worry-and-painful-thoughts/dark-feelings": {
    summary:
      "Unpacks destructive inner states—justified anger, love of wealth, gloating over an enemy's loss, brooding on unfairness, and envy—calling believers to guard the heart against them.",
    themes: ["Anger", "Contentment", "Mental Health", "Self-Control"],
    reflectionQuestions: [
      "Which 'dark feeling'—resentful anger, envy, or fixating on unfairness—disguises itself as justified in your life?",
      "What happens to your spirit when you quietly celebrate someone else's good fortune instead?",
    ],
    practicalStep:
      "Spot one flash of envy or gloating today and deliberately pray a short blessing over that person instead.",
    supportingVerses: [
      {
        reference: "Proverbs 24:17",
        note: "Warns not to gloat when an enemy falls or rejoice when they stumble.",
      },
      {
        reference: "Ephesians 4:26-27",
        note: "Cautions against letting anger linger into bitterness and giving evil a foothold.",
      },
    ],
  },
  "/worry-and-painful-thoughts/temptations": {
    summary:
      "Recognizes both outer and inner temptations honestly and points to humble, alert prayer as our safeguard—asking God to redirect us from evil and keep our vision clear.",
    themes: ["Temptation", "Prayer", "Self-Control", "Wisdom"],
    reflectionQuestions: [
      "Which temptations feel easier to notice outside you than inside your own desires?",
      "How does praying *before* temptation intensifies change the outcome?",
    ],
    practicalStep:
      "Add one honest line to your morning prayer: 'Spare me from temptation today and keep my eyes clear.'",
    supportingVerses: [
      {
        reference: "Matthew 6:13",
        note: "Teaches believers to pray directly: 'Lead us not into temptation, but deliver us from the evil one.'",
      },
      {
        reference: "1 Corinthians 10:13",
        note: "Assures believers that God is faithful and always provides a way through temptation.",
      },
    ],
  },

  // ===== EVILDOERS AND WICKED PEOPLE =====
  "/evildoers-and-wicked-people/being-hated": {
    summary:
      "Prepares faithful believers for ridicule, hostility, and unfair traps that come with following God closely—urging steadfast kindness without descending into matching hatred or anger.",
    themes: ["Persecution", "Perseverance", "Forgiveness", "Love"],
    reflectionQuestions: [
      "Why does quiet goodness sometimes provoke ridicule instead of gratitude?",
      "How can you stay firm in your convictions without mirroring the bitterness of critics?",
    ],
    practicalStep:
      "If you face unfair criticism today, pause before defending yourself and choose a calm, non-retaliatory response.",
  },
  "/evildoers-and-wicked-people/evil-people": {
    summary:
      "Grapples honestly with atrocities and cruelty without surrendering to dehumanization—remembering God cares for all living souls and calling people back toward mercy and rescue.",
    themes: ["Mercy", "Justice", "Compassion", "Hope"],
    reflectionQuestions: [
      "How do you condemn real evil clearly without losing compassion for the humanity God still sees?",
      "Why is protecting your own heart from hatred vital when confronting injustice?",
    ],
    practicalStep:
      "Pray for both the victims of cruelty and the repentance of those caught in darkness today.",
    supportingVerses: [
      {
        reference: "Ezekiel 33:11",
        note: "Declares that God takes no pleasure in the death of the wicked, but longs for them to turn and live.",
      },
      {
        reference: "Luke 23:34",
        note: "Jesus prays for the forgiveness of those actively crucifying him.",
      },
    ],
  },
  "/evildoers-and-wicked-people/the-slave-owner": {
    summary:
      "Condemns torture, exploitation, and stealing another person's free will in the strongest terms—affirming God's fierce justice on behalf of the oppressed against abusers of power.",
    themes: ["Justice", "Anti-Oppression", "Free Will", "Accountability"],
    reflectionQuestions: [
      "Where do modern forms of coercion or exploitation still rob vulnerable people of their freedom?",
      "How does trusting in God's fierce justice bring comfort when earthly systems fail the oppressed?",
    ],
    practicalStep:
      "Support one reputable effort that protects vulnerable workers, trafficking survivors, or unjustly trapped people.",
    supportingVerses: [
      {
        reference: "Exodus 21:16",
        note: "Condemns stealing and enslaving human beings in absolute terms.",
      },
      {
        reference: "Isaiah 1:17",
        note: "Commands God's people to seek justice, defend the oppressed, and uphold the vulnerable.",
      },
    ],
  },
};
