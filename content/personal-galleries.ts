import type { GalleryPhoto } from "@/components/editorial/photo-slider";

const photo = (
  src: string,
  alt: string,
  width: number,
  height: number,
  caption = alt,
): GalleryPhoto => ({ src: "/media/" + src, alt, width, height, caption });

export const personalGalleries = {
  cooking: [
    photo(
      "kitchen-pastries.jpg",
      "Checking the pastries in the oven.",
      1800,
      1350,
    ),
    photo("pastry-tray.jpg", "A tray of pastries before baking.", 1350, 1800),
    photo("cooking.jpg", "Preparing ingredients at home.", 1800, 1350),
    photo("cooking-together.jpg", "Making food together.", 1600, 1200),
  ],
  cycling: [
    photo("cycling-portrait.jpg", "Out on the bike.", 1350, 1800),
    photo("ride-water.jpg", "Evening light on the water.", 1200, 1600),
    photo("ride-bridge.jpg", "A bridge along the way.", 1200, 1600),
    photo("ride-trees.jpg", "Looking up along the route.", 1200, 1600),
    photo("biking-night.jpg", "A ride after dark.", 1800, 1350),
  ],
  people: [
    photo(
      "welcome-selfie.jpg",
      "A group selfie at the Welcome Party.",
      1800,
      1350,
    ),
    photo(
      "welcome-bracelets.jpg",
      "Everyone’s wristbands together.",
      1350,
      1800,
    ),
    photo(
      "asb-backstage-team.jpg",
      "With the team and the cameras.",
      1800,
      1426,
    ),
    photo(
      "school-friends.jpg",
      "Outdoors with friends from school.",
      1440,
      1080,
    ),
  ],
  friends: [
    photo("seminar-friends.jpg", "A selfie with friends.", 1800, 1350),
    photo("mock-trial-friends.jpg", "With the mock trial team.", 1440, 1080),
    photo("school-friends.jpg", "A photograph together at school.", 1440, 1080),
  ],
  yygs: [
    photo("yygs-lecture-friends.jpg", "Friends at YYGS.", 1800, 1350),
    photo("yygs-tower-friends.jpg", "Out together in the evening.", 1800, 1350),
    photo(
      "library-friend.jpg",
      "A photograph together in the library.",
      1800,
      1350,
    ),
    photo("yygs-shore.jpg", "By the water during the program.", 1350, 1800),
  ],
  camera: [
    photo("tv-camera-work.jpg", "Filming in the auditorium.", 1800, 1350),
    photo(
      "hosting-backstage.jpg",
      "With a camera before the event.",
      1280,
      1707,
    ),
    photo(
      "asb-backstage-team.jpg",
      "The group photograph afterward.",
      1800,
      1426,
    ),
  ],
  tennis: [
    photo("tennis-evening-action.jpg", "Playing after dark.", 1800, 1350),
    photo("tennis.jpg", "An evening on court.", 1800, 1350),
    photo("tennis-court.jpg", "The outdoor court.", 1600, 1200),
  ],
} satisfies Record<string, readonly GalleryPhoto[]>;
