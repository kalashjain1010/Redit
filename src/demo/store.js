const KEY = "threadly-demo-v1";

function stamp(secondsAgo) {
  return { seconds: Math.floor(Date.now() / 1000) - secondsAgo };
}

function seed() {
  return {
    "communities/guitar": {
      creatorId: "seed",
      createdAt: stamp(86400 * 12),
      numberOfMembers: 2,
      privacyType: "public",
    },
    "communities/delhi": {
      creatorId: "seed",
      createdAt: stamp(86400 * 4),
      numberOfMembers: 1,
      privacyType: "public",
    },
    "posts/p1": {
      communityId: "guitar",
      communityImageURL: "",
      creatorId: "seed",
      userDisplayText: "meera",
      title: "First song this week",
      body: "Two chords, slow changes. What did you start with?",
      numberOfComments: 1,
      voteStatus: 4,
      createdAt: stamp(3600 * 5),
      editedAt: stamp(3600 * 5),
    },
    "posts/p2": {
      communityId: "delhi",
      communityImageURL: "",
      creatorId: "seed",
      userDisplayText: "nia",
      title: "Sunday market",
      body: "Which stall is worth the walk?",
      numberOfComments: 0,
      voteStatus: 2,
      createdAt: stamp(3600 * 2),
      editedAt: stamp(3600 * 2),
    },
    "comments/c1": {
      postId: "p1",
      creatorId: "seed",
      creatorDisplayText: "nia",
      creatorPhotoURL: "",
      communityId: "guitar",
      text: "Em and G. Change on the last beat.",
      postTitle: "First song this week",
      createdAt: stamp(1800),
    },
  };
}

let memory = null;

export function load() {
  if (typeof localStorage === "undefined") {
    if (!memory) memory = seed();
    return memory;
  }
  const raw = localStorage.getItem(KEY);
  if (!raw) {
    memory = seed();
    localStorage.setItem(KEY, JSON.stringify(memory));
    return memory;
  }
  memory = JSON.parse(raw);
  return memory;
}

export function save(db) {
  memory = db;
  if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(db));
}

export function resetForTest(db) {
  memory = db || seed();
}
