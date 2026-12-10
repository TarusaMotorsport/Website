/* ==========================================================================
   TARUSA MOTORSPORT · PIT LANE CONTENT
   --------------------------------------------------------------------------
   This is the ONLY file you need to edit to change what each pit shows.
   (Text for the About, Achievements, Media and Support pages lives in js/site.js.)

   One entry per year. For each year you can set:
     title      short headline shown on the pit sign and panel
     event      competition name (shown as a tag)
     result     result line (shown as a badge). Leave "" to hide.
     vehicle    the car / powertrain that year. Leave "" to hide.
     story      list of paragraphs for the history tab
     stats      up to 4 small facts: { value: "AIR 1", label: "Overall" }
     photos     NOT needed for normal photos. Just drop correctly named
                files into public/new/photos/ and they appear automatically:
                  2017_car.jpg    2017_team.jpg   2017_track.jpg
                  2017_build.jpg  2017_award.jpg
                  2017_extra_1.jpg, 2017_extra_2.jpg ... (no gaps in numbering)
                The full list is in Tarusa_Photos_Needed.xlsx.
                <year>_team.jpg is also hung on the wall inside the 3D pit.
                Use this list only for special photos with a custom caption:
                  { src: "photos/anything.jpg", caption: "..." }
     TEAM MEMBERS are NOT set here. They come from data/team.csv
                (export of the Tarusa_Team_Details.xlsx sheet). Each person shows
                up in every year listed in their "Years on team" column.
     draft      true  = text is a placeholder or still needs checking.
                       A small "Draft" tag is shown on the pit so you can
                       see what still needs real content. Set to false when done.

   carColor sets the colour of the buggy parked in that pit (any CSS colour).
   model (optional) swaps the generic buggy for a real .glb model, e.g. "assets/models/h13.glb".
   Export from Blender as glTF binary (.glb). Keep it small: under ~5 MB.
   ========================================================================== */

export const site = {
  team: "Tarusa Motorsport",
  tagline: "CUSAT's hydrogen off-road racing team",
  mainSite: "/",                                   // link back to the main website
  instagram: "https://instagram.com/tarusamotorsport",
  linkedin: "https://linkedin.com/company/tarusa-motorsport",
  sponsor: "/sponsor",
};

// Photo slots every season can have. File name = <year>_<key>.jpg in public/new/photos/
export const photoSlots = [
  { key: "car", label: "The car" },
  { key: "track", label: "On track" },
  { key: "team", label: "The team" },
  { key: "build", label: "In the workshop" },
  { key: "award", label: "Awards" },
];
export const PHOTO_DIR = "photos/";
export const MAX_EXTRA_PHOTOS = 30;

