/**
 * Release notes — one entry per push to main, newest first.
 *
 * Every push to main is a version: bump "version" in package.json (it is the
 * "UI V…" number in Settings, via UI_VERSION) and add an entry here with the
 * same number. Minor bump (1.5.0 → 1.6.0) when the push adds or changes
 * something visible; patch (1.5.0 → 1.5.1) when it only fixes.
 *
 * Each change has a type (shown as New / Improved / Fixed groups, in that
 * order), the area of the app it touches, and one plain sentence.
 *
 * Shown under the version line at the bottom of Settings (the info icon).
 */
export type ChangeType = "new" | "improved" | "fixed";

export interface Change {
  type: ChangeType;
  /** Where in the app, as staff would name it: "Home", "Guest mode", … */
  area: string;
  text: string;
}

export interface Release {
  version: string;
  /** ISO date of the push, YYYY-MM-DD */
  date: string;
  changes: Change[];
}

export const CHANGE_TYPES: { type: ChangeType; label: string }[] = [
  { type: "new", label: "New" },
  { type: "improved", label: "Improved" },
  { type: "fixed", label: "Fixed" },
];

export const RELEASES: Release[] = [
  {
    version: "1.49.0",
    date: "2026-12-23",
    changes: [
      { type: "improved", area: "Use my phone", text: "A phone that loses the connection comes back by itself within 30 seconds, with a countdown on both screens. After that, the code has to be scanned again." },
      { type: "fixed", area: "Use my phone", text: "A phone coming back after a Wi-Fi drop is no longer told that another phone is connected." },
    ],
  },
  {
    version: "1.48.1",
    date: "2026-12-23",
    changes: [
      { type: "fixed", area: "Patient Services", text: "A request sent just after the tablet starts stays under My Requests once the hospital system says who the patient is." },
      { type: "fixed", area: "Patient Services", text: "When the patient is discharged, their requests leave the tablet and the TV at once instead of waiting for the next patient." },
    ],
  },
  {
    version: "1.48.0",
    date: "2026-12-23",
    changes: [
      { type: "new", area: "Patient Services", text: "On a tablet registered to a site, the categories and services are the ones the hospital makes in its dashboard (CareSuite Manager), and a change there arrives within seconds." },
      { type: "new", area: "Patient Services", text: "Requests are real: they reach the dashboard at once, and each status staff set there shows under My Requests. What was asked on the TV of the same bed is listed too." },
      { type: "improved", area: "Patient Services", text: "A request that could not be sent says so and keeps what was chosen and typed, ready to send again." },
    ],
  },
  {
    version: "1.47.2",
    date: "2026-12-23",
    changes: [
      { type: "improved", area: "Home", text: "Services open faster and appear at once instead of fading in." },
      { type: "improved", area: "Media, games and tools", text: "The bar at the bottom marks the service you tap straight away, and quick taps skip the ones in between." },
      { type: "improved", area: "Live TV", text: "Opens faster and can be left at once: channel logos are prepared one at a time." },
      { type: "fixed", area: "Home", text: "A service tapped right after closing another one no longer closes by itself." },
    ],
  },
  {
    version: "1.47.1",
    date: "2026-12-23",
    changes: [
      { type: "fixed", area: "Whole app", text: "Pages and panels open and close faster: opening one no longer makes the tablet redraw the whole screen." },
      { type: "fixed", area: "Home", text: "CareMe and the news strip are no longer redrawn on every tap." },
    ],
  },
  {
    version: "1.47.0",
    date: "2026-12-23",
    changes: [
      { type: "new", area: "Home", text: "The hospital chooses in its dashboard which sections this screen shows: Live TV, Patient Services, Meal Ordering, About Us, Education, CareMe and Feedback. The other tiles take the free space, and a change arrives within seconds." },
      { type: "new", area: "CareMe", text: "The hospital can also hide a whole CareMe card, or a single detail on it, such as the insurance or the emergency contact." },
      { type: "improved", area: "Feedback", text: "The surveys, links and pictures are the ones set in the dashboard's Survey Manager, the same as on the TV." },
    ],
  },
  {
    version: "1.46.0",
    date: "2026-12-22",
    changes: [
      { type: "new", area: "Home", text: "The tiles, buttons and tints follow the hospital's colours from the dashboard's Identity Settings, and change as soon as they are saved there. Room Control and Mirror follow them too." },
      { type: "new", area: "Home", text: "A tablet on the BITS Arabia site shows BITS Arabia's own name, logo, colours, photo and fonts." },
      { type: "fixed", area: "Top bar", text: "The weather and prayer times use the city set for the site in the admin portal, the same as the prayer moments." },
    ],
  },
  {
    version: "1.45.2",
    date: "2026-12-22",
    changes: [
      { type: "improved", area: "Moments", text: "The button on a moment's card can open Room control." },
    ],
  },
  {
    version: "1.45.1",
    date: "2026-12-22",
    changes: [
      { type: "fixed", area: "Settings", text: "A tablet moved to another hospital in the admin portal follows it within a minute: its status, usage and Moments go to the new hospital." },
    ],
  },
  {
    version: "1.45.0",
    date: "2026-12-22",
    changes: [
      { type: "new", area: "Moments", text: "When no moment is due, the Moments card shows the hospital's background photo with its message, or a greeting for the time of day, instead of disappearing." },
      { type: "new", area: "Screen saver", text: "With no other screen saver set, the clock shows over the hospital's background photo, kept dark to protect the screen." },
      { type: "improved", area: "Home", text: "When the patient's name isn't available, the screen says Valued guest (ضيفنا العزيز) instead of leaving it empty." },
    ],
  },
  {
    version: "1.44.0",
    date: "2026-12-22",
    changes: [
      { type: "new", area: "Wallpapers and screen saver", text: "A set of images can have a start and an end date; on those days it shows instead of the usual one." },
      { type: "new", area: "Wallpapers and screen saver", text: "Images can start or end at sunrise, as well as at a prayer or a clock time." },
    ],
  },
  {
    version: "1.43.0",
    date: "2026-12-21",
    changes: [
      { type: "new", area: "Moments", text: "A moment that has just started shows first straight away, with its chime if turned on, for its own priority's time, even over critical cards." },
      { type: "new", area: "Moments", text: "A moment with a condition (gender, age, discharge, room, care team, language and more) shows only while it is true for the patient in this bed." },
      { type: "improved", area: "Moments", text: "Moments limited to device groups show only on tablets in those groups; the web version still shows every moment unless it is placed in a group." },
      { type: "improved", area: "Moments", text: "Quiet hours apply only while they are switched on in the dashboard." },
    ],
  },
  {
    version: "1.42.0",
    date: "2026-12-16",
    changes: [
      { type: "new", area: "Home", text: "CareInn: the hospital name, logos, background and fonts follow the dashboard's Identity Settings as soon as they are saved." },
      { type: "new", area: "Home", text: "CareInn: the greeting card shows the dashboard's wallpapers and changes every 10 seconds when there are several; the time is set in Wallpaper, Configure." },
      { type: "improved", area: "Home", text: "CareInn's wallpapers no longer fill the home background, and no longer appear on other hospitals' sample tablets." },
    ],
  },
  {
    version: "1.41.0",
    date: "2026-12-16",
    changes: [
      { type: "new", area: "Moments", text: "A scheduled Moment can play one soft chime when it starts, if the hospital turns it on. It stays silent in quiet hours and during a call." },
    ],
  },
  {
    version: "1.40.0",
    date: "2026-12-16",
    changes: [
      { type: "improved", area: "Screen saver", text: "Every hospital has the same screen saver: the clock and next prayer beside the Moments." },
      { type: "improved", area: "Screen saver", text: "When no Moment is showing, the clock moves slowly to protect the screen." },
      { type: "improved", area: "Home", text: "The bed number no longer shows on the greeting or in CareMe; the room number stays." },
    ],
  },
  {
    version: "1.39.0",
    date: "2026-12-15",
    changes: [
      { type: "new", area: "Usage", text: "The screen sends its usage to the dashboard every day at 2:00 PM; if it was off or offline then, it sends it once it is back." },
      { type: "fixed", area: "Usage", text: "A screen or document left open under the screen saver no longer counts as time in use." },
      { type: "fixed", area: "Usage", text: "A channel or screen that was open when the app restarted no longer keeps counting." },
      { type: "fixed", area: "Usage", text: "The screen answers a sync from the dashboard even when it has nothing new to send." },
    ],
  },
  {
    version: "1.38.0",
    date: "2026-12-15",
    changes: [
      { type: "new", area: "Home", text: "Wallpapers set in the dashboard show behind the home screen, each between its own start and end; either can be a time or a prayer." },
      { type: "new", area: "Screen saver", text: "Screen saver images set in the dashboard fill the screen at their times, with the clock above them." },
      { type: "new", area: "Screen saver", text: "The hospital can show or hide the clock and the Moments on the screen saver." },
      { type: "fixed", area: "Screen saver", text: "The care team card no longer has its title running into the names under the photos." },
    ],
  },
  {
    version: "1.37.0",
    date: "2026-12-14",
    changes: [
      { type: "improved", area: "Moments", text: "Screen saver cards look the same as the home Moments card, with no button: tapping a card opens what it's about." },
    ],
  },
  {
    version: "1.36.0",
    date: "2026-12-14",
    changes: [
      { type: "new", area: "Moments", text: "Ordering tomorrow's meals is now a Moment, shown from 4 pm to 8 pm daily with a food photo; tapping it opens Meal Ordering." },
      { type: "improved", area: "Meal ordering", text: "The tomorrow's-meals reminder no longer pops up as a Hospital Notice." },
    ],
  },
  {
    version: "1.35.0",
    date: "2026-12-13",
    changes: [
      { type: "new", area: "Dashboard link", text: "Automatic registration: once an admin registers this screen in Device Inventory, it gets its hospital's key by itself, with nothing to type." },
      { type: "fixed", area: "Dashboard link", text: "The screen no longer resets the hospital an admin assigned to it." },
    ],
  },
  {
    version: "1.34.0",
    date: "2026-12-13",
    changes: [
      { type: "new", area: "Settings", text: "Site key: links this screen to its hospital, so the dashboard sees it live and its Moments come from that hospital." },
      { type: "new", area: "Dashboard link", text: "The screen reports online, in use or screen saver, patient admitted and the patient's first sign-in." },
      { type: "new", area: "Dashboard link", text: "Exact time in each app, CareInn screen, TV channel and PDF, sent when the dashboard asks with Sync." },
    ],
  },
  {
    version: "1.33.0",
    date: "2026-12-11",
    changes: [
      { type: "improved", area: "Live TV", text: "Every channel now shows its logo, using the new channel logos, and any channel without one shows the CareInn logo." },
      { type: "new", area: "Live TV", text: "More channels in the preview line-up, such as Thmanyah, Euronews, France 24 and MBC Persia." },
    ],
  },
  {
    version: "1.32.0",
    date: "2026-12-11",
    changes: [
      { type: "improved", area: "Screen saver", text: "Each prayer has its own Moments card, timed from the prayer times the dashboard publishes; with none, the screen works them out itself." },
      { type: "improved", area: "Screen saver", text: "Prayer cards count down: \"in 7 minutes\", then \"now\", then \"since 3 minutes\"." },
    ],
  },
  {
    version: "1.31.0",
    date: "2026-12-11",
    changes: [
      { type: "improved", area: "Home", text: "The Layout 5 Moments card shows the wide (3:1) image when the hospital uploaded one." },
      { type: "improved", area: "Screen saver", text: "Moments cards show the 16:9 image, or the closest shape uploaded." },
    ],
  },
  {
    version: "1.30.0",
    date: "2026-12-11",
    changes: [
      { type: "new", area: "Screen saver", text: "Moments cards follow the conditions set in the dashboard, such as days until discharge or room." },
      { type: "new", area: "Screen saver", text: "Moments cards set to a time show in their window: daily, on chosen weekdays, on a date range, or once per stay." },
    ],
  },
  {
    version: "1.29.1",
    date: "2026-12-11",
    changes: [
      { type: "improved", area: "Screen saver", text: "The card-name badge shows the name the hospital gave the card." },
    ],
  },
  {
    version: "1.29.0",
    date: "2026-12-11",
    changes: [
      { type: "improved", area: "Screen saver", text: "Each Moments card shows the badge the hospital chose for it, including the card's name." },
    ],
  },
  {
    version: "1.28.0",
    date: "2026-12-11",
    changes: [
      { type: "new", area: "Moments", text: "Moments follow the rotation time the hospital sets per priority (Critical, High, Medium, Low) in the dashboard; an Always on moment stays on screen while it is due." },
      { type: "new", area: "Home", text: "In Layout 5's simpler look, tapping Asr swaps the services row with the Entertainment & Apps and Patient Education cards; the choice is kept on the device." },
      { type: "improved", area: "Home", text: "The Quran shortcut is replaced by IPTV on every site for now." },
    ],
  },
  {
    version: "1.27.0",
    date: "2026-12-11",
    changes: [
      { type: "improved", area: "Login", text: "The CareInn login screen shows a new hospital corridor photo, and the Sign in button is now navy to match the app." },
      { type: "improved", area: "Home", text: "The next prayer time and the CareMe heart use the CareInn blue." },
      { type: "fixed", area: "Arabic text", text: "Arabic words ending in ي no longer lose the dots under the letter in text fields such as the login box." },
    ],
  },
  {
    version: "1.26.0",
    date: "2026-12-10",
    changes: [
      { type: "new", area: "Home", text: "Layout 5 (Moments Layout): Layout 1 with a large Moments card on top that rotates the Moments due now; it disappears when there are none." },
      { type: "new", area: "Home", text: "In Layout 5, tapping Fajr switches to a simpler look: services on top, then Entertainment & Apps and Patient Education; the choice is kept on the device." },
      { type: "improved", area: "Screen saver", text: "Moments cards can be designed in the dashboard, open a service when tapped, and show staff photos from the hospital list." },
    ],
  },
  {
    version: "1.25.4",
    date: "2026-12-09",
    changes: [
      { type: "fixed", area: "Screen saver", text: "Double tap now closes the screen saver reliably, even when the two taps are a little slow." },
      { type: "fixed", area: "Screen saver", text: "A short swipe now closes the screen saver straight away instead of seeming stuck." },
    ],
  },
  {
    version: "1.25.3",
    date: "2026-12-09",
    changes: [
      { type: "fixed", area: "Screensaver", text: "The screensaver no longer freezes after the PIN pop-up is closed; a double-tap or swipe leaves it again." },
    ],
  },
  {
    version: "1.25.2",
    date: "2026-12-09",
    changes: [
      { type: "improved", area: "Screensaver", text: "Each moment card stays for one minute, and the clock and card swap sides every three minutes." },
    ],
  },
  {
    version: "1.25.1",
    date: "2026-12-09",
    changes: [
      { type: "fixed", area: "Screensaver", text: "The moments screensaver is much lighter: no blurred background, and it moves only once a minute, so the terminal stays responsive." },
      { type: "fixed", area: "Screensaver", text: "A moment photo that can't load is left out instead of showing as a broken image." },
      { type: "improved", area: "Screensaver", text: "Moment changes from the dashboard reach the screen right away, with no checking every minute." },
    ],
  },
  {
    version: "1.25.0",
    date: "2026-12-08",
    changes: [
      { type: "new", area: "Screensaver", text: "The screensaver shows the moments the hospital sets up in the CareInn dashboard, each at its own time." },
    ],
  },
  {
    version: "1.24.0",
    date: "2026-12-08",
    changes: [
      { type: "new", area: "Screensaver", text: "The screensaver shows Moments: the clock and next prayer beside cards for the discharge day, the next prayer, the care team and lunch, each only while it is due." },
      { type: "improved", area: "Tools", text: "The tasbih is now in Tools instead of being the screensaver." },
      { type: "fixed", area: "Education", text: "Guide PDFs that come with the app open on the terminal too." },
    ],
  },
  {
    version: "1.23.0",
    date: "2026-12-08",
    changes: [
      { type: "new", area: "Remote support", text: "Inside the CareInn app, the terminal shows up in the admin portal by itself and can be checked and controlled from there: volume, brightness, reload, restart and clear cache." },
      { type: "new", area: "Remote support", text: "The admin portal can ask the terminal for a screenshot." },
      { type: "new", area: "Visitors", text: "Each visit to the web version is counted with its country and city for the admin portal." },
    ],
  },
  {
    version: "1.22.0",
    date: "2026-12-03",
    changes: [
      { type: "improved", area: "Feedback", text: "The top bar names the screen you are on: Feedback, Quick Survey, Raise a Concern or Send Appreciation, without the hospital name under it." },
      { type: "improved", area: "Feedback", text: "Feedback is called التقييم in Arabic." },
      { type: "improved", area: "Feedback", text: "The Quick Survey welcome screen has a warmer greeting and says it takes about a minute." },
      { type: "improved", area: "Feedback", text: "The last survey question has an icon, an Optional label and the same large text as the other questions." },
    ],
  },
  {
    version: "1.21.0",
    date: "2026-12-02",
    changes: [
      { type: "new", area: "Feedback", text: "Every hospital now has the Quick Survey, opening with a welcome screen and ending with a new thank-you screen." },
      { type: "new", area: "Feedback", text: "Burjeel's Quick Survey asks about the bedside screen experience." },
      { type: "improved", area: "Feedback", text: "Picking an answer moves to the next question automatically, so every question gets answered." },
      { type: "new", area: "Feedback", text: "A Clear button next to the microphone empties the comments box in one tap." },
      { type: "fixed", area: "Feedback", text: "Speaking into the comments box no longer repeats words, and the 'can't hear you' warning stays hidden while words arrive." },
      { type: "fixed", area: "Feedback", text: "Survey answers, icons and buttons are easy to read in dark mode for every hospital, and the progress dots follow Arabic." },
      { type: "improved", area: "Onboarding", text: "The Language and PIN buttons are the same width as the Terms button." },
    ],
  },
  {
    version: "1.20.0",
    date: "2026-11-26",
    changes: [
      { type: "improved", area: "Setup", text: "The setup screen now greets the patient by first name and welcomes them to the hospital by name." },
      { type: "improved", area: "Setup", text: "Setup is down to four steps: welcome, language, PIN and terms. The other preferences keep their defaults and stay in My Preferences." },
      { type: "new", area: "Setup", text: "A language switch at the top of setup lets the patient read it in English or Arabic from the first screen." },
      { type: "improved", area: "Setup", text: "Setting a PIN is now required, with the title \"Set a PIN for next log-ins\"." },
      { type: "improved", area: "Setup", text: "Agreeing to the Terms & Conditions is what opens the screen; both start buttons stay grey until it is ticked. The welcome slideshow box shows for CareInn only and is optional." },
      { type: "improved", area: "Setup", text: "Removed the Home and Skip all buttons from setup, since the PIN and terms can't be skipped." },
    ],
  },
  {
    version: "1.19.0",
    date: "2026-11-17",
    changes: [
      { type: "new", area: "Home screen", text: "When a patient comes back to the home screen from an app, game or tool, a \"Continue\" card pops up so they can go straight back to where they were, then shrinks to a small pill at the bottom." },
      { type: "new", area: "Home screen", text: "Patients can drag the Continue pill anywhere on the screen; it stays where they put it, and the first time it shows a short \"Drag to move it anywhere\" hint." },
      { type: "new", area: "Games", text: "Games and the Notes, Whiteboard and Stopwatch tools keep the patient's progress, so Continue opens them exactly where they left off." },
      { type: "improved", area: "Home screen", text: "The Continue card shows each game's own picture, the app's own logo, and turns white in dark mode." },
      { type: "improved", area: "Privacy", text: "The Continue card and all saved game and tool progress are wiped when the patient is discharged or changes." },
    ],
  },
  {
    version: "1.18.0",
    date: "2026-11-16",
    changes: [
      { type: "new", area: "Feedback", text: "Patients can tap \"Tap to speak\" inside the message box and talk instead of typing; their words are written into the box." },
      { type: "improved", area: "Apps", text: "The category buttons at the bottom of Media, Games, Tools and the rest are all the same size; the open one has a white outline." },
      { type: "fixed", area: "Feedback", text: "Raise a Concern and Send Appreciation sit in the middle of the screen instead of at the top." },
      { type: "fixed", area: "Calls", text: "The \"Your Ext.\" button is the same height as the language, dark mode and full screen buttons beside it." },
    ],
  },
  {
    version: "1.17.0",
    date: "2026-11-14",
    changes: [
      { type: "improved", area: "Feedback", text: "The option cards are bigger: wider cards, a larger icon and larger text, so two cards fill about half the panel instead of a third." },
      { type: "fixed", area: "Patient Services", text: "In portrait, items show 2 per row." },
    ],
  },
  {
    version: "1.16.1",
    date: "2026-11-13",
    changes: [
      { type: "fixed", area: "Phones and tablets", text: "Card corners are gentler: each hospital's own corners scaled down by a fifth, so portrait looks like landscape instead of another app." },
      { type: "fixed", area: "Feedback", text: "On tablets the cards no longer touch the top and bottom of the panel." },
    ],
  },
  {
    version: "1.16.0",
    date: "2026-11-13",
    changes: [
      { type: "improved", area: "Tablets", text: "Cards on every page use smaller corners on tablets, as on phones." },
      { type: "improved", area: "Feedback", text: "In portrait, the Feedback cards share the panel's height instead of floating in its middle." },
    ],
  },
  {
    version: "1.15.0",
    date: "2026-11-13",
    changes: [
      { type: "improved", area: "Patient Services", text: "On tablets and the bedside portrait screen the categories stay in a column beside the items, as in landscape, with 3 items per row." },
      { type: "improved", area: "Live TV", text: "On tablets and the bedside portrait screen the categories stay in a column beside the channels, at the landscape width, so no category name is cut." },
      { type: "improved", area: "Meal Ordering", text: "On phones the patient details take two rows instead of three, so more of the meals show." },
      { type: "fixed", area: "Home", text: "The Feedback tile label is the same size as in landscape, and on phones every home tile label is the same size." },
      { type: "fixed", area: "Home", text: "On tablets the greeting card keeps its bottom margin under Clear My Data." },
      { type: "improved", area: "Phones", text: "Cards on every page use smaller corners on phones." },
    ],
  },
  {
    version: "1.14.0",
    date: "2026-11-13",
    changes: [
      { type: "improved", area: "Tablets", text: "Tablets show the bedside portrait screen in proportion: smaller text, titles no longer cut, and more items per row." },
      { type: "improved", area: "Phones", text: "Phones keep every element in proportion, with smaller headings, tabs and popups." },
      { type: "fixed", area: "Phones", text: "No more black bands above and below the screen in Safari, and nothing hides under its bottom toolbar." },
      { type: "improved", area: "Meal Ordering", text: "All three meals show at once on tablets; on phones, Patient and Guest are compact rows." },
      { type: "improved", area: "About Us", text: "In portrait, the panel is as tall as its video or picture instead of leaving it adrift in empty space." },
    ],
  },
  {
    version: "1.13.0",
    date: "2026-11-13",
    changes: [
      { type: "new", area: "Home", text: "Portrait home for the bedside screen, tablets and phones, with date, time and connection status in the header." },
      { type: "new", area: "Home", text: "Layout 4 \"Spotlight\": the hospital photo fills the screen with glass cards on top. Choose it in My Account → Layout Mode." },
      { type: "improved", area: "Internal pages", text: "Meal Ordering, Call, Room Control, Live TV, About Us, Settings, Feedback, all tools and all games fit portrait screens and phones." },
      { type: "improved", area: "CareMe", text: "In portrait, all CareMe cards are the same height, sized so Care Overview shows in full; longer cards scroll inside." },
      { type: "improved", area: "Feedback", text: "Survey answers wrap as one group, so no answer sits alone on its own row." },
      { type: "new", area: "Feedback", text: "Burjeel collects feedback through its two QR posters: Rate Us on Google Maps and the Patient Form." },
      { type: "improved", area: "Home", text: "Burjeel's patient chips fit on one row, and the patient is Sara Saleh in every hospital." },
      { type: "improved", area: "Branding", text: "Dallah uses its exact cyan brand colour." },
    ],
  },
  {
    version: "1.12.0",
    date: "2026-11-11",
    changes: [
      { type: "improved", area: "Azan", text: "The azan is silent by default. Patients can turn it on in Settings or during onboarding." },
      { type: "fixed", area: "PIN", text: "PIN popups are never cut off; the keypad no longer slides under \"Continue as Guest\"." },
    ],
  },
  {
    version: "1.11.0",
    date: "2026-11-09",
    changes: [
      { type: "improved", area: "Clear My Data", text: "The confirm popup lists what gets cleared, and confirming resets the screen and goes back to the login screen." },
      { type: "fixed", area: "Onboarding", text: "\"Start now\" goes straight to Home; only \"Start with a tour\" opens the tour." },
    ],
  },
  {
    version: "1.10.0",
    date: "2026-11-08",
    changes: [
      { type: "improved", area: "CareMe", text: "Every CareMe card with nothing to show has the same centred message with short text, such as \"No Care Plan Yet\" or \"No Data from HIS\"." },
      { type: "improved", area: "CareMe", text: "An empty discharge date reads \"Not set yet\"." },
      { type: "improved", area: "CareMe", text: "Shorter text on the locked results card: \"Enter your PIN to see your results\"." },
      { type: "new", area: "Nurse View", text: "Demo switches for the HIS connection and for previewing empty CareMe cards. They stay as set until switched off, and Restore puts the sample steps back." },
    ],
  },
  {
    version: "1.9.0",
    date: "2026-11-08",
    changes: [
      { type: "new", area: "Patient Services", text: "A search box in every category, the same one Live TV has. Type a few letters to find an item." },
      { type: "new", area: "PIN", text: "The PIN row opens one place to change your PIN, update your NFC card or remove the PIN." },
      { type: "improved", area: "Popups", text: "Every popup shares one look: the same sizes, title bar and buttons, with Cancel first. PIN popups are centred; the others start with an icon." },
      { type: "improved", area: "Settings", text: "Settings is one list of rows: Language, Use my phone, Preferences, PIN and Care Team, then Log out and Clear My Data apart in red." },
      { type: "improved", area: "Settings", text: "Wi-Fi, Bluetooth and Cast: the on/off switch stays at the top, Scan again, and a red Disconnect for the connected device." },
      { type: "improved", area: "Settings", text: "Language opens a list with an Apply button, so it works with many languages." },
      { type: "improved", area: "Patient Services", text: "The request popup shows the category's icon and the item name as its title." },
      { type: "improved", area: "Use my phone", text: "The Use my phone popup is the same size as the other popups." },
      { type: "improved", area: "Wording", text: "Plainer text in popups, PIN, Bluetooth and Clear My Data." },
      { type: "fixed", area: "CareMe", text: "The discharge date reads \"Expected discharge\" in English and Urdu, as it already did in Arabic." },
      { type: "fixed", area: "Clear My Data", text: "The Arabic message now reads يتم تسجيل خروجك." },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-11-08",
    changes: [
      { type: "improved", area: "Dallah", text: "Dallah uses its brand cyan with white text on buttons, and the new Dallah Hospitals logo, with a white-text version in dark mode." },
      { type: "improved", area: "Apps", text: "The \"Keep an app private\" hint is simpler and follows each hospital's colours: hold the highlighted app, or tap Lock App." },
      { type: "improved", area: "Apps", text: "The lock on a locked app is larger, in the hospital's colours, and sits in the top corner." },
      { type: "improved", area: "News", text: "Between headlines, hospitals other than Fakeeh show a small dot instead of Fakeeh's mark." },
      { type: "fixed", area: "Apps", text: "The Arabic app-lock hint now says \"to lock it\" instead of \"to close it\"." },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-11-03",
    changes: [
      { type: "improved", area: "Settings", text: "Release notes stay short: the newest version is open, older ones are one line each (tap to open), and anything past the last 5 sits under \"Older versions\"." },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-11-03",
    changes: [
      { type: "improved", area: "Greeting card", text: "Clear My Data is outline only, with the outline inside the button, and fills with the brand tint while pressed. Patient Login matches." },
      { type: "improved", area: "Settings", text: "Tighter spacing. The action buttons and the Clear Data / Log out pair sit closer together." },
      { type: "fixed", area: "CareInn", text: "Brand colours restored: navy #16274D and light blue #4EBEE3." },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-11-03",
    changes: [
      { type: "new", area: "Settings", text: "Version number with the list of changes in each version." },
      { type: "new", area: "Guest mode", text: "Same layout as the patient's. CareMe, Consultation, Patient Services, Meal Ordering and Your Feedback show locked and ask for Patient Login." },
      { type: "new", area: "Guest mode", text: "Guests can switch hospitals (demo)." },
      { type: "improved", area: "Home", text: "Even spacing: 24 between cards, 32 at the screen edges and between columns. The shortcuts column is one card wide." },
      { type: "improved", area: "Greeting card", text: "Tighter header. \"Hello\" lines up with the corner buttons and the chips sit closer to the name." },
      { type: "improved", area: "Patient Services", text: "Requested items show the item name only." },
      { type: "fixed", area: "Dialogs", text: "Cancel buttons keep their grey text with a clearer outline." },
    ],
  },
];
