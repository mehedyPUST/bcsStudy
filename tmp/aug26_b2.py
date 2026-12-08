import json

S2 = "English Language and Literature"

q_list = [
    {
        "id": 36,
        "section": S2,
        "question": "Who is the national poet of England?",
        "options": [
            "ক) Christopher Marlowe",
            "খ) William Shakespeare",
            "গ) John Milton",
            "ঘ) Francis Bacon"
        ],
        "correct": "খ) William Shakespeare",
        "explanation": (
            "William Shakespeare (1564-1616):\n"
            "- Born: 23rd April, 1564. Stratford-upon-Avon England. (Baptized)\n"
            "- Shakespeare wrote in 16th Century.\n"
            "- The greatest English Dramatist, famous for the objective presentation of his deep knowledge about human psychology.\n"
            "- He is also called the poet of human nature. Dr. Samuel Johnson gave him this name.\n"
            "- He is often called the Bard of Avon.\n"
            "- William Shakespeare is considered as the National Poet of England.\n"
            "- He was an English poet, dramatist, and actor often called the English national poet and considered by many to be the greatest dramatist of all time.\n"
            "Personal Life:\n"
            "- Shakespeare married Anne Hathaway.\n"
            "- Anne was eight years older than Shakespeare. and the couple had three children.\n"
            "- He was only 18, when he married Anne.\n"
            "Source: Shakespear.com and Britannica.com"
        )
    },
    {
        "id": 37,
        "section": S2,
        "question": "The Faerie Queene, one of the great long poems in the English language, written in the ______ by Edmund Spenser.",
        "options": [
            "ক) 15th century",
            "খ) 16th century",
            "গ) 17th century",
            "ঘ) 18th century"
        ],
        "correct": "খ) 16th century",
        "explanation": (
            "The Faerie Queene, one of the great long poems in the English language, written in the 16th century by Edmund Spenser.\n"
            "As originally conceived, the poem was to have been a religious-moral-political allegory in 12 books, each consisting of the adventures of a knight representing a particular moral virtue; Book I, for example, recounts the legend of the Red Cross Knight, or Holiness.\n"
            "The knights serve the Faerie Queene, who represents Glory and Queen Elizabeth I.\n"
            "Edmund Spenser is called the poet of poets.\n"
            "His famous sonnet collection is Amoretti.\n"
            "Other works:\n"
            "- The Faerie Queen (Epic), The Shepherds Calendar, The Ruins of Time etc.\n"
            "Source: Britannica.com"
        )
    },
    {
        "id": 38,
        "section": S2,
        "question": "'Mosca' character is found in the play -",
        "options": [
            "ক) Volpone",
            "খ) Othello",
            "গ) The Rape of the Lock",
            "ঘ) The Silent Woman"
        ],
        "correct": "ক) Volpone",
        "explanation": (
            "Ben Jonson (1572-1637):\n"
            "English Stuart dramatist, lyric poet, and literary critic.\n"
            "Volpone (1605) is a famous play written by Ben Jonson.\n"
            "Its important character are\n"
            "- Volpone, Mosca, Celia, Bonario, Corvino.\n"
            "His other major plays are-\n"
            "- Every Man in His Humour (1598), The Silent Woman (1609), The Alchemist (1610), Bartholomew Fair (1614).\n"
            "Source: Encyclopedia Britannica."
        )
    },
    {
        "id": 39,
        "section": S2,
        "question": "Who translated Homer’s “Iliad” and “Odyssey” into English?",
        "options": [
            "ক) Thomas Moore",
            "খ) Richard Hooker",
            "গ) George Chapman",
            "ঘ) John Webster"
        ],
        "correct": "গ) George Chapman",
        "explanation": (
            "George Chapman translated Homer’s “Iliad” and “Odyssey” into English.\n"
            "The first book of his translation of the Iliad appeared in 1598. It was completed in 1611, and his version of the Odyssey appeared in 1616. Chapman’s Homer contains passages of great power and beauty and inspired the sonnet of John Keats “On First Looking into Chapman’s Homer” (1815).\n"
            "Source: Encyclopaedia Britannica"
        )
    },
    {
        "id": 40,
        "section": S2,
        "question": "Who was The Greatest Cavalier poet?",
        "options": [
            "ক) Thomas Norton",
            "খ) Nicholas Udall",
            "গ) Henry Vaughan",
            "ঘ) Robert Herrick"
        ],
        "correct": "ঘ) Robert Herrick",
        "explanation": (
            "The Greatest Cavalier poet is Robert Herrick.\n"
            "He is a famous poet of the Caroline Period.\n"
            "His famous poems are-\n"
            "- To Daffodils, Delight in Disorder, The Night Piece of Julia, The Slitany to the Holy Spirit.\n"
            "* Cavalier poet, any of a group of English gentlemen poets, called Cavaliers because of their loyalty to Charles I (1625–49) during the English Civil Wars, as opposed to Roundheads, who supported Parliament. They were also cavaliers in their style of life and counted the writing of polished and elegant lyrics as only one of their many accomplishments as soldiers, courtiers, gallants, and wits.\n"
            "The term embraces to -\n"
            "- Richard Lovelace, Thomas Carew, Sir John Suckling, Edmund Waller, and Robert Herrick.\n"
            "[Source: An ABC of English Literature, Dr. M Mofizar Rahman and Britannica]"
        )
    },
    {
        "id": 41,
        "section": S2,
        "question": "\"For love, all love of other sights control \nAnd make a little room an everywhere.\" - these lines are by -",
        "options": [
            "ক) John Donne",
            "খ) Jane Austen",
            "গ) Lord Alfred Tennyson",
            "ঘ) Andrew Marvell"
        ],
        "correct": "ক) John Donne",
        "explanation": (
            "These lines are taken from the poem 'The Good-Morrow' written by 'John Donne'.\n"
            "John Donne is the founder of the metaphysical school of poetry.\n"
            "Some of his famous poems are:\n"
            "- The Good Morrow, The Canonization, A Valediction: Forbidding Mourning, The Sun Rising, The Apparition, The Flea\n"
            "The Good-Morrow (By John Donne):\n"
            "\"For love, all love of other sights controls,\n"
            "And makes one little room an everywhere.\"\n"
            "In this three-stanza metaphysical love poem, the speaker contrasts youthful country pleasures with the spiritual awakening of true love, declaring that their shared devotion turns one small room into a complete world and creates two perfect hemispheres without decay.\n"
            "Source: Britannica & Poetry Foundation"
        )
    },
    {
        "id": 42,
        "section": S2,
        "question": "Which one is not a feature of the Romantic Period?",
        "options": [
            "ক) Lyric poetry dominates.",
            "খ) Objective poetry replaces Subjective poetry.",
            "গ) It values the common 'natural' man.",
            "ঘ) Myth reflects rebellious views against oppression, restraints, and controls."
        ],
        "correct": "খ) Objective poetry replaces Subjective poetry.",
        "explanation": (
            "The Romantic Period (1798 - 1832):\n"
            "Some literary feature of this Age -\n"
            "- Creative enthusiasm reached almost the level of the Elizabethan creative force.\n"
            "- Subjective poetry replaces the objective poetry of the neoclassical period.\n"
            "- It values the common 'natural' man and rejects artificial urban life as the subject of poetry.\n"
            "- Lyric poetry dominates.\n"
            "- Myth reflects rebellious views against oppression, restraints, and controls.\n"
            "Source: Britannica and An ABC of English Literature, Dr M Mofizar Rahman"
        )
    },
    {
        "id": 43,
        "section": S2,
        "question": "In Shakespeare's Macbeth, King Duncan was the king of -",
        "options": ["ক) Denmark", "খ) Ireland", "গ) Scotland", "ঘ) England"],
        "correct": "গ) Scotland",
        "explanation": (
            "Macbeth, tragedy in five acts by William Shakespeare, written sometime in 1606–07 and published in the First Folio of 1623 from a playbook or a transcript of one.\n"
            "- Some portions of the original text are corrupted or missing from the published edition.\n"
            "- The play is the shortest of Shakespeare’s tragedies, without diversions or subplots.\n"
            "Story:\n"
            "- Macbeth and Banquo, who are generals serving King Duncan of Scotland, meet the Weird Sisters, three witches who prophesy that Macbeth will become thane of Cawdor, then king, and that Banquo will beget kings.\n"
            "- Three witches tell the Scottish general Macbeth that he will be King of Scotland.\n"
            "- Encouraged by his wife, Macbeth kills the king, becomes the new king, and kills more people out of paranoia.\n"
            "- Civil war erupts to overthrow Macbeth, resulting in more death.\n"
            "William Shakespeare's comedy:\n"
            "- Measure for Measure (Dark Comedy), As You like It, The Winter's Tales etc\n"
            "William Shakespeare famous tragedies are:\n"
            "- Romeo and Juliet, Julius Caesar, Othello, King Lear etc\n"
            "Source: Britannica and Shakespere.org"
        )
    },
    {
        "id": 44,
        "section": S2,
        "question": "\"Childhood shows the man as morning shows the day.\" - this quotation is by -",
        "options": ["ক) John Dryden", "খ) John Milton", "গ) Alexander Pope", "ঘ) Lord Byron"],
        "correct": "খ) John Milton",
        "explanation": (
            "• John Milton is a great Master of verse in the puritan period.\n"
            "• He is an Epic poet in English literature.\n"
            "• His famous quotations:\n"
            "- 'Childhood shows the man as morning shows the day',\n"
            "- 'It is better to reign in hell than to serve in heaven',\n"
            "- 'Death is the golden key that opens the place of eternity'.\n"
            "Source: Oxford Dictionary of Quotation and Encyclopedia of Britannica."
        )
    },
    {
        "id": 45,
        "section": S2,
        "question": "'The Borderers' is a/an -",
        "options": [
            "ক) poem by P.B. Shelley",
            "খ) novel by Jane Austen",
            "গ) play by William Wordsworth",
            "ঘ) Essay by Alexander Pope"
        ],
        "correct": "গ) play by William Wordsworth",
        "explanation": (
            "The only play of William Wordsworth is 'The Borderers'.\n"
            "The Borderers, a tragedy in five acts, was Wordsworth's first major work.\n"
            "William Wordsworth is an English poet whose ‘Lyrical Ballads’ (1798), written with Samuel Taylor Coleridge, helped launch the English Romantic movement.\n"
            "Famous poems of Wordsworth:\n"
            "- The Solitary Reaper, Tintern Abbey, Rainbow, Lucy Poems, The Daffodils, Ode on immortality, The Excursion, Michael etc.\n"
            "[Source: Encyclopaedia Britannica]"
        )
    },
    {
        "id": 46,
        "section": S2,
        "question": "Who wrote the novel 'Top Secret'?",
        "options": ["ক) John Stuart Mill", "খ) J. K. Rawling", "গ) Maxim Gorky", "ঘ) Henry Fielding"],
        "correct": "ঘ) Henry Fielding",
        "explanation": (
            "• Henry Fielding regarded as 'Father of English Novel'.\n"
            "• His famous novels:\n"
            "- Tom Jones, Amelia, Joseph Andrews, Jonathan Wilde, Top Secret.\n"
            "• His famous plays:\n"
            "- Rape Upon Rape, The Temple Beau, The Tragedy of Tragedies, The Modern Husband.\n"
            "Source: An ABC of English Literature, Dr. M Mofizar Rahman and Encyclopedia of Britannica."
        )
    },
    {
        "id": 47,
        "section": S2,
        "question": "Using the phrase “left to pursue other interests” instead of “fired” is an example of -",
        "options": ["ক) Euphemism", "খ) Personification", "গ) Irony", "ঘ) Metaphor"],
        "correct": "ক) Euphemism",
        "explanation": (
            "Euphemism - a word or phrase used to avoid saying an unpleasant or offensive word.\n"
            "বাংলা অর্থ - সুভাষণ\n"
            "- \"Senior citizen\" is a euphemism for \"old person\".\n"
            "- The phrase “left to pursue other interests” is a euphemism for “fired.”\n"
            "Source: Cambridge Dictionary"
        )
    },
    {
        "id": 48,
        "section": S2,
        "question": "'Man of Destiny' is written by -",
        "options": ["ক) G.B. Shaw", "খ) O. Henry", "গ) H.G. Wells", "ঘ) George Orwell"],
        "correct": "ক) G.B. Shaw",
        "explanation": (
            "George Bernard Shaw was a modern dramatist, famous for his 'drama of ideas'.\n"
            "G B. Shaw’s famous plays:\n"
            "- Man and Superman, Candida, Arms and The Man, Man of Destiny, You Never Can Tell, The Devil's Discipline, The Doctor's Dilemma, Pygmalion, The Apple Cart, Caesar and Cleopatra etc.\n"
            "** 'Roads of Destiny' is a story collection by O. Henry.\n"
            "Source: Encyclopaedia Britannica."
        )
    },
    {
        "id": 49,
        "section": S2,
        "question": "'The Sun also Rises' is a novel written by -",
        "options": ["ক) John Donne", "খ) John Dryden", "গ) Ernest Hemingway", "ঘ) William Wordsworth"],
        "correct": "গ) Ernest Hemingway",
        "explanation": (
            "- Ernest Hemingway is an American novelist. He was awarded the Nobel prize in 1954 for literature.\n"
            "- The Sun Also Rises is a novel written by Ernest Hemingway, which was published in 1929.\n"
            "His other famous novels:\n"
            "- The Old Man and The Sea, Death in the Afternoon, The Sun Also Rises, For Whom the Bell Tolls, To Have and Have not etc.\n"
            "Source: Britannica.com"
        )
    },
    {
        "id": 50,
        "section": S2,
        "question": "find the odd man out.",
        "options": ["ক) Edgar Allan Poe", "খ) Toni Morison", "গ) Henry James", "ঘ) Alexander Dumas"],
        "correct": "ঘ) Alexander Dumas",
        "explanation": (
            "- Edgar Allan Poe, Toni Morison, Henry James are American Writers.\n"
            "- Alexander Dumas is French Writers.\n"
            "Source: Britannica"
        )
    },
    {
        "id": 51,
        "section": S2,
        "question": "They were so close to each other that they preferred death to separation. The underlined words are an example of -",
        "options": [
            "ক) Reciprocal Pronoun",
            "খ) Demonstrative Pronoun",
            "গ) Distributive Pronoun",
            "ঘ) Indefinite pronoun"
        ],
        "correct": "ক) Reciprocal Pronoun",
        "explanation": (
            "একে অপরকে বোঝানোর জন্য যে pronoun ব্যবহৃত হয় তা ই reciprocal pronoun.\n"
            "যেমন - each other, one another.\n"
            "দুইজনের মধ্যে পরস্পর ক্রিয়াশীল কাজ বুঝাতে each other এবং দুইয়ের অধিকজনের মধ্যে হলে one another ব্যবহৃত হয়।"
        )
    },
    {
        "id": 52,
        "section": S2,
        "question": "He was selected for the army during World War II despite his lack of eligibility to join the army. This is an example of -",
        "options": [
            "ক) Simple Sentence",
            "খ) Complex Sentence",
            "গ) Compound sentence",
            "ঘ) Imperative Sentence"
        ],
        "correct": "ক) Simple Sentence",
        "explanation": (
            "যে sentence-এ একটি মাত্র Clause থাকে এবং একটি মাত্র subject এবং finite verb থাকে তাকে simple sentence বলে।\n"
            "আলোচ্য বাক্যে একটিই clause আছে, আর 'despite his lack of eligibility to join the army' clause নয় এটি একটি phrase.\n"
            "উক্ত বাক্যে একটি মাত্র subject (he) এবং একটি মাত্র finite verb (was selected) রয়েছে।\n"
            "অতএব, বাক্যটি একটি simple sentence."
        )
    },
    {
        "id": 53,
        "section": S2,
        "question": "What kind of noun is 'Cattle'?",
        "options": ["ক) Proper noun", "খ) Common noun", "গ) Collective noun", "ঘ) Material Noun"],
        "correct": "গ) Collective noun",
        "explanation": (
            "A collective noun is a noun that names a group of people or things.\n"
            "Cattle: a group of animals that includes cows, buffalo, and bison, that are often kept for their milk or meat.\n"
            "Source: Oxford and Merriam Webster Dictionary"
        )
    },
    {
        "id": 54,
        "section": S2,
        "question": "Hasan has read most of the ____ of Shakespeare.",
        "options": ["ক) poem", "খ) play", "গ) drama", "ঘ) works"],
        "correct": "ঘ) works",
        "explanation": (
            "‘Most of' (অধিকাংশ) এর পরের Noun/ Pronoun - Plural হয়ে থাকে।\n"
            "এখানে Works ছাড়া বাকি শব্দগুলো Singular.\n"
            "তাই সঠিক উত্তর ঘ) works."
        )
    },
    {
        "id": 55,
        "section": S2,
        "question": "The masculine gender of ewe is –",
        "options": ["ক) Drone", "খ) Ram", "গ) Bull", "ঘ) Drake"],
        "correct": "খ) Ram",
        "explanation": (
            "Ewe - ভেড়ি।\n"
            "Ram = পুরুষ মেষ; ভেড়া।\n"
            "Drone = পুরুষ মৌমাছি।\n"
            "Bull = ষাঁড়।\n"
            "Drake = পুরুষ পাতিহাঁস।\n"
            "Source: Accessible Dictionary by Bangla Academy"
        )
    },
    {
        "id": 56,
        "section": S2,
        "question": "Which word is synonymous with 'Aesthetic'?",
        "options": ["ক) Restraint", "খ) Apathy", "গ) Hideous", "ঘ) Elegant"],
        "correct": "ঘ) Elegant",
        "explanation": (
            "Aesthetic (adjective)\n"
            "English Meaning: Relating to the enjoyment or study of beauty, or showing great beauty.\n"
            "Bangla Meaning: নান্দনিক; কান্ত; সৌন্দর্যতাত্ত্বিক: aesthetic standards.\n"
            "Synonyms: Decorative (আলংকারিক), Elegant (রুচিশীল; অভিজাত), Lovely (সুন্দর; আকর্ষণীয়).\n"
            "Antonyms: Hideous (অতি কুৎসিত; কদাকার), Ugly (কুৎসিত; বিশ্রী), Unbeautiful (সৌন্দর্য ছাড়া).\n"
            "Restraint - সংযতকরণ।\n"
            "Apathy - উদাসীনতা বা অনীহা।\n"
            "Source: Live MCQ Lecture"
        )
    },
    {
        "id": 57,
        "section": S2,
        "question": "Choose the antonym of the word 'Precarious'.",
        "options": ["ক) Safe", "খ) Risky", "গ) Unreliable", "ঘ) Insecure"],
        "correct": "ক) Safe",
        "explanation": (
            "Precarious (adjective)\n"
            "English Meaning: In danger because not firmly fixed; likely to fall or suffer harm.\n"
            "Bangla Meaning: (আনুষ্ঠানিক) অনিশ্চিত; আশঙ্কাজনক; দৈবাধীন: make a precarious living as a freelance.\n"
            "Synonyms: Insecure (আত্মবিশ্বাসহীন), Unreliable (অনির্ভরযোগ্য), Risky (ঝুঁকিপূর্ণ).\n"
            "Antonyms: Safe (নিরাপদ), Secure (উদ্বেগমুক্ত; নিঃশঙ্ক).\n"
            "Source: Live MCQ Lecture"
        )
    },
    {
        "id": 58,
        "section": S2,
        "question": "The word 'Refractory' means -",
        "options": [
            "ক) Behaving with rough and bad-manner.",
            "খ) Keep a record of.",
            "গ) Difficult to control.",
            "ঘ) To criticize or find fault with someone."
        ],
        "correct": "গ) Difficult to control.",
        "explanation": (
            "Refractory (adjective)\n"
            "English Meaning: Difficult to control; unwilling to obey.\n"
            "Bangla Meaning:\n"
            "(১) একগুঁয়ে; অবাধ্য: as refractory as a mule; (রোগব্যাধি) দুশ্চিকিৎস্য; দুরারোগ্য।\n"
            "(২) (পদার্থ, বিশেষত ধাতু) গলানো বা শিল্পের উপকরণরূপে ব্যবহার করতে দুরূহ এমন; দুর্গল; অবশ্য।\n"
            "Synonyms: Stubborn (একগুঁয়ে; জেদি), Disobedient (অবাধ্য), Unmanageable (নিয়ন্ত্রণের অযোগ্য).\n"
            "Antonyms: Obedient (আজ্ঞানুবর্তী; বাধ্য), Manageable (নিয়ন্ত্রণসাধ্য; ব্যবস্থা করা যায় এমন).\n"
            "Other Forms:\n"
            "- Refractory (noun)\n"
            "- Refractorily (adverb)\n"
            "- Refractoriness (noun)\n"
            "Source: Live MCQ Lecture"
        )
    },
    {
        "id": 59,
        "section": S2,
        "question": "The phrase 'be on at somebody' means -",
        "options": [
            "ক) Make someone conceited.",
            "খ) Grumble at someone.",
            "গ) To have a good relationship with someone.",
            "ঘ) To take a criminal to the police."
        ],
        "correct": "খ) Grumble at someone.",
        "explanation": (
            "Be on at somebody\n"
            "English Meaning: nag or grumble at someone.\n"
            "Bangla Meaning: কোনোকিছু নিয়ে ক্রমাগত কথা শুনানো / (কোনোকিছু নিয়ে) কাউকে ক্রমাগত জ্বালাতন করা\n"
            "Ex. Sentence: She's been on at me to get my hair cut.\n"
            "Bangla Meaning: আমাকে চুল কাটানোর জন্য সে বিরক্ত করছে।\n"
            "Source: Live MCQ Lecture"
        )
    },
    {
        "id": 60,
        "section": S2,
        "question": "After sweetmeat comes the _________.",
        "options": ["ক) bitter melon", "খ) sour sauce", "গ) neem juice", "ঘ) salty food"],
        "correct": "খ) sour sauce",
        "explanation": (
            "After sweetmeat comes the sour sauce.\n"
            "এটি একটি প্রবাদ বাক্য।\n"
            "এর বাংলা অর্থ - যত হাসি তত কান্না, বলে গেছে রাম শর্মা।\n"
            "Source: Live MCQ Lecture"
        )
    },
    {
        "id": 61,
        "section": S2,
        "question": "He left the village to earn more money. What type of phrase is the underlined one?",
        "options": [
            "ক) Noun phrase",
            "খ) Adjective phrase",
            "গ) Adverbial phrase",
            "ঘ) Participle phrase"
        ],
        "correct": "গ) Adverbial phrase",
        "explanation": (
            "এখানে underlined phrase টি Left – Verb এর উদ্দেশ্য বুঝানোর কারণে এটি Adverb Phrase of Purpose হয়েছে।"
        )
    },
    {
        "id": 62,
        "section": S2,
        "question": "Twenty miles _____ a long distance to walk. Fill in the gap with appropriate verb.",
        "options": ["ক) is", "খ) has", "গ) are", "ঘ) have"],
        "correct": "ক) is",
        "explanation": (
            "সময়, দূরত্ব, বয়স একটি সমষ্টি হিসেবে ব্যবহৃত হলে সেটা Singular হয়।\n"
            "তাই শূন্যস্থানে singular verb হিসেবে is বসবে।"
        )
    },
    {
        "id": 63,
        "section": S2,
        "question": "As the sun _____, I decided to go out.",
        "options": ["ক) has shone", "খ) shine", "গ) shines", "ঘ) was shining"],
        "correct": "ঘ) was shining",
        "explanation": (
            "Main clause টি past tense এ থাকলে subordinate clause টি অবশ্যই past tense হবে।\n"
            "এখানে যেহেতু main clause (I decided to go out) past form এ রয়েছে তাই subordinate clause এর শূন্যস্থানে was shining হবে।"
        )
    },
    {
        "id": 64,
        "section": S2,
        "question": "Choose the correct sentence:",
        "options": [
            "ক) You prevent me to doing that.",
            "খ) You prevent me to do that.",
            "গ) You prevent me from doing that.",
            "ঘ) You prevent me from do that."
        ],
        "correct": "গ) You prevent me from doing that.",
        "explanation": (
            "Prohibit, desist, refrain, abstain, exempt, debar, hinder, prevent ইত্যাদি verb এর পরে from + gerund (verb + ing) ব্যবহৃত হয়।\n"
            "যেমন:\n"
            "- The teacher prohibited me from going out.\n"
            "- You prevent/debar/hinder/desist me from doing that.\n"
            "- They exempted the boy from paying the fine.\n"
            "- They should refrain from going there."
        )
    },
    {
        "id": 65,
        "section": S2,
        "question": "If you do not obey my order, I will punish you. (Make it simple)",
        "options": [
            "ক) By not obeying my order, I will punish you.",
            "খ) In case of not obeying my order, I will punish you.",
            "গ) In case of your not obeying my order, I will punish you.",
            "ঘ) Because of your obeying my order, I will punish you."
        ],
        "correct": "গ) In case of your not obeying my order, I will punish you.",
        "explanation": (
            "Complex Sentence এ If থাকলে Simple Sentence এ সাধারণত by বসে, তবে সেটা তখনই হয় যখন উভয় Clause এ Subject একই থাকে।\n"
            "Clause দুটিতে Subject ভিন্ন হলে in case of + Subject এর Possessive Form + Verb+ing বসে।\n"
            "সে অনুসারে Correct simple form: গ) In case of your not obeying my order, I will punish you."
        )
    },
    {
        "id": 66,
        "section": S2,
        "question": "Choose the correct spelling:",
        "options": [
            "ক) Supercilious",
            "খ) Supercelious",
            "গ) Supercileous",
            "ঘ) Supercilleous"
        ],
        "correct": "ক) Supercilious",
        "explanation": (
            "Supercilious (adjective)\n"
            "English Meaning: behaving as if you are better than other people, and that their opinions, beliefs, or ideas are not important.\n"
            "Bangla Meaning: উন্নাসিক।\n"
            "Source: Cambridge Dictionary and Accessible Dictionary."
        )
    },
    {
        "id": 67,
        "section": S2,
        "question": "How many parts are there in a paragraph?",
        "options": ["ক) one", "খ) two", "গ) three", "ঘ) four"],
        "correct": "গ) three",
        "explanation": (
            "There are three parts in a paragraph. These are -\n"
            "1. Topic sentence, 2. Body and 3. Concluding remarks\n"
            "N.B - A paragraph deals with one theme."
        )
    },
    {
        "id": 68,
        "section": S2,
        "question": "You cannot be a rich man if you do not work hard. What type of clause is the underlined one?",
        "options": [
            "ক) Noun clause",
            "খ) Adjective clause",
            "গ) Adverbial clause",
            "ঘ) Independent clause"
        ],
        "correct": "ঘ) Independent clause",
        "explanation": (
            "যে সকল clause তাদের অর্থ প্রকাশের জন্য অন্য কোনো clause এর উপর নির্ভরশীল নয় তাদের principal clause বলে।\n"
            "আধুনিক English Grammar এ Simple sentence কেও clause বলা হয়। Simple sentence গুলো সর্বদাই principal clause হয়ে থাকে।\n"
            "Principal clause কে আবার Main clause বা Independent clause ও বলা হয়।\n"
            "You cannot be a rich man, নিজে নিজে স্বয়ংসম্পূর্ণ বাক্য গঠন করতে সক্ষম, তাই এটি Independent clause."
        )
    },
    {
        "id": 69,
        "section": S2,
        "question": "Choose the correct comparative form of the sentence:\n‘Very few employees are as sincere as Parimal.'",
        "options": [
            "ক) Parimal is one of the most sincere employees.",
            "খ) Parimal is more sincere than most other employees.",
            "গ) Parimal is really sincere like other employees.",
            "ঘ) Parimal is as sincere as other employees."
        ],
        "correct": "খ) Parimal is more sincere than most other employees.",
        "explanation": (
            "Very few যুক্ত Positive Degree কে Comparative Degree-তে পরিণত করার নিয়ম:-\n"
            "Structure: প্রদত্ত Sentence-এর শেষের Subject + Verb + Positive Degree এর Comparative form + than most other + very few-এর পর থেকে verb-এর পূর্ব পর্যন্ত অংশ।\n"
            "Example :\n"
            "Positive: Very few metals are as costly as gold.\n"
            "Comp: Gold is costlier than most other metals.\n"
            "অনুরূপভাবে,\n"
            "Positive: Very few employees are as sincere as Parimal.\n"
            "Comp: Parimal is more sincere than most other employees."
        )
    },
    {
        "id": 70,
        "section": S2,
        "question": "What did the man invent? (Passive)",
        "options": [
            "ক) What was done by the man to invent?",
            "খ) By what was the man invented?",
            "গ) What is invented by the man?",
            "ঘ) What was invented by the man?"
        ],
        "correct": "ঘ) What was invented by the man?",
        "explanation": (
            "এখানে What - Object, এবং the man – Subject.\n"
            "Passive এ Subject হলে What - What ই থাকবে।\n"
            "did এর পরিবর্তে Number Person অনুযায়ী was/ were বসবে + Verb এর Past Participle বসবে + by + Object বসবে।\n"
            "সে আনুসারে সঠিক passive form হচ্ছে - What was invented by the man?"
        )
    }
]

with open('/tmp/aug26_b2.json', 'w', encoding='utf-8') as f:
    json.dump(q_list, f, ensure_ascii=False, indent=2)
print("Saved b2:", len(q_list))