export const years = [
  {
    year: 2017,
    title: "Where it started",
    event: "Team founded",
    result: "",
    vehicle: "First IC-engine Baja buggy",
    carColor: "#c9452c",
    draft: true,
    story: [
      "Tarusa Motorsport began in 2017 when a group of CUSAT engineering students decided to build and race their own off-road vehicle in the SAEINDIA Baja series.",
      "[Placeholder] Add the founding story here: who started the team, the first workshop, the first design reviews, and the name Tarusa.",
    ],
    stats: [
      { value: "2017", label: "Founded" },
      { value: "IC", label: "Powertrain" },
    ],
    photos: [],
  },
  {
    year: 2018,
    title: "Debut season",
    event: "SAEINDIA Baja / FMEA",
    result: "Debut season",
    vehicle: "IC-engine Baja buggy",
    carColor: "#d9752b",
    draft: true,
    story: [
      "The 2017 to 2018 season was Tarusa's first competition season. The team made its presence felt in the student motorsport scene at SAEINDIA Baja and FMEA.",
      "[Placeholder] Add details: events entered, dynamic results, what broke, and what the team learned.",
    ],
    stats: [
      { value: "1st", label: "Season" },
      { value: "Baja", label: "Series" },
    ],
    photos: [],
  },
  {
    year: 2019,
    title: "Building on the debut",
    event: "SAEINDIA Baja",
    result: "",
    vehicle: "IC-engine Baja buggy",
    carColor: "#b8862f",
    draft: true,
    story: [
      "[Placeholder] What happened in 2019? Add the season story, car changes and results here.",
    ],
    stats: [],
    photos: [],
  },
  {
    year: 2020,
    title: "The pause",
    event: "COVID-19",
    result: "",
    vehicle: "",
    carColor: "#6d6a63",
    draft: true,
    story: [
      "Like many teams around the world, Tarusa's progress was paused during the COVID-19 pandemic.",
      "[Placeholder] Add how the team kept going: online design work, simulations, recruiting, anything worth remembering.",
    ],
    stats: [],
    photos: [],
  },
  {
    year: 2021,
    title: "Regroup",
    event: "Off season",
    result: "",
    vehicle: "",
    carColor: "#4f7d73",
    draft: true,
    story: [
      "[Placeholder] Add the 2021 story: the team regrouping and planning the move from IC to electric.",
    ],
    stats: [],
    photos: [],
  },
  {
    year: 2022,
    title: "The comeback",
    event: "SAEINDIA eBaja (Virtual)",
    result: "Virtual participation",
    vehicle: "Electric powertrain",
    carColor: "#2a7fb8",
    draft: false,
    story: [
      "In 2022 the team regrouped with renewed determination and redefined its direction, moving from mBaja (internal combustion) to eBaja (electric) to explore new technology.",
      "It was a strategic comeback after the pandemic and the start of Tarusa's clean-mobility era.",
    ],
    stats: [
      { value: "EV", label: "Powertrain" },
      { value: "eBaja", label: "Category" },
    ],
    photos: [],
  },
  {
    year: 2023,
    title: "Going hydrogen",
    event: "hBaja build year",
    result: "",
    vehicle: "First hydrogen-ready build",
    carColor: "#2f9e7a",
    draft: true,
    story: [
      "After eBaja the team took an even bigger step: entering the new hydrogen Baja (hBaja) category.",
      "[Placeholder] Check and add the 2023 details: design work, the bi-fuel system, and preparation for the first hBaja event.",
    ],
    stats: [
      { value: "H₂", label: "New category" },
    ],
    photos: [],
  },
  {
    year: 2024,
    title: "All India Rank 1",
    event: "SAEINDIA hBaja",
    result: "AIR 1 overall",
    vehicle: "CNG & petrol bi-fuel",
    carColor: "#0F5F4B",
    draft: false,
    story: [
      "Tarusa entered the inaugural hydrogen ATV category and took the top spot nationally, running a CNG and petrol bi-fuel system.",
      "It was a first for the university and set a new technological benchmark for the team.",
    ],
    stats: [
      { value: "AIR 1", label: "Overall" },
      { value: "1st", label: "hBaja edition" },
      { value: "Bi-fuel", label: "CNG + petrol" },
    ],
    photos: [],
  },
  {
    year: 2025,
    title: "HCNG blend",
    event: "SAEINDIA hBaja",
    result: "AIR 7 overall · AIR 1 Cost & Statics",
    vehicle: "Hydrogen + CNG + petrol (HCNG)",
    carColor: "#14806a",
    draft: false,
    story: [
      "Tarusa returned with a hydrogen, CNG and petrol bi-fuel system using an HCNG blend.",
      "The team finished AIR 7 overall and took AIR 1 in both the Cost Event and the Statics Event.",
    ],
    stats: [
      { value: "AIR 7", label: "Overall" },
      { value: "AIR 1", label: "Cost event" },
      { value: "AIR 1", label: "Statics" },
    ],
    photos: [],
  },
  {
    year: 2026,
    title: "H13 and beyond",
    event: "SAEINDIA hBaja",
    result: "AIR 1 3D Print Sync · AIR 3 Cost",
    vehicle: "H13",
    carColor: "#14806a",
    // the real H13 3D model (from the main site), shown in this pit instead of the generic buggy
    model: "assets/models/h13.glb",
    modelFit: { length: 3.4, rotateY: Math.PI },
    draft: false,
    story: [
      "In 2026 Tarusa secured AIR 1 in the 3D Print Sync Event and AIR 3 in the Cost Event, showing the team's strength in advanced manufacturing and cost-effective vehicle development.",
      "The team is now building its 2027 machine: a purpose-built hydrogen ATV engineered from the ground up.",
    ],
    stats: [
      { value: "AIR 1", label: "3D Print Sync" },
      { value: "AIR 3", label: "Cost event" },
      { value: "35+", label: "Members" },
    ],
    photos: [
      { src: "assets/img/car-h13.webp", caption: "H13 · render", cat: "Cars" },
    ],
  },
];
