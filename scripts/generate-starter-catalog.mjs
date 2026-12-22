#!/usr/bin/env node
/**
 * Generates a curated starter US streaming catalog (~104 real movies & series)
 * spanning all 8 major US services and all 16 genres so the app is immediately
 * testable locally before running `npm run sync` with live TMDB + MDBList keys.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(__dirname, '..', 'public', 'catalog.json');

// Compact tuple schema:
// [tmdbId, type, title, year, runtimeOrSeasons, genres, services, criticScore, audienceScore, imdbScore, popularity, overview]
const RAW_TITLES = [
  // --- MAX ---
  [1399, 'series', 'Game of Thrones', 2011, 8, ['drama', 'fantasy', 'action', 'adventure'], ['max'], 89, 85, 9.2, 410, 'Nine noble families wage war against each other to gain control over the mythical land of Westeros while an ancient enemy returns after millennia.'],
  [1398, 'series', 'The Sopranos', 1999, 6, ['crime', 'drama'], ['max'], 92, 95, 9.2, 245, 'New Jersey mob boss Tony Soprano juggles the ruthless realities of his criminal empire with the anxieties of suburban family life and weekly therapy.'],
  [1438, 'series', 'The Wire', 2002, 5, ['crime', 'drama', 'thriller'], ['max'], 94, 96, 9.3, 220, 'A panoramic, deeply authentic portrait of Baltimore told through the intersecting lives of homicide detectives, drug dealers, dockworkers, politicians, and schools.'],
  [87108, 'series', 'Chernobyl', 2019, 1, ['drama', 'history', 'thriller'], ['max'], 95, 97, 9.3, 260, 'Dramatizing the true story of the 1986 nuclear disaster and the scientists, firefighters, and ordinary citizens who risked everything to contain an unthinkable catastrophe.'],
  [76331, 'series', 'Succession', 2018, 4, ['drama', 'comedy'], ['max'], 95, 88, 8.8, 290, 'As aging media mogul Logan Roy weighs retirement, his four fiercely ambitious children scheme, backstab, and maneuver for control of his global empire.'],
  [100088, 'series', 'The Last of Us', 2023, 2, ['drama', 'sci-fi', 'action', 'thriller'], ['max'], 96, 89, 8.7, 390, 'Twenty years after a fungal pandemic shatters modern civilization, a hardened smuggler is hired to escort a remarkable teenager across a quarantined America.'],
  [111803, 'series', 'The White Lotus', 2021, 3, ['comedy', 'drama', 'mystery'], ['max'], 92, 81, 8.0, 310, 'Over one sun-drenched week at an ultra-luxury resort, the dark secrets and class tensions of wealthy guests and weary staff steadily unravel.'],
  [73586, 'series', 'Barry', 2018, 4, ['comedy', 'crime', 'drama', 'thriller'], ['max'], 98, 87, 8.4, 185, 'A disillusioned Midwestern hitman travels to Los Angeles for a job and unexpectedly discovers a passion for acting inside an eccentric theater class.'],
  [60572, 'series', 'True Detective', 2014, 4, ['crime', 'drama', 'mystery', 'thriller'], ['max'], 82, 84, 8.9, 250, 'Anthology crime drama following troubled investigators whose pursuit of haunting unsolved cases forces them to confront their own deepest fractures.'],
  [124364, 'series', 'Hacks', 2021, 4, ['comedy', 'drama'], ['max'], 98, 88, 8.2, 175, 'A legendary Las Vegas stand-up diva and an entitled young comedy writer form a prickly, transformative partnership to keep both of their careers alive.'],
  [693134, 'movie', 'Dune: Part Two', 2024, 166, ['sci-fi', 'adventure', 'action', 'drama'], ['max', 'netflix'], 92, 95, 8.5, 420, 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family on the desert world of Arrakis.'],
  [496243, 'movie', 'Parasite', 2019, 132, ['thriller', 'drama', 'comedy'], ['max', 'hulu'], 99, 90, 8.5, 315, 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.'],
  [155, 'movie', 'The Dark Knight', 2008, 152, ['action', 'crime', 'drama', 'thriller'], ['max'], 94, 94, 9.0, 380, 'Batman raises the stakes in his war on crime when a theatrical, anarchic mastermind known as the Joker plunges Gotham City into chaos.'],
  [129, 'movie', 'Spirited Away', 2001, 125, ['animation', 'fantasy', 'adventure', 'family'], ['max'], 96, 96, 8.6, 295, 'During her family’s move to the suburbs, a ten-year-old girl wanders into a mysterious world ruled by gods, witches, and spirits where humans are transformed into beasts.'],
  [278, 'movie', 'The Shawshank Redemption', 1994, 142, ['drama', 'crime'], ['max'], 89, 98, 9.3, 355, 'Framed in the 1940s for the double murder of his wife and her lover, a banker begins a new life at Shawshank prison and finds enduring friendship and hope.'],
  [76341, 'movie', 'Mad Max: Fury Road', 2015, 120, ['action', 'adventure', 'sci-fi', 'thriller'], ['max'], 97, 86, 8.1, 275, 'Across a stark desert wasteland, a drifter joins a rebellious warrior fleeing a tyrannical warlord in a relentless, high-octane armored pursuit.'],
  [545611, 'movie', 'Everything Everywhere All at Once', 2022, 139, ['action', 'adventure', 'sci-fi', 'comedy', 'drama'], ['max', 'paramount'], 93, 78, 7.8, 305, 'An overwhelmed laundromat owner is swept into an audacious multiverse adventure where she alone can channel versions of herself to save her family and reality.'],
  [244786, 'movie', 'Whiplash', 2014, 107, ['drama', 'thriller'], ['max', 'netflix'], 94, 94, 8.5, 255, 'A driven young jazz drummer enrolls at an elite Manhattan conservatory, where a ruthless perfectionist instructor pushes him to the brink of obsession.'],
  [530385, 'movie', 'Midsommar', 2019, 148, ['horror', 'mystery', 'drama', 'thriller'], ['max'], 83, 63, 7.1, 195, 'A grieving couple travels with friends to a remote Swedish village for a once-in-a-lifetime midsummer festival that descends into a sunlit pagan nightmare.'],
  [238, 'movie', 'The Godfather', 1972, 175, ['crime', 'drama'], ['paramount', 'max'], 97, 98, 9.2, 340, 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.'],

  // --- NETFLIX ---
  [1396, 'series', 'Breaking Bad', 2008, 5, ['crime', 'drama', 'thriller'], ['netflix'], 96, 97, 9.5, 430, 'A mild-mannered high school chemistry teacher diagnosed with terminal cancer turns to cooking methamphetamine with a former student to secure his family’s future.'],
  [60059, 'series', 'Better Call Saul', 2015, 6, ['crime', 'drama'], ['netflix'], 98, 96, 9.0, 295, 'Six years before meeting Walter White, small-time lawyer Jimmy McGill struggles to make his mark as he slowly transforms into the flamboyant Saul Goodman.'],
  [66732, 'series', 'Stranger Things', 2016, 5, ['sci-fi', 'fantasy', 'mystery', 'horror', 'drama'], ['netflix'], 91, 90, 8.7, 450, 'When a young boy vanishes in 1980s Indiana, his friends and family uncover top-secret government experiments, terrifying supernatural forces, and a girl with extraordinary powers.'],
  [94605, 'series', 'Arcane', 2021, 2, ['animation', 'sci-fi', 'fantasy', 'action', 'drama'], ['netflix'], 100, 94, 9.0, 340, 'Amid the stark divide between utopian Piltover and the oppressed undercity of Zaun, two sisters find themselves fighting on opposite sides of a volatile conflict.'],
  [70523, 'series', 'Dark', 2017, 3, ['sci-fi', 'mystery', 'thriller', 'drama'], ['netflix'], 95, 94, 8.7, 265, 'A missing child in a quiet German town exposes a mind-bending conspiracy spanning four interconnected families across multiple generations and timelines.'],
  [87739, 'series', 'The Queen’s Gambit', 2020, 1, ['drama', 'history'], ['netflix'], 96, 94, 8.5, 280, 'In a 1950s Kentucky orphanage, a quiet girl discovers an astonishing talent for chess while waging a private battle against addiction on her rise to world mastery.'],
  [154385, 'series', 'Beef', 2023, 1, ['comedy', 'drama', 'thriller'], ['netflix'], 98, 86, 8.0, 225, 'A failing contractor and a burnt-out entrepreneur let a petty road-rage incident escalate into an all-consuming feud that unravels both of their lives.'],
  [67744, 'series', 'Mindhunter', 2017, 2, ['crime', 'drama', 'thriller', 'mystery'], ['netflix'], 97, 95, 8.6, 235, 'In the late 1970s, two FBI agents pioneer criminal profiling by interviewing imprisoned serial killers to understand how damaged minds operate.'],
  [61222, 'series', 'BoJack Horseman', 2014, 6, ['animation', 'comedy', 'drama'], ['netflix'], 93, 94, 8.8, 210, 'A washed-up 1990s sitcom star living in Hollywood wrestles with fame, self-sabotage, and the search for genuine connection in a sharp, bittersweet satire.'],
  [93405, 'series', 'Squid Game', 2021, 3, ['action', 'thriller', 'drama', 'mystery'], ['netflix'], 95, 84, 8.0, 405, 'Hundreds of debt-ridden contestants accept a mysterious invitation to compete in deadly versions of children’s games for a life-changing cash prize.'],
  [324857, 'movie', 'Spider-Man: Into the Spider-Verse', 2018, 117, ['animation', 'action', 'adventure', 'sci-fi', 'comedy'], ['netflix', 'disney'], 97, 94, 8.4, 330, 'Brooklyn teen Miles Morales becomes Spider-Man and teams up with counterparts from parallel dimensions to stop a threat to all reality.'],
  [546554, 'movie', 'Knives Out', 2019, 130, ['mystery', 'comedy', 'crime', 'thriller'], ['netflix', 'prime'], 97, 92, 7.9, 290, 'When a renowned crime novelist is found dead just after his 85th birthday, an incisive detective untangles a web of lies among his eccentric, grasping family.'],
  [661374, 'movie', 'Glass Onion: A Knives Out Mystery', 2022, 139, ['mystery', 'comedy', 'crime'], ['netflix'], 91, 92, 7.1, 240, 'Detective Benoit Blanc travels to a tech billionaire’s private Greek island where an elaborate murder-mystery party turns genuinely lethal.'],
  [49046, 'movie', 'All Quiet on the Western Front', 2022, 148, ['war', 'drama', 'action', 'history'], ['netflix'], 90, 90, 7.8, 250, 'A teenage German soldier’s initial euphoria on the World War I front lines collapses into mud, terror, and a desperate fight for survival.'],
  [508965, 'movie', 'Klaus', 2019, 96, ['animation', 'family', 'comedy', 'adventure'], ['netflix'], 95, 96, 8.2, 230, 'A selfish postman exiled to a frozen Arctic island strikes an unlikely friendship with a reclusive toymaker, sparking a joyful legend.'],
  [37799, 'movie', 'The Social Network', 2010, 120, ['drama', 'history'], ['netflix'], 96, 87, 7.8, 245, 'As Harvard student Mark Zuckerberg creates the social networking site that becomes Facebook, overnight success ignites bitter lawsuits and fractured friendships.'],
  [419430, 'movie', 'Get Out', 2017, 104, ['horror', 'mystery', 'thriller'], ['netflix', 'peacock'], 98, 86, 7.8, 270, 'A young Black photographer visits his girlfriend’s wealthy family estate for the weekend and uncovers a disturbing secret beneath their warm facade.'],
  [680, 'movie', 'Pulp Fiction', 1994, 154, ['crime', 'thriller', 'drama', 'comedy'], ['netflix', 'paramount'], 92, 96, 8.9, 320, 'The lives of two philosophical hitmen, a boxer, a gangster’s wife, and a pair of diner bandits intertwine in four darkly comic tales of redemption.'],
  [791373, 'movie', 'The Mitchells vs. the Machines', 2021, 114, ['animation', 'comedy', 'sci-fi', 'family', 'adventure'], ['netflix'], 97, 88, 7.6, 215, 'A quirky, dysfunctional family’s cross-country road trip becomes humanity’s last hope when a tech uprising turns everyday electronics against the world.'],
  [512195, 'movie', 'Red Notice', 2021, 118, ['action', 'comedy', 'crime', 'thriller'], ['netflix'], 37, 92, 6.3, 285, 'An FBI profiler reluctantly partners with the world’s greatest art thief to catch an elusive rival in a globetrotting heist caper.'],
  [976573, 'movie', 'Hit Man', 2023, 115, ['comedy', 'romance', 'crime', 'thriller'], ['netflix'], 95, 91, 6.8, 205, 'A mild-mannered philosophy professor who moonlights as a fake hit man for New Orleans police breaks protocol to help a woman in distress.'],
  [700391, 'movie', '13th', 2016, 100, ['documentary', 'history', 'crime'], ['netflix'], 97, 91, 8.2, 160, 'Scholars, activists, and politicians trace the history of racial inequality in the United States, examining the intersection of race, justice, and mass incarceration.'],
  [60625, 'series', 'Ripley', 2024, 1, ['thriller', 'crime', 'drama', 'mystery'], ['netflix'], 86, 83, 8.1, 190, 'In early 1960s Italy, a calculating grifter hired to retrieve a wealthy industrialist’s wayward son slips into a sleek web of deceit and murder.'],

  // --- PRIME VIDEO ---
  [76479, 'series', 'The Boys', 2019, 4, ['action', 'sci-fi', 'comedy', 'crime', 'drama'], ['prime'], 93, 76, 8.7, 395, 'A ragtag squad of vigilantes sets out to expose and dismantle a corrupt conglomerate of celebrity superheroes who abuse their godlike powers.'],
  [106379, 'series', 'Fallout', 2024, 2, ['sci-fi', 'action', 'adventure', 'drama', 'comedy'], ['prime'], 94, 92, 8.4, 385, 'Two centuries after nuclear apocalypse, an optimistic vault dweller ventures into the bizarre, violent wasteland of retro-futuristic Los Angeles.'],
  [67070, 'series', 'Fleabag', 2016, 2, ['comedy', 'drama'], ['prime'], 100, 93, 8.7, 230, 'A razor-sharp, dry-witted London woman navigates grief, family chaos, and modern romance while breaking the fourth wall with disarming honesty.'],
  [95557, 'series', 'Invincible', 2021, 3, ['animation', 'action', 'sci-fi', 'drama', 'adventure'], ['prime'], 99, 89, 8.7, 325, 'Teenager Mark Grayson inherits superpowers from Earth’s mightiest hero—only to uncover a shocking truth about his father’s real legacy.'],
  [70796, 'series', 'The Marvelous Mrs. Maisel', 2017, 5, ['comedy', 'drama', 'history'], ['prime'], 90, 86, 8.7, 210, 'In late-1950s New York, a sharp-tongued housewife whose tidy life falls apart discovers an electrifying hidden gift for stand-up comedy.'],
  [63639, 'series', 'The Expanse', 2015, 6, ['sci-fi', 'drama', 'mystery', 'thriller'], ['prime'], 95, 92, 8.5, 240, 'Centuries in the future, a hardened detective and a rogue ship’s crew unravel a conspiracy threatening the fragile peace between Earth, Mars, and the Asteroid Belt.'],
  [108978, 'series', 'Reacher', 2022, 3, ['action', 'crime', 'thriller', 'drama'], ['prime'], 96, 87, 8.1, 345, 'When retired military police investigator Jack Reacher drifts into a small town and is framed for murder, he uncovers a deep-seated conspiracy.'],
  [157336, 'movie', 'Interstellar', 2014, 169, ['sci-fi', 'adventure', 'drama'], ['prime', 'paramount'], 73, 86, 8.7, 415, 'With Earth’s biosphere failing, a former NASA pilot leads a daring mission through a wormhole near Saturn to find a new habitable home for humanity.'],
  [502033, 'movie', 'Sound of Metal', 2019, 120, ['drama'], ['prime'], 97, 89, 7.7, 175, 'A heavy-metal drummer’s world unravels when he suddenly loses his hearing, forcing him to confront silence, identity, and acceptance in a deaf community.'],
  [416477, 'movie', 'The Big Sick', 2017, 120, ['comedy', 'romance', 'drama'], ['prime'], 98, 88, 7.5, 180, 'Pakistan-born comedian Kumail and grad student Emily fall hard for each other, until a cultural divide and a sudden medical crisis bring their worlds together.'],
  [334541, 'movie', 'Manchester by the Sea', 2016, 137, ['drama'], ['prime'], 96, 78, 7.8, 190, 'After his older brother dies unexpectedly, a solitary Boston janitor returns to his Massachusetts hometown to care for his teenage nephew and face his past.'],
  [530915, 'movie', '1917', 2019, 119, ['war', 'drama', 'action', 'history', 'thriller'], ['prime', 'peacock'], 88, 88, 8.2, 265, 'At the height of World War I, two young British soldiers race against time across enemy territory to deliver a message that could save 1,600 men.'],
  [1058694, 'movie', 'American Fiction', 2023, 117, ['comedy', 'drama'], ['prime'], 93, 96, 7.5, 205, 'Fed up with an establishment that profits from tired stereotypes, a frustrated novelist writes an outlandish satire under a pseudonym—and watches it become a sensation.'],
  [27205, 'movie', 'Inception', 2010, 148, ['action', 'sci-fi', 'thriller', 'adventure'], ['prime', 'max'], 87, 91, 8.8, 365, 'A skilled thief who extracts secrets from the subconscious during dreams is offered a chance at redemption if he can plant an idea instead.'],
  [1124, 'movie', 'The Prestige', 2006, 130, ['drama', 'mystery', 'thriller', 'sci-fi'], ['prime'], 77, 92, 8.5, 255, 'In 1890s London, two rival stage magicians escalate a bitter feud into an obsessive, dangerous quest to create the ultimate illusion.'],
  [840430, 'movie', 'The Holdovers', 2023, 133, ['comedy', 'drama'], ['prime', 'peacock'], 97, 92, 7.9, 230, 'A curmudgeonly prep-school teacher stuck on campus over Christmas break forms an unexpected bond with a sharp-witted troubled student and the head cook.'],

  // --- DISNEY+ ---
  [83867, 'series', 'Andor', 2022, 2, ['sci-fi', 'action', 'thriller', 'drama', 'adventure'], ['disney'], 96, 87, 8.5, 310, 'In an era of rising Imperial tyranny, cynical thief Cassian Andor is drawn onto the dangerous path that will forge a galaxy-wide rebellion.'],
  [82856, 'series', 'The Mandalorian', 2019, 3, ['sci-fi', 'action', 'adventure', 'fantasy'], ['disney'], 90, 78, 8.6, 335, 'A lone bounty hunter operating on the outer fringes of the galaxy takes an unexpected turn when he chooses to protect a mysterious Force-sensitive child.'],
  [82728, 'series', 'Bluey', 2018, 3, ['animation', 'family', 'comedy'], ['disney'], 98, 96, 9.3, 350, 'An inexhaustible six-year-old Blue Heeler pup turns everyday family life in Brisbane into endlessly imaginative, unexpectedly heartfelt adventures.'],
  [40075, 'series', 'Gravity Falls', 2012, 2, ['animation', 'mystery', 'comedy', 'adventure', 'family', 'fantasy'], ['disney', 'hulu'], 100, 95, 8.9, 220, 'Twin siblings sent to spend the summer with their scheming great-uncle in a sleepy Oregon town discover a hidden journal of bizarre supernatural mysteries.'],
  [85271, 'series', 'WandaVision', 2021, 1, ['sci-fi', 'mystery', 'drama', 'comedy', 'fantasy'], ['disney'], 92, 88, 7.9, 225, 'Living idealized suburban lives through shifting decades of classic television sitcoms, Wanda and Vision begin to suspect everything is not as it seems.'],
  [354912, 'movie', 'Coco', 2017, 105, ['animation', 'family', 'fantasy', 'adventure', 'comedy'], ['disney'], 97, 94, 8.4, 295, 'Aspiring young musician Miguel journeys into the vibrant Land of the Dead to unlock the real story behind his family’s generations-old ban on music.'],
  [10681, 'movie', 'WALL·E', 2008, 98, ['animation', 'sci-fi', 'family', 'romance', 'adventure'], ['disney'], 95, 90, 8.4, 260, 'After centuries of tidying a deserted Earth alone, a curious waste-collecting robot follows a sleek probe across space on a journey that decides humanity’s fate.'],
  [150540, 'movie', 'Inside Out', 2015, 95, ['animation', 'family', 'comedy', 'drama'], ['disney'], 98, 89, 8.1, 285, 'When eleven-year-old Riley moves to a new city, Joy and Sadness get lost in the labyrinth of her mind, leaving Anger, Fear, and Disgust at the controls.'],
  [508442, 'movie', 'Soul', 2020, 100, ['animation', 'comedy', 'drama', 'family', 'fantasy'], ['disney'], 95, 88, 8.0, 240, 'A middle-school band teacher who finally lands the jazz gig of his dreams finds his soul separated from his body and learns what truly makes life worth living.'],
  [2062, 'movie', 'Ratatouille', 2007, 111, ['animation', 'comedy', 'family', 'fantasy'], ['disney'], 96, 87, 8.1, 270, 'A Parisian rat with an extraordinary palate forms an unlikely kitchen alliance with a clumsy garbage boy at one of France’s finest restaurants.'],
  [9806, 'movie', 'The Incredibles', 2004, 115, ['animation', 'action', 'adventure', 'family', 'comedy'], ['disney'], 97, 75, 8.0, 255, 'Forced into quiet suburban retirement, a family of undercover superheroes is pulled back into action when a mysterious villain lures Mr. Incredible to a remote island.'],
  [299534, 'movie', 'Avengers: Endgame', 2019, 181, ['action', 'adventure', 'sci-fi', 'drama'], ['disney'], 94, 90, 8.4, 375, 'After Thanos’s devastating snap erases half of all life, the surviving Avengers assemble one last time to attempt an audacious gambit across time.'],
  [515042, 'movie', 'Free Solo', 2018, 100, ['documentary', 'adventure', 'thriller'], ['disney', 'hulu'], 98, 93, 8.1, 185, 'Follows rock climber Alex Honnold as he prepares for and attempts the first-ever rope-free ascent of Yosemite’s sheer 3,000-foot El Capitan granite wall.'],
  [798645, 'movie', 'Summer of Soul', 2021, 118, ['documentary', 'history'], ['disney', 'hulu'], 99, 97, 8.0, 155, 'Restores lost footage from the legendary 1969 Harlem Cultural Festival, celebrating Black history, music, and joy during a pivotal American summer.'],

  // --- HULU ---
  [136315, 'series', 'The Bear', 2022, 4, ['drama', 'comedy'], ['hulu'], 96, 84, 8.6, 370, 'A world-class fine-dining chef returns to Chicago to run his late brother’s chaotic sandwich shop, battling debt, grief, and kitchen pressure.'],
  [126308, 'series', 'Shōgun', 2024, 1, ['drama', 'history', 'war', 'adventure'], ['hulu', 'disney'], 99, 90, 8.7, 360, 'In feudal Japan at the dawn of a century-defining civil war, an English navigator washes ashore and becomes entangled in Lord Toranaga’s high-stakes political chess match.'],
  [107113, 'series', 'Only Murders in the Building', 2021, 4, ['comedy', 'mystery', 'crime'], ['hulu'], 97, 88, 8.1, 310, 'Three strangers living in a storied Upper West Side apartment building bond over true crime—and launch their own podcast when a neighbor dies under suspicious circumstances.'],
  [83631, 'series', 'What We Do in the Shadows', 2019, 6, ['comedy', 'fantasy', 'horror'], ['hulu'], 96, 89, 8.6, 250, 'A mockumentary crew follows four centuries-old vampire roommates trying to survive mundane Staten Island life, house chores, and supernatural politics.'],
  [65495, 'series', 'Atlanta', 2016, 4, ['comedy', 'drama'], ['hulu'], 98, 86, 8.6, 200, 'Two cousins navigate Atlanta’s surreal rap scene while juggling ambition, art, family, and the bizarre realities of modern American life.'],
  [121876, 'series', 'Reservation Dogs', 2021, 3, ['comedy', 'drama'], ['hulu'], 99, 88, 8.2, 180, 'Four Indigenous teenagers in rural Oklahoma hustle, scheme, and look out for one another while dreaming of leaving for California in honor of their late friend.'],
  [80752, 'series', 'Abbott Elementary', 2021, 4, ['comedy'], ['hulu', 'max'], 99, 84, 8.2, 260, 'A dedicated, endlessly resourceful group of teachers at an underfunded Philadelphia public school do everything they can to help their students thrive.'],
  [615656, 'movie', 'Palm Springs', 2020, 90, ['comedy', 'romance', 'sci-fi'], ['hulu'], 94, 89, 7.4, 215, 'Two reluctant wedding guests find themselves stuck reliving the same desert resort day over and over, forcing them to reckon with love and meaning.'],
  [766507, 'movie', 'Prey', 2022, 100, ['action', 'sci-fi', 'thriller', 'horror'], ['hulu'], 94, 74, 7.1, 245, 'Set in the Comanche Nation 300 years ago, a fierce young hunter protects her tribe against a highly evolved alien predator stalking the plains.'],
  [545609, 'movie', 'Portrait of a Lady on Fire', 2019, 122, ['drama', 'romance', 'history'], ['hulu'], 97, 92, 8.1, 185, 'On an isolated Breton island in the late 18th century, a painter is commissioned to secretly paint a reluctant noblewoman’s wedding portrait.'],
  [666277, 'movie', 'Past Lives', 2023, 106, ['drama', 'romance'], ['hulu', 'paramount'], 95, 84, 7.8, 220, 'Childhood sweethearts separated when one emigrates from South Korea reunite in New York twenty years later for one quiet, fateful week.'],
  [597208, 'movie', 'Anatomy of a Fall', 2023, 151, ['drama', 'thriller', 'mystery', 'crime'], ['hulu'], 96, 90, 7.7, 235, 'After a man plunges to his death from an alpine chalet, his novelist wife becomes the prime suspect in a gripping courtroom dissection of their marriage.'],
  [581734, 'movie', 'Nomadland', 2020, 108, ['drama'], ['hulu'], 93, 82, 7.3, 170, 'Following the economic collapse of a Nevada company town, a woman packs her van and sets out to explore life on the road as a modern-day nomad.'],
  [578, 'movie', 'Jaws', 1975, 124, ['thriller', 'adventure', 'horror'], ['hulu', 'peacock'], 97, 90, 8.1, 260, 'When a colossal great white shark terrorizes a summer beach town, a local sheriff, a marine biologist, and a grizzled fisherman set out to hunt it down.'],

  // --- APPLE TV+ ---
  [95396, 'series', 'Severance', 2022, 2, ['sci-fi', 'thriller', 'mystery', 'drama'], ['apple'], 96, 86, 8.7, 400, 'Employees at a mysterious biotechnology firm undergo a surgical procedure separating their work memories from their personal lives—until an unsettling truth leaks across the divide.'],
  [97546, 'series', 'Ted Lasso', 2020, 3, ['comedy', 'drama'], ['apple'], 90, 85, 8.8, 340, 'An endlessly optimistic American college football coach is hired to manage a struggling British soccer club despite knowing nothing about the sport.'],
  [95480, 'series', 'Slow Horses', 2022, 4, ['thriller', 'drama', 'crime', 'comedy'], ['apple'], 98, 92, 8.3, 295, 'A dysfunctional team of MI5 rejects banished to Slough House—led by the brilliantly abrasive Jackson Lamb—keeps stumbling into Britain’s biggest espionage crises.'],
  [125988, 'series', 'Silo', 2023, 2, ['sci-fi', 'drama', 'mystery', 'thriller'], ['apple'], 90, 79, 8.1, 315, 'In a ruined future where ten thousand survivors live inside a mile-deep underground silo, an engineer begins questioning the deadly rules meant to keep them safe.'],
  [113988, 'series', 'Shrinking', 2023, 2, ['comedy', 'drama'], ['apple'], 94, 88, 8.1, 275, 'A grieving therapist starts breaking every rule in the book by telling his clients bluntly what he thinks—sparking messy, hilarious breakthroughs for everyone, including himself.'],
  [87917, 'series', 'For All Mankind', 2019, 4, ['sci-fi', 'drama', 'history', 'adventure'], ['apple'], 92, 85, 8.1, 240, 'In an alternate history where the Soviet Union lands on the Moon first, the global space race never ends—pushing NASA astronauts across decades to Mars and beyond.'],
  [121690, 'series', 'Pachinko', 2022, 2, ['drama', 'history', 'romance'], ['apple'], 98, 86, 8.3, 195, 'Spanning four generations between Korea, Japan, and America, an intimate saga chronicles forbidden love, exile, resilience, and the quiet sacrifices of an immigrant family.'],
  [111110, 'series', 'Bad Sisters', 2022, 2, ['comedy', 'drama', 'thriller', 'mystery'], ['apple'], 93, 84, 8.3, 210, 'When the monstrous brother-in-law of five tight-knit Dublin sisters turns up dead, two desperate life-insurance investigators start poking into the family’s alibis.'],
  [776503, 'movie', 'CODA', 2021, 111, ['drama', 'comedy', 'family'], ['apple'], 94, 91, 8.0, 215, 'As the only hearing member of a deaf fishing family in Massachusetts, teenager Ruby is torn between keeping her family’s business afloat and pursuing her love of singing.'],
  [466420, 'movie', 'Killers of the Flower Moon', 2023, 206, ['crime', 'drama', 'history', 'thriller'], ['apple'], 93, 84, 7.6, 265, 'In 1920s Oklahoma, oil wealth brings sinister outsiders to the Osage Nation, sparking a devastating web of greed, betrayal, and systematic murder.'],
  [441130, 'movie', 'Wolfwalkers', 2020, 103, ['animation', 'fantasy', 'adventure', 'family'], ['apple'], 99, 93, 8.0, 180, 'In 17th-century Ireland, a young apprentice hunter befriends a free-spirited girl from a mythical tribe rumored to transform into wolves by night.'],
  [589754, 'movie', 'Cha Cha Real Smooth', 2022, 107, ['comedy', 'drama', 'romance'], ['apple'], 85, 83, 7.3, 165, 'Fresh out of college and stuck back home in New Jersey, a warmhearted bar mitzvah party starter forms a tender friendship with a young mother and her autistic daughter.'],
  [934433, 'movie', 'Still: A Michael J. Fox Movie', 2023, 95, ['documentary', 'drama'], ['apple'], 99, 96, 8.1, 150, 'Blending archival footage with candid interviews, Michael J. Fox recounts his meteoric 1980s stardom and his decades of humor and grace living with Parkinson’s disease.'],

  // --- PEACOCK ---
  [120089, 'series', 'Poker Face', 2023, 2, ['mystery', 'crime', 'comedy', 'thriller'], ['peacock'], 98, 82, 7.9, 245, 'Blessed with an uncanny ability to tell when anyone is lying, casino worker Charlie Cale hits the road in her Plymouth Barracuda and solves strange crimes at every stop.'],
  [2316, 'series', 'The Office', 2005, 9, ['comedy'], ['peacock'], 81, 90, 9.0, 390, 'A mockumentary crew captures the petty rivalries, awkward romances, and absurd daily routines of the employees at Dunder Mifflin’s Scranton paper branch.'],
  [8592, 'series', 'Parks and Recreation', 2009, 7, ['comedy'], ['peacock'], 93, 92, 8.6, 280, 'Relentlessly enthusiastic mid-level bureaucrat Leslie Knope rallies her quirky Indiana coworkers to turn an abandoned pit into a community park—and aim much higher.'],
  [48891, 'series', 'Brooklyn Nine-Nine', 2013, 8, ['comedy', 'crime'], ['peacock', 'netflix'], 95, 89, 8.4, 290, 'Immature yet brilliant detective Jake Peralta clashes with his deadpan new precinct captain while bonding with an endearing squad of NYPD misfits.'],
  [124834, 'series', 'The Day of the Jackal', 2024, 1, ['thriller', 'action', 'crime', 'drama'], ['peacock'], 85, 87, 8.2, 310, 'An unrivaled, chameleon-like lone assassin meets his match in a tenacious British intelligence officer who tracks him in a relentless cat-and-mouse chase across Europe.'],
  [202250, 'series', 'Traitors (US)', 2023, 3, ['mystery', 'thriller'], ['peacock'], 91, 80, 7.8, 220, 'Inside a remote Scottish Highland castle, celebrity contestants complete missions to build a prize pot while covertly hunting down the hidden traitors among them.'],
  [872585, 'movie', 'Oppenheimer', 2023, 180, ['drama', 'history', 'thriller'], ['peacock', 'prime'], 93, 91, 8.3, 410, 'Physicist J. Robert Oppenheimer leads the top-secret Manhattan Project to build the atomic bomb, forever altering history and haunting his own conscience.'],
  [329, 'movie', 'Jurassic Park', 1993, 127, ['adventure', 'sci-fi', 'thriller', 'action'], ['peacock'], 91, 91, 8.2, 315, 'A wealthy entrepreneur invites paleontologists to preview an island theme park populated with cloned dinosaurs—until a sabotage knocks out the security grid.'],
  [68726, 'movie', 'Pacific Rim', 2013, 131, ['action', 'sci-fi', 'adventure'], ['peacock', 'max'], 72, 77, 6.9, 200, 'As monstrous sea creatures rise from an interdimensional rift, humanity pilots towering two-mind-linked robots in a last stand for survival.'],
  [381284, 'movie', 'Hidden Figures', 2016, 127, ['drama', 'history'], ['disney', 'peacock'], 93, 93, 7.8, 230, 'The inspiring true story of three brilliant Black female mathematicians at NASA whose vital calculations propelled astronaut John Glenn into orbit.'],
  [502356, 'movie', 'The Super Mario Bros. Movie', 2023, 92, ['animation', 'adventure', 'comedy', 'family', 'fantasy'], ['peacock', 'netflix'], 59, 95, 7.0, 340, 'Brooklyn plumbers Mario and Luigi are transported through a mysterious pipe into the Mushroom Kingdom, where Mario teams up with Princess Peach to stop Bowser.'],
  [105, 'movie', 'Back to the Future', 1985, 116, ['adventure', 'comedy', 'sci-fi', 'family'], ['peacock', 'prime'], 93, 95, 8.5, 300, 'Teenager Marty McFly is accidentally sent thirty years into the past in a time-traveling DeLorean and must ensure his parents fall in love to save his own existence.'],
  [762504, 'movie', 'Nope', 2022, 130, ['horror', 'sci-fi', 'mystery', 'thriller'], ['peacock'], 83, 69, 6.8, 210, 'Siblings running a Hollywood horse ranch in a lonely California gulch attempt to capture unmistakable video proof of an uncanny presence hiding in the clouds.'],

  // --- PARAMOUNT+ ---
  [117488, 'series', 'Yellowjackets', 2021, 3, ['thriller', 'drama', 'mystery', 'horror'], ['paramount', 'netflix'], 93, 76, 7.8, 275, 'A wildly talented girls’ high school soccer team survives a plane crash deep in the remote northern wilderness—and carries dark secrets into adulthood twenty-five years later.'],
  [103516, 'series', 'Star Trek: Strange New Worlds', 2022, 3, ['sci-fi', 'adventure', 'action', 'drama'], ['paramount'], 98, 82, 8.3, 250, 'Captain Christopher Pike, Science Officer Spock, and Number One pilot the USS Enterprise on episodic voyages of wonder across uncharted corners of the galaxy.'],
  [157741, 'series', '1923', 2022, 2, ['drama', 'history', 'adventure'], ['paramount'], 90, 74, 8.3, 285, 'Facing historic drought, pandemic, Prohibition, and ruthless land barons, a new generation of the Dutton family fights to preserve their Montana ranch.'],
  [246, 'series', 'Avatar: The Last Airbender', 2005, 3, ['animation', 'action', 'adventure', 'fantasy', 'family'], ['paramount', 'netflix'], 100, 98, 9.3, 330, 'Awakening after a century frozen in ice, a young Airbender must master all four elements with his friends to end the Fire Nation’s brutal war.'],
  [86831, 'series', 'Evil', 2019, 4, ['horror', 'mystery', 'thriller', 'drama'], ['paramount'], 96, 84, 7.8, 215, 'A skeptical forensic psychologist joins a priest-in-training and a pragmatic contractor to investigate supposed miracles, demonic possessions, and haunting phenomena.'],
  [361743, 'movie', 'Top Gun: Maverick', 2022, 131, ['action', 'drama', 'adventure'], ['paramount', 'prime'], 96, 99, 8.2, 390, 'After more than thirty years as one of the Navy’s top aviators, Pete “Maverick” Mitchell returns to train a detachment of elite graduates for an impossible mission.'],
  [329865, 'movie', 'Arrival', 2016, 116, ['sci-fi', 'drama', 'mystery'], ['paramount', 'netflix'], 94, 82, 7.9, 270, 'When twelve colossal alien spacecraft touch down around the globe, a linguist is recruited to decipher their language before nervous nations trigger war.'],
  [447332, 'movie', 'A Quiet Place', 2018, 90, ['horror', 'sci-fi', 'thriller', 'drama'], ['paramount', 'prime'], 96, 83, 7.5, 255, 'In a post-apocalyptic world stalked by blind extraterrestrial predators that hunt by sound, a tight-knit family must live and raise their children in complete silence.'],
  [353081, 'movie', 'Mission: Impossible – Fallout', 2018, 147, ['action', 'adventure', 'thriller'], ['paramount', 'prime'], 98, 88, 7.7, 265, 'When a mission to recover stolen plutonium goes sideways, Ethan Hunt and his IMF team race against time while tracked by a relentless CIA assassin.'],
  [37165, 'movie', 'The Truman Show', 1998, 103, ['comedy', 'drama', 'sci-fi'], ['paramount', 'prime'], 94, 89, 8.2, 285, 'An unsuspecting insurance salesman begins noticing cracks in his idyllic coastal town—unaware his entire life has been broadcast 24/7 as the world’s biggest reality show.'],
  [13, 'movie', 'Forrest Gump', 1994, 142, ['drama', 'comedy', 'romance', 'history'], ['paramount', 'prime'], 75, 95, 8.8, 330, 'Through kindness, grit, and serendipity, a big-hearted Alabama man unwittingly crosses paths with defining moments of late-20th-century American history.'],
  [6977, 'movie', 'No Country for Old Men', 2007, 122, ['crime', 'thriller', 'drama'], ['paramount', 'max'], 93, 86, 8.2, 250, 'A Texas hunter stumbles upon a suitcase full of drug money in the desert, setting off a chilling pursuit by an unstoppable, coin-flipping hitman.'],
  [493529, 'movie', 'Dungeons & Dragons: Honor Among Thieves', 2023, 134, ['adventure', 'fantasy', 'comedy', 'action'], ['paramount', 'prime'], 91, 93, 7.2, 240, 'A charming bard and a band of unlikely misfits pull off an epic heist to retrieve a lost relic, only to stumble into a far deadlier plot.'],
  [118340, 'movie', 'Guardians of the Galaxy', 2014, 121, ['action', 'sci-fi', 'adventure', 'comedy'], ['disney'], 92, 92, 8.0, 295, 'A brash space outlaw bands together with four eccentric intergalactic misfits to keep a mysterious orb out of a fanatical warlord’s hands.'],

  // --- EXTRA CROSS-GENRE + DOCUMENTARY + ROMANCE + UNRATED EDGE CASES ---
  [313369, 'movie', 'La La Land', 2016, 128, ['romance', 'drama', 'comedy'], ['netflix', 'hulu'], 91, 81, 8.0, 265, 'In Los Angeles, an aspiring actress and a devoted jazz pianist fall deeply in love while trying to reconcile their soaring artistic dreams with reality.'],
  [120467, 'movie', 'The Grand Budapest Hotel', 2014, 100, ['comedy', 'drama', 'adventure', 'crime'], ['hulu', 'disney'], 92, 86, 8.1, 245, 'At a famous European ski resort between the wars, a suave hotel concierge and his loyal lobby boy become embroiled in the theft of a priceless Renaissance painting.'],
  [490132, 'movie', 'Green Book', 2018, 130, ['drama', 'comedy', 'history'], ['prime', 'netflix'], 77, 91, 8.2, 235, 'In 1962, a working-class Bronx bouncer is hired to drive an acclaimed Black classical pianist on a concert tour through the segregated American South.'],
  [522931, 'movie', 'My Octopus Teacher', 2020, 85, ['documentary', 'family'], ['netflix'], 93, 91, 8.1, 170, 'A burnt-out filmmaker free-diving in a chilly South African kelp forest forms an extraordinary year-long bond with a remarkably clever wild octopus.'],
  [424, 'movie', 'Schindler’s List', 1993, 195, ['drama', 'history', 'war'], ['peacock', 'prime'], 98, 97, 9.0, 275, 'In German-occupied Poland during World War II, industrialist Oskar Schindler gradually becomes driven to save his Jewish workforce from the Holocaust.'],
  [857, 'movie', 'Saving Private Ryan', 1998, 169, ['war', 'drama', 'action', 'history'], ['paramount', 'prime'], 94, 95, 8.6, 280, 'Following the Normandy landings, a squad of US Army Rangers ventures deep behind enemy lines to locate and bring home a paratrooper whose brothers were killed in action.'],
  [372058, 'movie', 'Your Name.', 2016, 106, ['animation', 'romance', 'drama', 'fantasy'], ['hulu', 'prime'], 98, 94, 8.4, 240, 'Two teenagers living worlds apart in Tokyo and rural Japan mysteriously begin swapping bodies in their dreams—and race to meet before disaster strikes.'],
  [550, 'movie', 'Fight Club', 1999, 139, ['drama', 'thriller'], ['hulu'], 80, 96, 8.8, 305, 'An insomniac office worker and a charismatic soap maker form an underground fight club that spirals into something far more anarchic.'],
  // Titles with missing Critic or Audience RT scores so users can test the "Include unrated" toggle
  [219246, 'series', 'When Life Gives You Tangerines', 2025, 1, ['drama', 'romance', 'history'], ['netflix'], null, 95, 8.9, 210, 'Across changing decades on Jeju Island, a spirited rebel and a steadfast, quiet partner weather poverty, loss, and quiet triumphs together.'],
  [247718, 'series', 'MobLand', 2025, 1, ['crime', 'drama', 'thriller'], ['paramount'], 78, null, 8.1, 225, 'Two rival London crime families clash as a loyal fixer races to protect his patrons when an escalating turf war threatens to consume everyone.'],
  [1290280, 'movie', 'The Gorge', 2025, 127, ['action', 'sci-fi', 'thriller', 'romance', 'horror'], ['apple'], 63, 76, 6.8, 290, 'Two elite operatives stationed in watchtowers on opposite sides of a classified chasm bond from afar while guarding an ancient secret lurking below.'],
  [250307, 'series', 'The Pitt', 2025, 1, ['drama'], ['max'], 95, 88, 8.9, 355, 'Every hour of a single grueling fifteen-hour shift inside a Pittsburgh emergency room unfolds in real time as frontline doctors juggle relentless trauma and hospital politics.'],
  [226637, 'series', 'Paradise', 2025, 1, ['thriller', 'mystery', 'sci-fi', 'drama'], ['hulu'], 82, 85, 8.0, 295, 'Inside a tranquil, tightly guarded community of the world’s most prominent figures, a shocking assassination triggers a Secret Service investigation that upends everything.'],
  [241554, 'series', 'The Studio', 2025, 1, ['comedy', 'drama'], ['apple'], 95, 79, 8.1, 280, 'Newly installed as head of a storied Hollywood movie studio, a cinephile executive frantically tries to keep artistic prestige alive amid corporate chaos and fragile egos.'],
  [255821, 'series', 'Uncharted Archives: Deep Sea', 2025, 1, ['documentary', 'adventure'], ['disney', 'peacock'], null, null, 7.9, 130, 'Marine biologists and deep-submersible pilots document newly discovered hydrothermal ecosystems miles beneath the Pacific Ocean floor.'],
];

// Latest aired season year for ongoing/returning TV series in the starter catalog
const SERIES_LATEST_YEAR = {
  'series-100088': 2025, // The Last of Us S2
  'series-111803': 2025, // The White Lotus S3
  'series-124364': 2025, // Hacks S4
  'series-60572': 2024, // True Detective S4
  'series-66732': 2025, // Stranger Things S5
  'series-94605': 2024, // Arcane S2
  'series-93405': 2025, // Squid Game S3
  'series-76479': 2024, // The Boys S4
  'series-106379': 2025, // Fallout S2
  'series-95557': 2025, // Invincible S3
  'series-108978': 2025, // Reacher S3
  'series-83867': 2025, // Andor S2
  'series-82856': 2023, // The Mandalorian S3
  'series-82728': 2024, // Bluey
  'series-136315': 2025, // The Bear S4
  'series-107113': 2024, // Only Murders in the Building S4
  'series-83631': 2024, // What We Do in the Shadows S6
  'series-80752': 2025, // Abbott Elementary S4
  'series-95396': 2025, // Severance S2
  'series-95480': 2024, // Slow Horses S4
  'series-125988': 2024, // Silo S2
  'series-113988': 2024, // Shrinking S2
  'series-121690': 2024, // Pachinko S2
  'series-111110': 2024, // Bad Sisters S2
  'series-120089': 2025, // Poker Face S2
  'series-202250': 2025, // Traitors (US) S3
  'series-117488': 2025, // Yellowjackets S3
  'series-103516': 2025, // Star Trek: Strange New Worlds S3
  'series-157741': 2025, // 1923 S2
  'series-86831': 2024, // Evil S4
};

async function main() {
  const seen = new Set();
  const titles = [];

  for (const row of RAW_TITLES) {
    const [
      tmdbId,
      type,
      title,
      year,
      duration,
      genres,
      services,
      criticScore,
      audienceScore,
      imdbScore,
      popularity,
      overview,
    ] = row;

    const id = `${type}-${tmdbId}`;
    if (seen.has(id)) {
      throw new Error(`Duplicate starter title id: ${id}`);
    }
    seen.add(id);

    titles.push({
      id,
      tmdbId,
      imdbId: null,
      type,
      title,
      year,
      latestYear: SERIES_LATEST_YEAR[id] ?? null,
      runtimeMinutes: type === 'movie' ? duration : null,
      seasons: type === 'series' ? duration : null,
      overview,
      genres,
      services,
      posterPath: null,
      criticScore,
      audienceScore,
      certifiedFresh: criticScore !== null && criticScore >= 85 && popularity >= 180,
      imdbScore,
      tmdbScore: imdbScore ? Number(Math.max(5.5, Math.min(9.4, imdbScore - 0.2)).toFixed(1)) : null,
      popularity,
    });
  }

  const payload = {
    version: 1,
    region: 'US',
    source: 'starter',
    generatedAt: new Date().toISOString(),
    services: ['netflix', 'prime', 'max', 'disney', 'hulu', 'apple', 'peacock', 'paramount'],
    titles,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Generated starter catalog with ${titles.length} titles at public/catalog.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
