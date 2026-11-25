import type { GalleryPhoto } from "@/components/editorial/photo-slider";

const photo = (
  src: string,
  alt: string,
  width: number,
  height: number,
  caption = alt,
): GalleryPhoto => ({ src: "/media/" + src, alt, width, height, caption });

export const personalGalleries = {
  welcome: [
    photo("welcome-team.webp", "The Welcome Party team.", 1440, 960),
    photo("welcome-setup.webp", "Setting up the gym.", 1440, 1080),
    photo("welcome-desk.webp", "Wristbands around the table.", 1080, 1440),
    photo(
      "asb-summer-bash-1.jpg",
      "ASB Summer Bash water fight by the track.",
      1600,
      1200,
    ),
    photo(
      "asb-summer-bash-2.jpg",
      "Mid-splash during the ASB Summer Bash.",
      1600,
      1200,
    ),
    photo(
      "asb-summer-bash-3.jpg",
      "Refilling blasters and shields between rounds at Summer Bash.",
      1600,
      1200,
    ),
  ],
  genius: [
    photo(
      "genius-poster.webp",
      "My kirigami environmental inspection poster at GENIUS Olympiad.",
      1800,
      2400,
    ),
    photo(
      "genius-stage.webp",
      "Participants holding national flags at the GENIUS Olympiad science ceremony.",
      1440,
      1080,
    ),
  ],
  conrad: [
    photo("conrad-setup.webp", "Setting up our exhibit.", 778, 556),
    photo(
      "conrad-booth.webp",
      "Discussing the robot at our booth.",
      1440,
      1080,
    ),
    photo(
      "conrad-team.webp",
      "Together at the finalist wall in Shanghai.",
      1440,
      1080,
    ),
  ],
  hosting: [
    photo("school-hosts.webp", "With a co-host onstage.", 1440, 1080),
    photo(
      "school-curtain-call.webp",
      "The group gathers onstage after the show.",
      1440,
      1080,
    ),
  ],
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
    photo("asb-backstage-team.jpg", "A group photo onstage.", 1800, 1426),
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
    photo(
      "yygs-pierson.webp",
      "Pierson College, where I lived during YYGS.",
      1200,
      1600,
    ),
    photo(
      "yygs-group.jpg",
      "With my YYGS capstone group after presenting.",
      1600,
      900,
    ),
    photo(
      "yygs-group-session.webp",
      "With my YYGS family at the gallery.",
      1700,
      1275,
    ),
    photo("yygs-reading.webp", "Inside the library at Yale.", 1275, 1700),
    photo(
      "yygs-last-night-friends.webp",
      "Last night at YYGS with a friend.",
      1600,
      1200,
    ),
    photo(
      "yygs-departure.webp",
      "Departure day at Yale with Andrea—we toured almost every spot, and I was on the verge of crying.",
      1600,
      1200,
    ),
    photo("yygs-gallery.webp", "A visit to the gallery.", 1275, 1700),
    photo(
      "yygs-terry.webp",
      "With Terry at Yale—who later connected me to Students for a Greener Future.",
      1200,
      1600,
    ),
  ],
  erhu: [
    photo("erhu-music.webp", "Erhu practice at the music stand.", 1275, 1700),
    photo("erhu-bow.webp", "Bow in hand during practice.", 1275, 1700),
  ],
  mockTrial: [
    photo(
      "semt-speaking.webp",
      "Speaking for the defense at SEMT.",
      1500,
      1000,
    ),
    photo("semt-table.webp", "At the defense table.", 1500, 1000),
    photo("semt-consult.webp", "A quick word with my teammate.", 1500, 999),
    photo("semt-round.webp", "Listening during the round.", 1500, 1000),
    photo("semt-medals.webp", "Our SEMT team with our medals.", 1500, 1000),
    photo("semt-selfie.webp", "One more team selfie.", 1440, 1080),
    photo("semt-laptop.webp", "Sharing a seat and a laptop.", 1080, 1440),
    photo("ppmt-argument.webp", "Making my argument at PPMT.", 1500, 1000),
    photo("ppmt-speaker.webp", "Speaking during the round.", 1500, 999),
    photo("ppmt-prep.webp", "Working on my laptop at PPMT.", 1500, 1500),
    photo("ppmt-break.webp", "Between rounds at PPMT.", 1125, 1500),
    photo("ppmt-gym.webp", "Tony spotting me in the gym at PPMT.", 1125, 1500),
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
    photo(
      "kirigami-go-photoshoot.jpg",
      "Photographing the kirigami robot outdoors by the water for GENIUS Olympiad.",
      594,
      468,
    ),
  ],
  tennis: [
    photo("tennis-evening-action.jpg", "Playing after dark.", 1800, 1350),
    photo(
      "tennis-serve.webp",
      "Racquet ready on the daytime court.",
      1700,
      1275,
    ),
    photo("tennis-court-day.webp", "Waiting for the next ball.", 1275, 1700),
  ],
  waterChemistry: [
    photo(
      "es-cod-tubes.webp",
      "Colorimetric test tubes from the COD, BOD, and DO lab experiment.",
      1400,
      1050,
    ),
    photo(
      "es-do-bottle.webp",
      "Dissolved oxygen (DO) reagent sample in the environmental science lab.",
      1050,
      1400,
    ),
    photo(
      "es-bod-titration.webp",
      "Titration flask during water-quality analysis for COD, BOD, and DO.",
      1050,
      1400,
    ),
  ],
  trips: [
    photo(
      "trip-street.webp",
      "Looking back along a brick street on a trip.",
      768,
      1024,
    ),
    photo(
      "trip-ferry.webp",
      "Looking out the ferry window over the water.",
      767,
      1024,
    ),
    photo(
      "trip-friends.webp",
      "Out exploring with friends.",
      1024,
      768,
    ),
    photo(
      "trip-headphones.webp",
      "Headphones perched on top between stops.",
      768,
      1024,
    ),
    photo(
      "costco-plushie-lift.jpg",
      "Found a giant dinosaur at Costco—didn’t buy it, still love them.",
      1200,
      1600,
    ),
  ],
  waic: [
    photo(
      "waic-pipe-robot.webp",
      "An articulated pipe-inspection robot for CH4 leak detection at WAIC.",
      1400,
      1306,
    ),
    photo(
      "waic-npu-rack.webp",
      "Liquid-cooled NPU compute rack on display at WAIC.",
      1050,
      1400,
    ),
    photo(
      "waic-kuae-booth.webp",
      "AI compute cluster booth on the WAIC floor.",
      1400,
      1050,
    ),
    photo(
      "waic-hall.webp",
      "Looking across the main WAIC exhibition hall.",
      1400,
      1050,
    ),
  ],
  cars: [
    photo(
      "ioniq-drivetrain.jpg",
      "Looking over the IONIQ 5 N electric drive unit and inverter cutaway.",
      1600,
      1200,
    ),
    photo(
      "ioniq-suspension.jpg",
      "Inspecting the electronic controlled suspension and brake assembly.",
      1200,
      1600,
    ),
    photo(
      "ioniq-sim-driving.jpg",
      "First time “driving” on the IONIQ sim rig—crashing out is half the fun.",
      1600,
      1200,
    ),
  ],
  ecosoc: [
    photo(
      "ecosoc-presentation.jpg",
      "Presenting the decentralized edge-computing water monitoring framework for ECOSOC Youth Forum 2026.",
      1600,
      1200,
    ),
    photo(
      "ecosoc-mic-prep.jpg",
      "Getting mic’d up before the ECOSOC Youth Forum 2026 presentation.",
      1600,
      1200,
    ),
  ],
} satisfies Record<string, readonly GalleryPhoto[]>;
