const User = require("../models/User");
const Post = require("../models/Post");

const DEFAULT_USERS = [
  {
    name: "Ava Morgan",
    email: "ava.demo@socialhub.local",
    password: "DemoUser123!",
    bio: "Product designer exploring better ways to connect people.",
    avatar: "https://i.pravatar.cc/150?img=47",
  },
  {
    name: "Noah Williams",
    email: "noah.demo@socialhub.local",
    password: "DemoUser123!",
    bio: "Full-stack developer building useful things for the web.",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    name: "Mia Chen",
    email: "mia.demo@socialhub.local",
    password: "DemoUser123!",
    bio: "Creator, photographer, and lifelong learner.",
    avatar: "https://i.pravatar.cc/150?img=32",
  },
  {
    name: "Ethan Brooks",
    email: "ethan.demo@socialhub.local",
    password: "DemoUser123!",
    bio: "Tech enthusiast sharing ideas, projects, and lessons learned.",
    avatar: "https://i.pravatar.cc/150?img=68",
  },
];

const DEFAULT_POSTS = [
  {
    email: "ava.demo@socialhub.local",
    text: "Small progress is still progress. Shipping a little, learning a lot, and enjoying the process. ✨",
    media: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85",
  },
  {
    email: "noah.demo@socialhub.local",
    text: "Just finished a focused coding session. There is something satisfying about turning a rough idea into a working feature. 💻",
    media: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85",
  },
  {
    email: "mia.demo@socialhub.local",
    text: "A quiet afternoon, a fresh perspective, and a reminder to slow down enough to notice the good things around us.",
    media: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1400&q=85",
  },
  {
    email: "ethan.demo@socialhub.local",
    text: "What are you building this week? Share your latest project, idea, or small win below. Let’s inspire each other. 🚀",
  },
  {
    email: "ava.demo@socialhub.local",
    text: "Design tip: a clean interface is not about removing everything. It is about making the important things easier to see.",
  },
  {
    email: "noah.demo@socialhub.local",
    text: "Weekend goal: learn something new, build something small, and document what I learned. Consistency beats perfection.",
  },
];

async function seedDefaultFeed() {
  const postCount = await Post.countDocuments();
  if (postCount > 0) return;

  const users = {};

  for (const userData of DEFAULT_USERS) {
    let user = await User.findOne({ email: userData.email });
    if (!user) user = await User.create(userData);
    users[userData.email] = user;
  }

  const posts = DEFAULT_POSTS.map((post, index) => ({
    user: users[post.email]._id,
    text: post.text,
    media: post.media || "",
    visibility: "public",
    // Give the demo feed a natural chronological order without affecting real posts later.
    createdAt: new Date(Date.now() - (DEFAULT_POSTS.length - index) * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - (DEFAULT_POSTS.length - index) * 60 * 60 * 1000),
  }));

  await Post.insertMany(posts);
  console.log(`Default social feed seeded with ${posts.length} posts.`);
}

module.exports = seedDefaultFeed;
