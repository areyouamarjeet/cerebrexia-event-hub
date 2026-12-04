// Event guidelines copied from cerebrexiaigims.com, keyed by event title.
export type GuidelineBlock =
  | { type: "h" | "p" | "tag"; text: string }
  | { type: "ul" | "ol"; items: string[] };

export const guidelines: Record<string, { blocks: GuidelineBlock[] }> = {
 "Suture Workshop": {
  "blocks": [
   {
    "type": "p",
    "text": "Suture Workshop, presented by CEREBREXIA ’26 at IGIMS, Patna, is a hands-on clinical skills workshop designed to introduce participants to the fundamentals of suturing. The workshop aims to provide an opportunity to learn essential suturing techniques, practise under guidance, and develop precision, confidence, and practical skills crucial for surgical procedures."
   },
   {
    "type": "tag",
    "text": "Learn, Practice, Perfect! Join us to take your first step towards mastering an essential surgical skill."
   }
  ]
 },
 "Preclinical Quiz": {
  "blocks": [
   {
    "type": "h",
    "text": "Eligibility"
   },
   {
    "type": "ul",
    "items": [
     "Students of 2021, 2022, 2023 and 2024 batches are eligible to participate.",
     "Follow @igimsfest and @medminds.hub on Instagram to be eligible to participate.",
     "Each team can have a maximum of 2 members (intra/inter batch).",
     "Lone wolves are also welcome.",
     "No limit on no. of teams from any college."
    ]
   },
   {
    "type": "h",
    "text": "Registration Fee"
   },
   {
    "type": "p",
    "text": "50 rupees"
   },
   {
    "type": "h",
    "text": "Pattern of Questions"
   },
   {
    "type": "p",
    "text": "A variety of questions which will test your thinking, memory & understanding:"
   },
   {
    "type": "ul",
    "items": [
     "MCQ",
     "Connect Questions",
     "Fill in the blanks",
     "Image based",
     "Match the following"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals and certificates for all three winners! Along with these -"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   }
  ]
 },
 "Paraclinical Quiz": {
  "blocks": [
   {
    "type": "h",
    "text": "Eligibility"
   },
   {
    "type": "ul",
    "items": [
     "Students of 2021, 2022 and 2023 batches are eligible to participate.",
     "Follow @igimsfest and @medminds.hub on Instagram to be eligible to participate.",
     "Each team can have a maximum of 2 members (intra/inter batch).",
     "Lone wolves are also welcome.",
     "No limit on no. of teams from any college."
    ]
   },
   {
    "type": "h",
    "text": "Registration Fee"
   },
   {
    "type": "p",
    "text": "50 rupees"
   },
   {
    "type": "h",
    "text": "Pattern of Questions"
   },
   {
    "type": "p",
    "text": "A variety of questions which will test your thinking, memory & understanding:"
   },
   {
    "type": "ul",
    "items": [
     "MCQ",
     "Connect Questions",
     "Fill in the blanks",
     "Image based",
     "Match the following"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals and certificates for all three winners! Along with these -"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   }
  ]
 },
 "Agora (Debate)": {
  "blocks": [
   {
    "type": "h",
    "text": "Eligibility"
   },
   {
    "type": "ul",
    "items": [
     "Students of 2024 and 2025 batches are eligible to participate.",
     "Follow @igimsfest and @medminds.hub on Instagram to be eligible to participate.",
     "Each team can have a maximum of 2 members (intra/inter batch).",
     "Lone wolves are also welcome.",
     "No limit on no. of teams from any college."
    ]
   },
   {
    "type": "h",
    "text": "Registration Fee"
   },
   {
    "type": "p",
    "text": "50 rupees"
   },
   {
    "type": "h",
    "text": "Pattern of Questions"
   },
   {
    "type": "p",
    "text": "A variety of questions which will test your thinking, memory & understanding:"
   },
   {
    "type": "ul",
    "items": [
     "MCQ",
     "Connect Questions",
     "Fill in the blanks",
     "Image based",
     "Match the following"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals and certificates for all three winners! Along with these -"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   }
  ]
 },
 "Spell Bee": {
  "blocks": [
   {
    "type": "h",
    "text": "Registration"
   },
   {
    "type": "ul",
    "items": [
     "Participants must register through the website or the QR code available on the Instagram handle @hridaya_cerebrexia. Registration dates will be announced soon.",
     "Registration fee: ₹50 per participant."
    ]
   },
   {
    "type": "h",
    "text": "Pronunciation & Clarity"
   },
   {
    "type": "ul",
    "items": [
     "Each participant must pronounce every letter of the given word clearly and audibly."
    ]
   },
   {
    "type": "h",
    "text": "Spelling Convention"
   },
   {
    "type": "ul",
    "items": [
     "Only UK English spelling conventions will be accepted. Words spelt according to US English conventions will be considered incorrect."
    ]
   },
   {
    "type": "h",
    "text": "Double Letters"
   },
   {
    "type": "ul",
    "items": [
     "Consecutive identical letters in a word must be spelt separately and distinctly."
    ]
   },
   {
    "type": "h",
    "text": "Assistance from the Spell Master"
   },
   {
    "type": "ul",
    "items": [
     "Participants may request the Spell Master to repeat the word if needed."
    ]
   },
   {
    "type": "h",
    "text": "Additional Enquiries"
   },
   {
    "type": "ul",
    "items": [
     "Participants may ask about the word’s meaning, language of origin, part of speech, alternative pronunciations, and usage in a sentence."
    ]
   },
   {
    "type": "h",
    "text": "Time Limit"
   },
   {
    "type": "ul",
    "items": [
     "After making all enquiries, participants will be given 30 seconds to spell the word.",
     "Once spelling has begun, no restarts or self-corrections will be allowed."
    ]
   },
   {
    "type": "h",
    "text": "Competition Format"
   },
   {
    "type": "ul",
    "items": [
     "The competition will comprise a single offline round."
    ]
   },
   {
    "type": "h",
    "text": "Decision Authority"
   },
   {
    "type": "ul",
    "items": [
     "In case of any dispute or ambiguity, the decision of the judges shall be final."
    ]
   },
   {
    "type": "h",
    "text": "The Grand Finale"
   },
   {
    "type": "ul",
    "items": [
     "The Grand Finale of SpellBee will be held at the IGIMS campus.",
     "Venue: To be announced",
     "Date: To be announced"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Winners will receive medals & certificates! Along with these:"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   },
   {
    "type": "p",
    "text": "Follow us on Instagram at @igimsfest and @hridaya_cerebrexia to be eligible to participate."
   },
   {
    "type": "tag",
    "text": "Don’t miss the opportunity to become the SpellBee prodigy! Register now and get ready to shine!"
   }
  ]
 },
 "Clinical Quiz": {
  "blocks": [
   {
    "type": "h",
    "text": "Rounds"
   },
   {
    "type": "ul",
    "items": [
     "Screening round is online on 26th November.",
     "Final Round is offline at IGIMS, Patna on 9th December from 10:00 a.m.",
     "Total 5 teams will qualify for the finals."
    ]
   },
   {
    "type": "h",
    "text": "Eligibility"
   },
   {
    "type": "ul",
    "items": [
     "Students of 2021, 2022 and 2023 batches are eligible to participate.",
     "Follow @igimsfest and @medminds.hub on Instagram to be eligible to participate.",
     "Each team can have a maximum of 2 members (intra/inter batch).",
     "Lone wolves are also welcome.",
     "No limit on no. of teams from any college."
    ]
   },
   {
    "type": "h",
    "text": "Registration Fee"
   },
   {
    "type": "p",
    "text": "50 rupees only"
   },
   {
    "type": "h",
    "text": "Pattern of Questions"
   },
   {
    "type": "p",
    "text": "A variety of questions which will test your thinking, memory & understanding:"
   },
   {
    "type": "ul",
    "items": [
     "MCQ",
     "Connect Questions",
     "Fill in the blanks",
     "Image based",
     "Match the following"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals and certificates for all three winners! Along with these -"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One delegate",
     "2nd Place: 50% off on one delegate"
    ]
   },
   {
    "type": "h",
    "text": "For Further Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Pranav: 74889 32917",
     "Eshna: 75759 52453"
    ]
   },
   {
    "type": "tag",
    "text": "Register Now. Rise to the Challenge."
   }
  ]
 },
 "Hridaya (Poetry, Shayari & Elocution)": {
  "blocks": [
   {
    "type": "p",
    "text": "Hridaya — Premchand: Kalam aur Kalpana. Official Guidelines & Rules."
   },
   {
    "type": "h",
    "text": "Thematic Categories"
   },
   {
    "type": "p",
    "text": "Participants must choose ONE of the following five themes for their Written and Narration entries."
   },
   {
    "type": "ol",
    "items": [
     "Love, Companionship & Belonging",
     "Society, Identity & Empowerment",
     "Life, Dreams & Imagination",
     "Childhood & Nostalgia",
     "Culture, Heritage, Spirituality & Celebrations"
    ]
   },
   {
    "type": "h",
    "text": "Written Round — Online"
   },
   {
    "type": "p",
    "text": "Registration Fee: ₹50"
   },
   {
    "type": "ul",
    "items": [
     "Participants must submit one original written composition based on any ONE of the five prescribed themes.",
     "All genres of creative writing are welcome, including poetry, prose, short stories and other literary forms.",
     "Entries must be submitted in written format through the official registration QR code or website.",
     "The composition must be original. Plagiarism will result in disqualification.",
     "Winners will be announced on the official Instagram page: @hridaya_cerebrexia.",
     "There will be NO offline finale for the Written Round."
    ]
   },
   {
    "type": "h",
    "text": "Narration Round — Online"
   },
   {
    "type": "p",
    "text": "Registration Fee: ₹50"
   },
   {
    "type": "ul",
    "items": [
     "Participants must present any ONE of the five prescribed themes through poetry, shayari and elocution.",
     "Entries must be submitted as a video through the official registration QR code or website.",
     "Performances may be in English or Hindi.",
     "The use of props is permitted.",
     "Individual performances only; group performances are not allowed.",
     "Content must be original wherever applicable. Plagiarism will lead to disqualification.",
     "Inappropriate content may result in disqualification at the discretion of the organizing team.",
     "Selected participants will qualify for the Offline Finale.",
     "The list of selected participants will be announced on @hridaya_cerebrexia."
    ]
   },
   {
    "type": "h",
    "text": "Offline Finale — Narration Round Only"
   },
   {
    "type": "ul",
    "items": [
     "The Offline Finale will be held at IGIMS Patna.",
     "Only participants selected through the Online Narration Round will be eligible.",
     "All five thematic categories will remain applicable.",
     "Participants must choose a different theme from the one used in their online narration entry.",
     "Participants must attend the finale in person and follow the instructions issued by the organizing team.",
     "The venue, date, reporting time and further instructions will be communicated to the selected participants."
    ]
   },
   {
    "type": "h",
    "text": "Evaluation Criteria"
   },
   {
    "type": "p",
    "text": "For the online evaluation, the following weightage will apply:"
   },
   {
    "type": "ul",
    "items": [
     "Likes and comments received on the entry post: 40%",
     "Assessment by the IGIMS Judges Panel: 60%",
     "Total: 100%"
    ]
   },
   {
    "type": "p",
    "text": "The judges’ assessment may consider originality, creativity, content, presentation, delivery and fluency, as applicable to the category."
   },
   {
    "type": "h",
    "text": "Registration & Eligibility"
   },
   {
    "type": "ul",
    "items": [
     "Registration fee: ₹50",
     "Participants must submit their entries through the official registration QR code or website.",
     "Participants must follow the official Cerebrexia Instagram account @igimsfest and the event page @hridaya_cerebrexia for updates and entry validation.",
     "Participants are responsible for submitting their entries in the prescribed format.",
     "Incomplete, plagiarized or inappropriate entries may be rejected.",
     "All participants must adhere to the rules and decisions of the JUDGES."
    ]
   }
  ]
 },
 "Cryptic Crossword": {
  "blocks": [
   {
    "type": "h",
    "text": "About the Competition"
   },
   {
    "type": "p",
    "text": "Cryptic crosswords test your logic, vocabulary, lateral thinking, and wordplay skills. Decode clever clues, discover hidden patterns, and solve puzzles through creative reasoning."
   },
   {
    "type": "p",
    "text": "Whether you are a seasoned crossword enthusiast or a beginner, get ready to challenge your mind in an exciting battle of words and wit!"
   },
   {
    "type": "h",
    "text": "Eligibility"
   },
   {
    "type": "ul",
    "items": [
     "The competition is open to all individuals, irrespective of age, profession, or educational background.",
     "Students of Classes X, XI, XII, college students, university students, and working professionals are eligible.",
     "Students below Class X are not eligible to participate."
    ]
   },
   {
    "type": "h",
    "text": "Competition Format"
   },
   {
    "type": "ul",
    "items": [
     "Round 1 – Preliminary Round: A written cryptic crossword challenge for all registered participants.",
     "Round 2 – Top 8: The eight highest-scoring participants qualify.",
     "Round 3 – Top 4: The eight qualifiers compete to determine the top four.",
     "Round 4 – Top 2: The four remaining participants compete to reach the final.",
     "Final Round – Winner: The two finalists compete for the title of Cryptic Crossword Champion of Cerebrexia 2026."
    ]
   },
   {
    "type": "h",
    "text": "General Rules"
   },
   {
    "type": "ul",
    "items": [
     "Participants must follow all instructions provided by the organisers.",
     "Mobile phones, internet access, reference materials, and external assistance are prohibited during the rounds unless expressly permitted.",
     "In case of a tie, a tie-breaker round or an appropriate scoring criterion may be used.",
     "Round-specific instructions will be announced before each round.",
     "The decision of the organising committee shall be final and binding."
    ]
   },
   {
    "type": "tag",
    "text": "Think beyond the obvious. Decode the clues. Conquer the crossword."
   }
  ]
 },
 "Medimelody (Song se Syndrome)": {
  "blocks": [
   {
    "type": "h",
    "text": "Format"
   },
   {
    "type": "ul",
    "items": [
     "The event will be conducted in two rounds. Both rounds will be offline.",
     "Participants should form a team of 2–4 members. Individual participation is not allowed.",
     "The duration given after every song to answer is 15–20 seconds."
    ]
   },
   {
    "type": "h",
    "text": "Round 1 — Qualifying Round"
   },
   {
    "type": "ol",
    "items": [
     "5 songs will be played (audio only).",
     "The first three teams who identify the disease will get a chance to answer.",
     "Songs will not be repeated.",
     "No negative marking. Correct answer: +4 points."
    ]
   },
   {
    "type": "h",
    "text": "Round 2 — Finale"
   },
   {
    "type": "ol",
    "items": [
     "Video of the song will be played along with lyrics.",
     "Single response will be accepted from a single team.",
     "One song will be played for a single team.",
     "Negative marking (−1) for every incorrect answer."
    ]
   },
   {
    "type": "h",
    "text": "Eligibility"
   },
   {
    "type": "p",
    "text": "2021, 2022, 2023, 2024 and 2025 batches."
   },
   {
    "type": "h",
    "text": "Registration"
   },
   {
    "type": "ul",
    "items": [
     "Scan the QR on our Instagram handle.",
     "Registration fee: 50 rupees per team."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner: One Basic Registration (BR)",
     "Runner-up: 50% off on Basic Registration (BR)",
     "Top 3 winners: medal, certificates and exciting cash prizes to all three."
    ]
   },
   {
    "type": "h",
    "text": "For Any Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Rishi Kumar: 9031137805",
     "Anjali Kumari: 9279423552"
    ]
   }
  ]
 },
 "General Quiz": {
  "blocks": [
   {
    "type": "h",
    "text": "Rounds"
   },
   {
    "type": "p",
    "text": "The event will be conducted in two rounds:"
   },
   {
    "type": "ul",
    "items": [
     "Screening Round",
     "Final Round"
    ]
   },
   {
    "type": "h",
    "text": "Genre"
   },
   {
    "type": "ul",
    "items": [
     "Current Affairs",
     "Sports",
     "New Researches",
     "Politics",
     "General Knowledge"
    ]
   },
   {
    "type": "h",
    "text": "Team Formation"
   },
   {
    "type": "p",
    "text": "A team can have 3 members or 2 members. Lone wolves are also welcome."
   },
   {
    "type": "h",
    "text": "On-the-Spot Entries"
   },
   {
    "type": "p",
    "text": "On-the-spot entries will be accepted."
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹25 per entry"
   },
   {
    "type": "h",
    "text": "Rules for Qualifying Round"
   },
   {
    "type": "ul",
    "items": [
     "The qualifying round contains 21 questions of 5 marks each.",
     "+5 marks will be awarded for each correct answer.",
     "+0 marks will be awarded for an incorrect answer.",
     "You have the option to leave one question and attempt any 20.",
     "A few questions have hidden star marks. In case of similar marks obtained by teams, solving more star-marked questions will give a team the edge."
    ]
   },
   {
    "type": "h",
    "text": "Rules for Final Round"
   },
   {
    "type": "ul",
    "items": [
     "The final round has 10 questions.",
     "+10 marks will be awarded for each correct answer.",
     "There will be no negative marking.",
     "Pouncing on questions will be entertained."
    ]
   }
  ]
 },
 "Pop-Culture Quiz": {
  "blocks": [
   {
    "type": "p",
    "text": "Make sure to catch up to the latest developments in the Game of Thrones and Harry Potter Universes."
   },
   {
    "type": "h",
    "text": "Eligibility"
   },
   {
    "type": "ul",
    "items": [
     "Must be a college student. Do carry your college ID in case you are asked to show it on premises."
    ]
   },
   {
    "type": "h",
    "text": "Teams"
   },
   {
    "type": "ul",
    "items": [
     "A team with a maximum of 3 members is allowed.",
     "Teams with fewer members and lone wolves are also welcome."
    ]
   },
   {
    "type": "h",
    "text": "Registration Fee"
   },
   {
    "type": "p",
    "text": "Each member has to register individually, paying a minimal fee of Rs. 50 per person (maximum of Rs. 150 per team)."
   },
   {
    "type": "h",
    "text": "Rounds"
   },
   {
    "type": "p",
    "text": "The quiz will consist of two rounds:"
   },
   {
    "type": "ul",
    "items": [
     "Preliminary Round: This is a written round in which the teams will be screened and evaluated. Only the top teams will proceed to the next round.",
     "Stage/Final Round: Further sub-rounds will be held during this round."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Prize winners will be awarded with medals + certificates along with these:"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   },
   {
    "type": "p",
    "text": "Follow us on Instagram @igimsfest, @hridaya_cerebrexia and @kalakriti_igins to become eligible for participation."
   },
   {
    "type": "tag",
    "text": "Don’t miss this opportunity to showcase your Pop Knowledge."
   }
  ]
 },
 "Basic Life Support Workshop": {
  "blocks": [
   {
    "type": "p",
    "text": "TRAUMA CODE is a flagship medical workshop under CEREBREXIA ’26, organized at IGIMS Patna to enhance essential life-saving skills and emergency response capabilities among medical students. The workshop will focus on Advanced Cardiovascular Life Support (ACLS), bag-mask ventilation, Cardiopulmonary Resuscitation (CPR), and acute trauma management."
   },
   {
    "type": "p",
    "text": "Through practical learning and hands-on training, participants will gain valuable exposure to critical emergency care techniques, empowering them to respond confidently and effectively in life-threatening situations."
   },
   {
    "type": "tag",
    "text": "TRAUMA CODE — Learn to Respond. Train to Save Lives."
   }
  ]
 },
 "Case Presentation": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "Only MBBS students from recognized medical colleges are eligible.",
     "Abstract must be submitted within 500 words.",
     "Abstract must include case history, clinical findings, investigations, diagnosis, management, and outcome.",
     "Presentation must be in PowerPoint (PPT) format or PDF format.",
     "Presentation time limit: 5–7 minutes, followed by a Q&A session.",
     "Only original, genuine clinical cases are permitted.",
     "Patient confidentiality must be strictly maintained; identifying details must not be disclosed.",
     "Plagiarism or fabricated clinical data will lead to disqualification.",
     "Judging will be based on clinical knowledge, diagnostic approach, originality, presentation skills, and responses to questions.",
     "The judges’ decision will be final."
    ]
   }
  ]
 },
 "Flamenco (Dancing)": {
  "blocks": [
   {
    "type": "h",
    "text": "Rounds"
   },
   {
    "type": "p",
    "text": "Flamenco will take place in 2 stages:"
   },
   {
    "type": "ul",
    "items": [
     "Stage 1 – Online Qualifying Round: Submit a dance video within the registration period. Videos will be posted on our Instagram page. Participants are encouraged to explore diverse dance forms, including Indian Classical, Contemporary, Freestyle, Hip-Hop, and more.",
     "Stage 2 – Offline Finale: Selected participants will perform live at the IGIMS Auditorium. Winners will be selected by the panel of judges."
    ]
   },
   {
    "type": "h",
    "text": "How to Participate"
   },
   {
    "type": "ul",
    "items": [
     "Register via the Google Form linked on Instagram: @flamenco_cerebrexia_26.",
     "Upload your dance video (minimum duration: 45 seconds, maximum duration: 2 minutes) along with the following compulsory details: Name, College, Batch, Instagram ID, Email ID. The video will be posted on our Instagram page.",
     "Follow us on Instagram: @flamenco_cerebrexia_26, @igimsfest, and @kalakriti_igims.",
     "Complete your registration on time. Late entries won’t be accepted."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "ul",
    "items": [
     "Solo: ₹50",
     "Group: ₹100"
    ]
   },
   {
    "type": "h",
    "text": "Judging Criteria"
   },
   {
    "type": "p",
    "text": "Online Qualifying Round:"
   },
   {
    "type": "ul",
    "items": [
     "Judges’ Scores (50% weightage)",
     "Instagram Likes (50% weightage)"
    ]
   },
   {
    "type": "p",
    "text": "Offline Finale:"
   },
   {
    "type": "ul",
    "items": [
     "Performances will be evaluated by the panel of judges.",
     "Winners will be selected based on the judges’ final scores."
    ]
   },
   {
    "type": "h",
    "text": "Important Restrictions"
   },
   {
    "type": "ul",
    "items": [
     "Online video submissions must be between 45 seconds and 2 minutes.",
     "Final offline performances must not exceed 5 minutes.",
     "Duo performances must register under the Group Dance category.",
     "All performances must be respectful, appropriate, and free from derogatory content."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, certificates, and amazing cash prizes for:"
   },
   {
    "type": "ul",
    "items": [
     "Solo: Top 3 performances",
     "Group: 1 best performance"
    ]
   },
   {
    "type": "p",
    "text": "Along with these:"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   },
   {
    "type": "h",
    "text": "Important Dates"
   },
   {
    "type": "ul",
    "items": [
     "Online Round / Registrations: Open till 10 December",
     "Finale: 16 December at IGIMS Auditorium"
    ]
   },
   {
    "type": "h",
    "text": "Contact Us"
   },
   {
    "type": "ul",
    "items": [
     "Shubhangi – +91 87892 17498",
     "Nivedita – +91 76673 21330",
     "Ananya – +91 79090 36608",
     "Instagram: @flamenco_cerebrexia_26 | @igimsfest | @kalakriti_igims"
    ]
   }
  ]
 },
 "Swarmay (Singing)": {
  "blocks": [
   {
    "type": "h",
    "text": "Rounds"
   },
   {
    "type": "p",
    "text": "Swarmay will happen in 2 rounds:"
   },
   {
    "type": "ul",
    "items": [
     "Round 1 – Online Qualifying Round: Showcase your talent by submitting a video clip in any of the following genres: Bollywood, Hindustani Classical, Qawwali, Ghazal, Bhajan.",
     "Round 2 – Finale: The top 15 contestants will perform live at the auditorium, IGIMS Patna on 17 December."
    ]
   },
   {
    "type": "h",
    "text": "How to Participate"
   },
   {
    "type": "ol",
    "items": [
     "Register through the Google Form available on our Instagram page (@swarmay_cerebrexia).",
     "Upload your video clip (maximum duration: 1 minute 30 seconds) along with the following compulsory details: Name, College, Batch, Instagram ID, Email ID. The video will be posted on our Swarmay Instagram handle.",
     "Follow us on Instagram: @swarmay_cerebrexia, @igimsfest and @kalakriti_igims to become eligible to participate.",
     "Complete registration till 10th December. Late entries won’t be accepted."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "25 rupees only"
   },
   {
    "type": "h",
    "text": "Judging Criteria (Online Round Only)"
   },
   {
    "type": "ul",
    "items": [
     "Vocal Quality, Intonation and Rhythm (60% weightage)",
     "Likes on Instagram (40% weightage)"
    ]
   },
   {
    "type": "h",
    "text": "Important Restrictions"
   },
   {
    "type": "ul",
    "items": [
     "Video duration should not exceed 1 minute and 30 seconds.",
     "Karaoke and instruments are allowed, but voice modulators are strictly prohibited (points will be deducted if a voice modulator is used).",
     "This competition accepts solo entries only. Group and duet entries are not allowed."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, certificates and amazing cash prizes for all three winners! Along with these:"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   },
   {
    "type": "h",
    "text": "Important Dates"
   },
   {
    "type": "ul",
    "items": [
     "Online Entries Open Till: 10 December",
     "Final Round: 17 December"
    ]
   },
   {
    "type": "h",
    "text": "Contact Us"
   },
   {
    "type": "ul",
    "items": [
     "Sakshi – 7004845218",
     "Gyanvi – 6204471219",
     "Pranjal – 9229881442",
     "Instagram: @swarmay_cerebrexia | @kalakriti_igims"
    ]
   },
   {
    "type": "tag",
    "text": "Don’t miss this opportunity to showcase your singing talent! Register now and get ready to shine."
   }
  ]
 },
 "Dharohar (Folklore)": {
  "blocks": [
   {
    "type": "p",
    "text": "Indian Folklore Competition – Where traditions come alive through tales and tunes!"
   },
   {
    "type": "h",
    "text": "Important Dates"
   },
   {
    "type": "ul",
    "items": [
     "Online Round: Open till 8 December",
     "Finale: 14 December"
    ]
   },
   {
    "type": "h",
    "text": "How to Participate"
   },
   {
    "type": "ol",
    "items": [
     "Registration link in bio. Follow our Instagram page for updates (@dharohar_cerebrexia).",
     "Upload your video clip representing Indian culture and its diversity with compulsory details: Name, College, Batch, Instagram ID, and Email ID.",
     "The video will be posted on our Dharohar Instagram handle.",
     "Follow us on Instagram: @dharohar_cerebrexia, @igimsfest and @kalakriti_igims to become eligible to participate.",
     "Last date of registration is 8 December. Late entries won’t be accepted."
    ]
   },
   {
    "type": "h",
    "text": "Rounds"
   },
   {
    "type": "p",
    "text": "Dharohar will happen in 2 stages:"
   },
   {
    "type": "ul",
    "items": [
     "Stage 1 – Online Qualifying Round: Showcase your talent by submitting a video clip.",
     "Stage 2 – Finale: The top 10 contestants will perform at the auditorium, IGIMS Patna on 14 December 2026."
    ]
   },
   {
    "type": "h",
    "text": "Judging Criteria for Stage 1"
   },
   {
    "type": "ul",
    "items": [
     "Creativity, Authenticity, Costume, and Attire (60% weightage)",
     "Likes on Instagram (40% weightage)"
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "ul",
    "items": [
     "Solo entry: 50 rupees",
     "Group entry: 100 rupees"
    ]
   },
   {
    "type": "h",
    "text": "Important Restrictions"
   },
   {
    "type": "ul",
    "items": [
     "Video should not exceed 4 minutes.",
     "Contestants can use proper costumes, props, folk dance, folk songs, or regional language voiceovers to showcase Indian culture and traditions.",
     "Ensure performances are respectful and appropriate, celebrating cultural traditions. No derogatory content defaming any culture will be entertained.",
     "Individual or group participation is allowed."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, certificates and amazing cash prizes for all three winners! Along with these:"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   },
   {
    "type": "h",
    "text": "Contact"
   },
   {
    "type": "ul",
    "items": [
     "Prateek – 8540949798",
     "Divyanshu – 7903278757",
     "Vaibhavi – 8368926351",
     "Aditya – 91023 31766"
    ]
   },
   {
    "type": "tag",
    "text": "Step into the soul of India – where folklore weaves magic through time. Don’t miss the chance to be the voice of heritage – register now!"
   }
  ]
 },
 "Venust (Fashion Show)": {
  "blocks": [
   {
    "type": "h",
    "text": "About the Competition"
   },
   {
    "type": "p",
    "text": "Venust is an intercollegiate fashion and runway competition that celebrates creativity, individuality, confidence and the art of self-expression through fashion. It invites participants to step into the spotlight, bring their imagination to life and showcase their unique interpretations of fashion across five distinctive themes."
   },
   {
    "type": "p",
    "text": "From the glamour of royalty to the mysteries of the apocalypse, let your style make a statement and your runway presence leave a lasting impression!"
   },
   {
    "type": "h",
    "text": "1. Themes"
   },
   {
    "type": "ul",
    "items": [
     "Cosplay: Bring fictional characters, superheroes, anime personalities or iconic movie characters to life through creative costumes and styling.",
     "Apocalypse: Explore a post-apocalyptic world through unconventional outfits, distressed styling and imaginative survival-inspired looks.",
     "Marine: Take inspiration from the ocean, marine life and underwater worlds through aquatic colours, textures and creative interpretations.",
     "Light & Dark: Showcase the contrast between opposing elements through contrasting colours, aesthetics, moods and styling.",
     "Royalty / Old Money: Embrace timeless elegance, sophistication and luxury through regal outfits, classic silhouettes and understated glamour."
    ]
   },
   {
    "type": "h",
    "text": "2. Eligibility & Participation"
   },
   {
    "type": "ul",
    "items": [
     "Venust is an intercollegiate event, open to participants from different colleges.",
     "Participation can be either solo or in a team.",
     "Each team can consist of a maximum of 4 participants.",
     "Participants must choose and adhere to one of the five themes mentioned above."
    ]
   },
   {
    "type": "h",
    "text": "3. Event Guidelines"
   },
   {
    "type": "ul",
    "items": [
     "The event will commence on 19th December 2026 at IGIMS, Patna.",
     "The last date for registration is 10th December 2026.",
     "Participants are required to arrange their own costumes, hair styling and makeup.",
     "All outfits, accessories and overall styling should be in accordance with the chosen theme.",
     "Participants are requested to maintain originality and creativity in their presentations.",
     "Participants must ensure proper coordination and preparation for their respective acts."
    ]
   },
   {
    "type": "h",
    "text": "4. Music & Background Requirements"
   },
   {
    "type": "ul",
    "items": [
     "Participants must submit the music and background theme required for their respective acts at least 5 days before the event.",
     "The required files must be sent via WhatsApp to the designated contact numbers provided by the organising team.",
     "Failure to submit the music and background requirements within the stipulated deadline will result in disqualification of the participant/team."
    ]
   },
   {
    "type": "h",
    "text": "5. Registration & Entry Fee"
   },
   {
    "type": "ul",
    "items": [
     "Solo participation: ₹100 per participant.",
     "Group participation: ₹200 per team.",
     "The registration fee is non-refundable.",
     "Participants can register by scanning the QR code or clicking the registration link available in the Instagram bio."
    ]
   },
   {
    "type": "h",
    "text": "6. Judging Criteria"
   },
   {
    "type": "p",
    "text": "Participants will be evaluated by a panel of judges based on the following criteria:"
   },
   {
    "type": "ul",
    "items": [
     "Creativity: Uniqueness of design concepts, themes and creative use of materials and techniques.",
     "Theme Relevance: Adherence to the selected theme and how effectively the outfit reflects its concept.",
     "Impact & Aesthetic Appeal: Ability to capture the audience’s attention through overall appearance and presentation.",
     "Overall Presentation: Coordination of styling, hair and makeup, ramp walk, confidence and poses.",
     "Technical Execution: Quality of costume construction, detailing and finishing."
    ]
   },
   {
    "type": "h",
    "text": "7. Prizes & Recognition"
   },
   {
    "type": "ul",
    "items": [
     "Winners, 1st runners-up and 2nd runners-up will be rewarded with exciting cash prizes and gift hampers.",
     "The best team in every category will also receive special recognition and rewards.",
     "A celebrity showstopper will be announced soon through the official Instagram handle of the event."
    ]
   },
   {
    "type": "h",
    "text": "8. Important Dates & Contact Details"
   },
   {
    "type": "ul",
    "items": [
     "Event Date: 19th December 2026",
     "Last Date of Registration: 10th December 2026",
     "Venue: IGIMS, Patna"
    ]
   },
   {
    "type": "p",
    "text": "For queries and assistance:"
   },
   {
    "type": "ul",
    "items": [
     "Nancy: 8521080808",
     "Siddharth: 8340317749",
     "Apurv: 9572242831",
     "Mehal: 8409179970"
    ]
   },
   {
    "type": "p",
    "text": "Instagram: @igimsfest | @venust_cerebrexia"
   },
   {
    "type": "tag",
    "text": "UNLEASH YOUR INNER GLAM! The spotlight awaits, the runway is set, and the stage is yours! Register now and make your moment unforgettable!"
   }
  ]
 },
 "Got Talent": {
  "blocks": [
   {
    "type": "h",
    "text": "Guidelines"
   },
   {
    "type": "p",
    "text": "This competition is for all who want to present their talents on a big stage."
   },
   {
    "type": "p",
    "text": "This event will comprise all the cultural talents other than Singing and Dancing (as Cerebrexia is having separate events Swarmay and Flamenco for both respectively)."
   },
   {
    "type": "p",
    "text": "You can participate if you want to rap, do standup, show some magic tricks, play any instrument, or mimic someone. For any other talent you want to perform, contact our representative to confirm (given at the end)."
   },
   {
    "type": "h",
    "text": "Registration Fee"
   },
   {
    "type": "p",
    "text": "₹25 per entry."
   },
   {
    "type": "h",
    "text": "Rules"
   },
   {
    "type": "ol",
    "items": [
     "This event will comprise of two rounds – an online round and the finale in IGIMS Auditorium.",
     "1st Round (Online): The participants will have to send a video clip of not more than 2 minutes to impress people and the judges. To qualify, the criteria are: 50% will be the weightage of likes on the post we will make on our Instagram page + 50% scores given by the judges.",
     "2nd Round (IGIMS Auditorium): The top performers will be selected to come and perform in our college on 15th of December 2026, and the judges’ panel will select the winners. The final performance should not exceed 5 minutes."
    ]
   },
   {
    "type": "h",
    "text": "How to Participate"
   },
   {
    "type": "ol",
    "items": [
     "Register through the Google Form on our Instagram page (@got_talent_cerebrexia).",
     "Upload your video clip (maximum duration: 2 minutes) with compulsory details: Name, College, Batch, Insta ID, and Email ID.",
     "Follow us on Instagram: @igimsfest, @got_talent_cerebrexia, and @kalakriti_igims to become eligible to participate.",
     "Complete registration until 10th of December 2026. Late entries won’t be accepted."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, certificates, and amazing cash prizes for all three winners! Along with these:"
   },
   {
    "type": "ul",
    "items": [
     "1st Place: One free Basic Registration (BR)",
     "2nd Place: 50% off on Basic Registration (BR)"
    ]
   },
   {
    "type": "h",
    "text": "Contact"
   },
   {
    "type": "ul",
    "items": [
     "Arunav – 8603753244",
     "Komal – 9717890497",
     "Amartyanjan – 9897084556"
    ]
   },
   {
    "type": "tag",
    "text": "Don’t miss this opportunity to showcase your hidden talent! Register now and get ready to shine!"
   }
  ]
 },
 "Stardust (Bollywood Recreation)": {
  "blocks": [
   {
    "type": "h",
    "text": "Introduction"
   },
   {
    "type": "p",
    "text": "Get ready to relive the magic of cinema with STARDUST, an exciting online Lights, Camera, Recreation event presented by Cerebrexia ’26! This is your chance to recreate iconic moments from your favourite Bollywood or Hollywood movies and web series, showcase your creativity, and bring your favourite characters to life. Whether you’re participating solo or with a group."
   },
   {
    "type": "h",
    "text": "1. Registration Guidelines"
   },
   {
    "type": "ul",
    "items": [
     "Registration must be completed through the Google Form available on our Instagram page @stardust_cerebrexia.",
     "Participants must provide their Name, College Name, and Batch during registration.",
     "The entry fee is ₹25 only.",
     "The last date for registration and submission is 15th December."
    ]
   },
   {
    "type": "h",
    "text": "2. Participation Rules"
   },
   {
    "type": "ul",
    "items": [
     "Participants can recreate any scene from a Bollywood or Hollywood movie or web series.",
     "Participation is allowed both individually and in groups.",
     "There is no limit on the number of participants in a group.",
     "The event will be conducted online and will consist of a single round."
    ]
   },
   {
    "type": "h",
    "text": "3. Content & Submission Guidelines"
   },
   {
    "type": "ul",
    "items": [
     "The original photograph of the selected movie or web series scene must be submitted along with the recreated entry.",
     "Editing is permitted, but participants should try to maintain the originality of the scene.",
     "Entries containing offensive or inappropriate content will be disqualified.",
     "Submitted entries may be uploaded to the official Instagram page @stardust_cerebrexia."
    ]
   },
   {
    "type": "h",
    "text": "4. Social Media Guidelines"
   },
   {
    "type": "p",
    "text": "Participants must like and follow all three Instagram pages: @igimsfest, @stardust_cerebrexia and @kalakriti_igims."
   },
   {
    "type": "ul",
    "items": [
     "Only reactions received on the original post will be considered."
    ]
   },
   {
    "type": "h",
    "text": "5. Judging Criteria"
   },
   {
    "type": "p",
    "text": "Winners will be decided based on:"
   },
   {
    "type": "ul",
    "items": [
     "Total reactions received on the original Instagram post.",
     "Evaluation by the judges’ panel."
    ]
   },
   {
    "type": "h",
    "text": "6. Prizes & Recognition"
   },
   {
    "type": "p",
    "text": "The top three winners will receive:"
   },
   {
    "type": "ul",
    "items": [
     "Medals",
     "Certificates",
     "Exciting cash prizes"
    ]
   },
   {
    "type": "h",
    "text": "Contact Details"
   },
   {
    "type": "ul",
    "items": [
     "Ankit Gupta: 9199716413",
     "Mayank Singh: 8409069211"
    ]
   }
  ]
 },
 "Nazariya (Photography)": {
  "blocks": [
   {
    "type": "h",
    "text": "Nazariya"
   },
   {
    "type": "p",
    "text": "Nazariya is an online mobile photography competition that celebrates creativity, perspective and visual storytelling. It invites participants to discover the extraordinary in the ordinary and capture stories through their lenses across three unique themes: Shadow Play, Geometry and Invisible Emotions. Let your creativity speak through every frame!"
   },
   {
    "type": "h",
    "text": "1. Themes"
   },
   {
    "type": "ul",
    "items": [
     "Shadow Play: Explore the interplay of light and darkness through silhouettes, shadows, reflections and contrasts.",
     "Geometry: Discover the beauty of symmetry, patterns, lines, angles and shapes in architecture, nature and everyday surroundings.",
     "Invisible Emotions: Capture unspoken feelings such as nostalgia, solitude, joy, longing and hope through objects, gestures and surroundings."
    ]
   },
   {
    "type": "h",
    "text": "2. Submission Guidelines"
   },
   {
    "type": "ul",
    "items": [
     "Each participant can submit a maximum of three photographs from any of the three themes (same or different photograph).",
     "All photographs must be original and captured using a smartphone/mobile phone.",
     "Each photograph must have a minimum file size of 1.5 MB.",
     "Participants must submit the following details along with their entries: Name, College and Batch, Instagram ID, Email ID, and Device name used for capturing the photograph.",
     "A screenshot of the image details must also be submitted to establish originality.",
     "Each photograph must be accompanied by a meaningful caption describing its concept, inspiration or the story behind the captured moment."
    ]
   },
   {
    "type": "h",
    "text": "3. Eligibility & Conduct"
   },
   {
    "type": "ul",
    "items": [
     "Only original photographs for which the participant holds all applicable rights will be accepted.",
     "Plagiarism or submission of copied work will lead to immediate disqualification.",
     "Entries containing inappropriate content will be disqualified.",
     "Entries involving fake likes or reactions will also be disqualified."
    ]
   },
   {
    "type": "h",
    "text": "4. Instagram Requirements"
   },
   {
    "type": "p",
    "text": "Participants must follow the following Instagram pages: @igimsfest, @kalakriti_igims and @nazariya_cerebrexia. Participants must also react to the competition post."
   },
   {
    "type": "h",
    "text": "5. Entry Fee"
   },
   {
    "type": "ul",
    "items": [
     "One photograph – ₹25",
     "Two photographs – ₹50",
     "Three photographs – ₹70"
    ]
   },
   {
    "type": "h",
    "text": "6. Judging Criteria"
   },
   {
    "type": "p",
    "text": "The winners will be selected through a combination of public engagement and evaluation by a panel of judges."
   },
   {
    "type": "ul",
    "items": [
     "50% – Likes and reactions received on the photograph.",
     "50% – Creativity, concept, impact and style."
    ]
   },
   {
    "type": "h",
    "text": "7. Results & Updates"
   },
   {
    "type": "ul",
    "items": [
     "Last Date of Submission is December 15.",
     "Updates and results will be announced on the official Instagram page, @nazariya_cerebrexia."
    ]
   },
   {
    "type": "h",
    "text": "Contact"
   },
   {
    "type": "ul",
    "items": [
     "Saumya: +91 7080836790",
     "Saina: +91 8539028750"
    ]
   },
   {
    "type": "tag",
    "text": "YOUR PERSPECTIVE. YOUR STORY. YOUR NAZARIYA. Look beyond the ordinary, explore your perspective and let your photographs tell stories that words cannot."
   }
  ]
 },
 "Cinematica (Film Making)": {
  "blocks": [
   {
    "type": "h",
    "text": "About the Competition"
   },
   {
    "type": "p",
    "text": "Cinematica is a short-film-making competition that celebrates creativity, imagination and the art of visual storytelling. It provides a platform for aspiring filmmakers to transform their ideas into compelling cinematic experiences, capturing stories through the lens and bringing them to life on screen."
   },
   {
    "type": "p",
    "text": "Whether it’s a story of love, mystery, emotions, humour or an untold reality, let your imagination take the lead and create a film that leaves a lasting impression. There is no mandatory theme – the creative possibilities are endless!"
   },
   {
    "type": "h",
    "text": "1. Eligibility & Participation"
   },
   {
    "type": "ul",
    "items": [
     "Cinematica is an intercollegiate competition, open to participants from different colleges.",
     "Participants must register through the official registration link or by scanning the QR code.",
     "The following details must be provided along with the registration form: Name, College Name, Batch."
    ]
   },
   {
    "type": "h",
    "text": "2. Film-Making Guidelines"
   },
   {
    "type": "ul",
    "items": [
     "The short film must have a duration of 2–5 minutes.",
     "Videos can be shot using any smartphone or camera.",
     "Participants are free to explore any genre, concept or storyline. There is no mandatory theme for the competition.",
     "The video must contain audio.",
     "Participants are encouraged to experiment with creative filming techniques such as time-lapse, slow motion and reverse footage to enhance visual storytelling.",
     "Originality and creativity are highly encouraged."
    ]
   },
   {
    "type": "h",
    "text": "3. Submission Guidelines"
   },
   {
    "type": "ul",
    "items": [
     "Only original videos created by the participants will be accepted.",
     "Use of generative AI, plagiarism or animations is strictly prohibited.",
     "Participants must ensure that their submissions comply with the specified duration and other technical requirements.",
     "The submitted film should be the participant’s own creative work."
    ]
   },
   {
    "type": "h",
    "text": "4. Instagram Requirements"
   },
   {
    "type": "p",
    "text": "Participants must like and follow the following official Instagram pages: @igimsfest, @kalakriti_igims and @cinematica_cerebrexia."
   },
   {
    "type": "p",
    "text": "Reactions received on the entries will be considered as part of the final evaluation."
   },
   {
    "type": "h",
    "text": "5. Registration & Entry Fee"
   },
   {
    "type": "ul",
    "items": [
     "Registration Fee: ₹25 per entry.",
     "Participants can register through the link provided in the Instagram bio or by scanning the QR code.",
     "All required participant details must be submitted through the registration form."
    ]
   },
   {
    "type": "h",
    "text": "6. Judging Criteria"
   },
   {
    "type": "p",
    "text": "The winners will be selected through a combination of public engagement and evaluation by a panel of judges."
   },
   {
    "type": "ul",
    "items": [
     "50% – Public Engagement: Likes and reactions received on the submitted film.",
     "50% – Judges’ Evaluation: Creativity, originality, concept, impact and overall presentation."
    ]
   },
   {
    "type": "h",
    "text": "7. Results & Updates"
   },
   {
    "type": "ul",
    "items": [
     "Updates and results for each round will be announced on the official Instagram page, @cinematica_cerebrexia.",
     "Participants are requested to follow the official pages for announcements and further updates."
    ]
   },
   {
    "type": "h",
    "text": "8. Prizes & Recognition"
   },
   {
    "type": "ul",
    "items": [
     "Winner: Basic Registration (BR) for CEREBREXIA 2026.",
     "Top 3 Winners: Exciting cash prizes and digital certificates."
    ]
   },
   {
    "type": "h",
    "text": "9. Contact Details"
   },
   {
    "type": "ul",
    "items": [
     "Himanshu: 95087 94348",
     "Mehal Sinha: 84091 79970",
     "Atul Kumar: 9608585907",
     "Email: therecerebrexia17@gmail.com",
     "Instagram: @cinematica_cerebrexia"
    ]
   },
   {
    "type": "tag",
    "text": "LIGHTS. CAMERA. ACTION! Every story deserves a screen, and every storyteller deserves an audience. THE SHORT FILM STARTS HERE. REGISTER NOW!"
   }
  ]
 },
 "MemeCentral (Meme Competition)": {
  "blocks": [
   {
    "type": "h",
    "text": "About the Competition"
   },
   {
    "type": "p",
    "text": "MEMECENTRAL is an exciting online meme-making competition at CEREBREXIA ’26, celebrating creativity, humour and originality. Participants get the opportunity to showcase their wit and creative perspective through memes across diverse genres."
   },
   {
    "type": "p",
    "text": "From college life to Bollywood, dark humour to Gen Z trends, let your imagination take centre stage. Create, share and compete to win exciting prizes while making your mark in the digital world!"
   },
   {
    "type": "h",
    "text": "How to Register"
   },
   {
    "type": "ul",
    "items": [
     "Register through the Google Form on our Instagram page @memecentral_cerebrexia.",
     "The following points must be provided along with the entry during the time of submission of the form: Name, College, Batch, A Caption (optional), Genres.",
     "One must like and follow the Instagram pages @igimsfest, @memecentral_cerebrexia and @kalakriti_igims for the number of reactions to be considered.",
     "The entries sent will be uploaded to the Instagram handle @memecentral_cerebrexia. So, there should be no copyright issue."
    ]
   },
   {
    "type": "h",
    "text": "Genres"
   },
   {
    "type": "ol",
    "items": [
     "College Life",
     "Dark",
     "Bollywood",
     "Condition of Doctors in India",
     "Gen Z"
    ]
   },
   {
    "type": "h",
    "text": "Important Rules"
   },
   {
    "type": "ul",
    "items": [
     "Participants can create reels from any of the mentioned genres.",
     "Multiple entries are accepted on a single registration. Registration fee is ₹25.",
     "It is an online event that consists of a single round.",
     "Entries must be original. No plagiarism will be allowed. If found so, the registration will be auto-cancelled.",
     "No meme containing derogatory or offensive content will be allowed. No meme that promotes hate speech, violence, discrimination or misinformation will be accepted.",
     "Any format of PHOTOS/GIF/VIDEO memes is allowed.",
     "The memes sent will be uploaded on the Instagram account of CEREBREXIA/MEMECENTRAL.",
     "The memes can also be used for further displays.",
     "The winner will be decided based on the total number of reactions on the original post and the judges’ panel.",
     "Memes getting fake likes and comments will be disqualified."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Basic Registration (BR) for the overall winner.",
     "Cash prize for the overall winner.",
     "Cash prizes for winners in each category."
    ]
   },
   {
    "type": "h",
    "text": "For Further Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Aryan Singh: 6207178813",
     "Rishav Kumar: 72940 38655"
    ]
   },
   {
    "type": "tag",
    "text": "Where Wit Meets Creativity, And Humour Takes Centre Stage."
   }
  ]
 },
 "Chitraganga (Painting)": {
  "blocks": [
   {
    "type": "h",
    "text": "Round 1 — Online"
   },
   {
    "type": "ol",
    "items": [
     "Submit a clear photograph of your original artwork online.",
     "The artwork must be your own creation.",
     "Participants must submit 2 progression pictures showing the development of their artwork.",
     "The medium can be pencil, watercolour, acrylic colour, soft pastels, oil pastels, or charcoal.",
     "Entries will be judged on clarity of theme, originality, artistic value, overall presentation, and likes."
    ]
   },
   {
    "type": "h",
    "text": "Round 2 — Offline"
   },
   {
    "type": "ul",
    "items": [
     "The final round will be conducted offline at IGIMS, Patna on 11 Dec 2026.",
     "A 12 × 16 inch canvas will be provided to each participant.",
     "Participants must bring their own colours and painting tools.",
     "The final artwork will be evaluated by a panel of judges."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee & Registration"
   },
   {
    "type": "ul",
    "items": [
     "Entry Fee: ₹50 per participant.",
     "Entry closing date for Round 1: 6 December 2026.",
     "Register by using the registration link.",
     "All submissions must be original. Plagiarised artwork will lead to disqualification."
    ]
   },
   {
    "type": "h",
    "text": "Themes — Round 1"
   },
   {
    "type": "ul",
    "items": [
     "Nature and wildlife",
     "Indian heritage",
     "Art of cinema",
     "Fantasy world",
     "Spirit of festivity"
    ]
   },
   {
    "type": "h",
    "text": "Themes — Round 2"
   },
   {
    "type": "ul",
    "items": [
     "Portrait",
     "Mythology",
     "Colours of emotion",
     "Women empowerment",
     "Cosmos and universe"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner: Delegate for Cerebrexia 2026",
     "2nd & 3rd runner up: Medals + Certificates"
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Ankita: 7209750579",
     "Vibha: 9771886160"
    ]
   },
   {
    "type": "tag",
    "text": "Think creatively, paint fearlessly, create endlessly!"
   }
  ]
 },
 "Doodle Dreams (Doodle Art)": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "Participants will be provided with a sheet and markers.",
     "The doodle must be based on one of the given themes.",
     "Artwork must be the participant’s own original idea. Copying from any source is strictly prohibited.",
     "Participants must follow the event guidelines.",
     "Entry Fee: ₹25.",
     "The event will be conducted offline on 5 December 2026."
    ]
   },
   {
    "type": "h",
    "text": "Themes"
   },
   {
    "type": "ul",
    "items": [
     "Micro verse — the microscopic life",
     "Cerebros — the universe within",
     "Ward whispers — tales from the hospital",
     "Abstractomy — abstract science"
    ]
   },
   {
    "type": "h",
    "text": "Judging Criteria"
   },
   {
    "type": "ul",
    "items": [
     "Originality (participant’s own idea)",
     "Theme & message",
     "Perfection (technical skills)",
     "Visual appeal"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner: Delegate",
     "2nd & 3rd runner up: Medals and certificates"
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Amartyanjan: 9897084556"
    ]
   }
  ]
 },
 "Sculpture Spectacle (Clay Art)": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "Registration fee: ₹25 per head.",
     "Participants will be provided with clay and toothpicks.",
     "Participate in teams of 2-4 members. No single participant is allowed.",
     "Participants are requested to bring their own colour and decor items.",
     "Judging is based on creativity & originality, neatness & finishing, design and aesthetic appeal, and skill used.",
     "Decision of the judges will be final.",
     "The event will be conducted offline on 5 December 2026."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner Team: A delegate",
     "2nd & 3rd runner up: Medals and certificates"
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Rajesh: 7479962105",
     "Prakriti: 9508428579"
    ]
   }
  ]
 },
 "Tattoo Titans (Tattoo Art)": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "Participants will be provided with a black marker.",
     "Participants must bring their own volunteers/models.",
     "Tattooing is permitted on the arm, forearm, and face.",
     "Participants are not allowed to refer to designs on phones, tablets, magazines, or other reference sources during the event.",
     "Designs must reflect the chosen theme and demonstrate creativity.",
     "Participants must follow all event guidelines.",
     "Entry Fee: ₹25.",
     "The event will be conducted offline on 12 December 2026.",
     "The winner will receive a delegate; 2nd and 3rd runner up will receive medals and certificates."
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Nivedita: 7667321330"
    ]
   }
  ]
 },
 "Mehendi Delights (Mehendi)": {
  "blocks": [
   {
    "type": "ul",
    "items": [
     "Participants will be provided with mehendi cones.",
     "Participants are expected to apply mehendi on both the front and back of the hand. The design should extend at least 6 inches beyond the palm.",
     "Participants are allowed to copy designs.",
     "Stickers, pens, and tattoos are not allowed.",
     "Judgement will be based on creativity, composition, and neatness.",
     "No on-spot registrations will be entertained.",
     "The event will be conducted offline on 12 December 2026."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹25"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner: A delegate",
     "2nd & 3rd runner up: Medal + Certificate"
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Mehal: 8409179970"
    ]
   }
  ]
 },
 "Aripan (Rangoli)": {
  "blocks": [
   {
    "type": "h",
    "text": "Offline Event"
   },
   {
    "type": "ul",
    "items": [
     "Event date: 6 December 2026 at IGIMS Patna.",
     "Entry Fee: ₹25 per participant.",
     "Registration: form available on Instagram @rangdhara_cerebrexia.",
     "Participate in teams of 2-4 members.",
     "Judging will be based on clarity, neatness, creativity, and overall attractiveness.",
     "Participants must complete their rangoli within the allotted time.",
     "Each team will be provided with a designated space for creating the rangoli.",
     "Basic colours will be provided. Participants can bring their own colours also."
    ]
   },
   {
    "type": "h",
    "text": "Offline — Contact"
   },
   {
    "type": "ul",
    "items": [
     "Shipra: 9279176905",
     "Rohit: 7633021784"
    ]
   },
   {
    "type": "h",
    "text": "Online Event"
   },
   {
    "type": "ul",
    "items": [
     "Registration closed on 6 December 2026.",
     "Entry Fee: ₹25 per participant.",
     "Registration: form available on Instagram @rangdhara_cerebrexia and @aripan_cerebrexia.",
     "Create clear, neat, attractive, and creative designs.",
     "Upload 2 photos as your entry: (I) photo of rangoli, (II) photo of participants with rangoli.",
     "Judging will be based on clarity, neatness, creativity, overall attractiveness, and likes.",
     "Top 3 winners will be decided on the basis of the judging panel and the number of likes on the Instagram post."
    ]
   },
   {
    "type": "h",
    "text": "Online — Contact"
   },
   {
    "type": "ul",
    "items": [
     "Aditya: 9102331766",
     "Roushani: 9110197055"
    ]
   },
   {
    "type": "h",
    "text": "Prizes (Both Events)"
   },
   {
    "type": "ul",
    "items": [
     "Winner: Delegate for Cerebrexia 2026",
     "2nd & 3rd runner up: Medals + Certificates"
    ]
   }
  ]
 },
 "Recycled Wonders (Waste Art)": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "The event will be conducted offline on 7 December 2026.",
     "Registration fee: 25 rupees.",
     "Participants are supposed to bring their own art and craft items as they will not be provided at the venue.",
     "Judging criteria: proper use of waste material, creativity, cleanliness, detailing, and overall visual impact.",
     "Decision of the judges will be final."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner: Delegate",
     "2nd & 3rd runner up: Medals and certificates"
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Saumya: 7080836790"
    ]
   }
  ]
 },
 "Cyber-Creation (Digital Art)": {
  "blocks": [
   {
    "type": "h",
    "text": "Event Details"
   },
   {
    "type": "ul",
    "items": [
     "Single round online inter-college competition.",
     "Registration closes on 6 December 2026.",
     "Entry Fee: 25 rupees.",
     "Register through the registration link on our Instagram page."
    ]
   },
   {
    "type": "h",
    "text": "Theme"
   },
   {
    "type": "p",
    "text": "Your imagination, no boundation.."
   },
   {
    "type": "h",
    "text": "Format"
   },
   {
    "type": "ol",
    "items": [
     "Submit artwork in JPEG/PDF format.",
     "Participants must send 3 progressive pictures of their artwork."
    ]
   },
   {
    "type": "h",
    "text": "Qualification Criteria"
   },
   {
    "type": "p",
    "text": "Art should be original. No AI-generated or specialized app content will be acceptable, and it leads to disqualification."
   },
   {
    "type": "h",
    "text": "Judging Criteria"
   },
   {
    "type": "p",
    "text": "Creativity, originality, theme relevance, visual appeal, technical execution, and likes."
   },
   {
    "type": "h",
    "text": "Final Decision"
   },
   {
    "type": "p",
    "text": "The judges’ decision will be final."
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Exciting prizes for all 3 winners!"
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Aditya: 9102331766",
     "Shipra: 9279176905",
     "Jagatjyoti: 6003364648"
    ]
   }
  ]
 },
 "Tee-Splash (T-Shirt Painting)": {
  "blocks": [
   {
    "type": "ul",
    "items": [
     "T-shirts and cup will be provided.",
     "Participants must bring other materials on their own, like brushes, markers, paints, pencils and any other required tools.",
     "No specific theme.",
     "A maximum of 2 participants are allowed per T-shirt.",
     "Entry Fee: Rs 50 per participant.",
     "The event will be conducted offline on 9 December 2026."
    ]
   },
   {
    "type": "h",
    "text": "Judging Criteria"
   },
   {
    "type": "ol",
    "items": [
     "Creativity",
     "Theme and concept",
     "Cleanliness and detailing",
     "Color handling",
     "Overall visual impact"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner: A delegate",
     "2nd & 3rd runner up: Medals and certificates"
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Shweta: 8409684445",
     "Rohit: 7633021784"
    ]
   }
  ]
 },
 "Magic Mask (Face Painting)": {
  "blocks": [
   {
    "type": "ul",
    "items": [
     "Participation is open to registered college students.",
     "Participants must complete their artwork within the allotted time.",
     "Designs must be original, appropriate, and theme-based.",
     "Offensive content and unfair practices are strictly prohibited.",
     "Judging will be based on creativity, originality, technique, and presentation.",
     "The judges’ decision will be final.",
     "Entry Fee: ₹25.",
     "The event will be conducted offline at IGIMS Patna on 10 December 2026."
    ]
   },
   {
    "type": "h",
    "text": "Themes"
   },
   {
    "type": "ul",
    "items": [
     "Mythology",
     "Optical Illusion",
     "Wildlife",
     "Sci fiction"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "ul",
    "items": [
     "Winner: A delegate",
     "2nd & 3rd runner up: Medals and certificates"
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Ankit: 7367820182"
    ]
   }
  ]
 },
 "Anatomical Body Painting": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "The competition will be conducted in offline mode on 8 December 2026 at IGIMS Patna Campus.",
     "Participants must create anatomical body art inspired by human anatomy, physiology, or related medical themes.",
     "All designs must be appropriate, respectful, and relevant to the theme of the competition.",
     "Participants will be provided with a paint set, a brush and water.",
     "Judging will be based on creativity, anatomical accuracy, artistic technique, neatness, and overall presentation.",
     "Participants must follow the instructions provided by the event coordinators.",
     "Entry Fee: ₹25.",
     "The winner will receive a delegate; 2nd and 3rd runner up will receive a medal and certificate."
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Aditya: 9102331766",
     "Shipra: 9279176905"
    ]
   }
  ]
 },
 "Abhinay": {
  "blocks": [
   {
    "type": "h",
    "text": "Rounds"
   },
   {
    "type": "p",
    "text": "Abhinay will be conducted in 2 stages."
   },
   {
    "type": "h",
    "text": "Stage 1 — Online Qualifying Round"
   },
   {
    "type": "ul",
    "items": [
     "Showcase your acting talent by submitting a performance video.",
     "Maximum duration: 2 minutes."
    ]
   },
   {
    "type": "h",
    "text": "Stage 2 — Offline Final Round"
   },
   {
    "type": "ul",
    "items": [
     "The top contestants will perform live at the auditorium, IGIMS Patna.",
     "Maximum performance duration: 20 minutes."
    ]
   },
   {
    "type": "h",
    "text": "Judging Criteria for Stage 1"
   },
   {
    "type": "ul",
    "items": [
     "Creativity",
     "Acting Skills",
     "Originality",
     "Presentation",
     "Likes on Instagram (if applicable)"
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "ul",
    "items": [
     "₹50 for solo entry.",
     "₹100 for group entry."
    ]
   },
   {
    "type": "h",
    "text": "Important Restrictions"
   },
   {
    "type": "ol",
    "items": [
     "Online Event: The performance video should not exceed 2 minutes.",
     "Offline Event: The live performance should not exceed 20 minutes.",
     "Types of Performances: Participants may perform a monologue, skit, mime, dramatic scene, or any other acting performance.",
     "Props and Costumes: Props and costumes are allowed, provided they are safe and appropriate. Participants have to bring their own props.",
     "Content Guidelines: Performances must be respectful and appropriate. No derogatory, offensive, or defamatory content targeting any individual or community will be entertained.",
     "Participation: Both individual and group participation are allowed."
    ]
   },
   {
    "type": "h",
    "text": "For Queries, Contact"
   },
   {
    "type": "ul",
    "items": [
     "Prateek: 8540949798",
     "Saurabh: 6204926608",
     "Minhaz Alam: 6205327996",
     "Riya: 9234535959"
    ]
   },
   {
    "type": "h",
    "text": "Follow Us"
   },
   {
    "type": "ul",
    "items": [
     "@igimsfest",
     "@abhinay_cerebrexia_"
    ]
   }
  ]
 },
 "Cricket": {
  "blocks": [
   {
    "type": "h",
    "text": "Men's Cricket"
   },
   {
    "type": "ul",
    "items": [
     "Each team will have a maximum of 15 (4 reserves) registered players exactly.",
     "Each game will be played with a red leather ball.",
     "Normal rules of ICC will be applied for the whole tournament.",
     "Scoring will be as per the ICC rule book of cricket.",
     "Teams will be awarded 2 points for a win, 1 point for a draw and no points for a loss.",
     "The decision of the umpire in all matters pertaining to the playing rules of an individual game is final."
    ]
   },
   {
    "type": "h",
    "text": "Men's — Duration of Matches"
   },
   {
    "type": "ul",
    "items": [
     "Group stage: 14 overs (4 over power play).",
     "Minimum 5 bowlers must be used, 1 bowler can bowl maximum 3 overs.",
     "Semifinal: same as group stage.",
     "Final: same as group stage.",
     "Draw games in semifinals and finals will further progress by super over as per the rules of ICC."
    ]
   },
   {
    "type": "h",
    "text": "Men's — Entry Fee"
   },
   {
    "type": "p",
    "text": "₹4500 per team (₹300 per person)"
   },
   {
    "type": "h",
    "text": "Women's Cricket"
   },
   {
    "type": "ul",
    "items": [
     "Each team will have a maximum of 8 (and 4 substitutes) registered players exactly.",
     "Each game will be played with a green tennis ball.",
     "Normal rules of ICC will be applied for the whole tournament.",
     "Scoring will be as per the ICC rule book of cricket.",
     "Teams will be awarded 2 points for a win, 1 point for a draw and no points for a loss.",
     "The decision of the umpire in all matters pertaining to the playing rules of an individual game is final."
    ]
   },
   {
    "type": "h",
    "text": "Women's — Duration of Matches"
   },
   {
    "type": "ul",
    "items": [
     "Group stage: 8 overs.",
     "1 bowler can bowl maximum 2 overs.",
     "Semifinal: same as group stage.",
     "Final: 10 overs (same rule as per the ICC).",
     "Draw games in semifinals and finals will further progress by super over as per the rules of ICC."
    ]
   },
   {
    "type": "h",
    "text": "Women's — Entry Fee"
   },
   {
    "type": "p",
    "text": "₹1200 per team (₹100 per person)"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificates, Cash Prize"
   }
  ]
 },
 "Football": {
  "blocks": [
   {
    "type": "h",
    "text": "Duration of Matches"
   },
   {
    "type": "ol",
    "items": [
     "Group stages: 60 minutes (2×30 minutes) game time, 10 minutes of half time.",
     "Semifinal: 60 minutes (2×30 minutes) game time, 10 minutes of half time.",
     "Final: 90 minutes (2×45 minutes) game time, 20 minutes of half time.",
     "Drawn games in the finals will be followed by 20 minutes extra time (2×10 minutes), 5 minutes of half time.",
     "Drawn games in the semifinal will be decided by 5 penalty kicks to each team."
    ]
   },
   {
    "type": "h",
    "text": "Match Rules"
   },
   {
    "type": "ul",
    "items": [
     "Group placing will be decided by points gained, followed by goal difference (goals scored subtracted by goals against), followed by goals scored, followed by head-to-head, followed by a toss.",
     "The decision of the referee in all matters pertaining to the playing rules of an individual game is final.",
     "Normal rules of FIFA will be applied for the whole tournament.",
     "Each team should carry their own balls for practice. No balls will be provided for the same."
    ]
   },
   {
    "type": "h",
    "text": "Guidelines"
   },
   {
    "type": "ol",
    "items": [
     "Players must wear proper football gear. Jerseys and studs are mandatory.",
     "A valid college ID card for every team member is mandatory during registration.",
     "All players in a team must belong to the same college. If any outsider is found, the entire team may be disqualified from the tournament.",
     "Multiple teams may register from the same college. However, a player cannot represent more than one team if multiple teams from the same college are registered.",
     "A maximum of 11 players + 4 rolling substitutes can register or participate in a team. Once registered, players cannot be changed.",
     "All teams must maintain order and discipline both on and off the field.",
     "The referee’s decision is final and binding. Aggressive or foul behaviour towards opponents or the referee will not be entertained.",
     "Teams must report 1 hour before their scheduled match.",
     "The organisers shall not be held responsible for any major or minor injuries or incidents sustained by players during the game, on or off the field. However, first-aid facilities will be available at the venue.",
     "The organisers reserve the right to change match dates and timings and reschedule fixtures as required.",
     "Teams will be awarded 3 points for a win, 1 point for a draw, and 0 points for a loss."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹3750 per team (₹250 per person)"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificates, Cash Prize"
   },
   {
    "type": "p",
    "text": "Note: Non-adherence to any of the guidelines mentioned above may lead to disqualification of team."
   }
  ]
 },
 "Volleyball": {
  "blocks": [
   {
    "type": "h",
    "text": "1. Team Composition"
   },
   {
    "type": "ul",
    "items": [
     "Teams consist of a total of 10 players in the squad and six players on the court at a time.",
     "A minimum of four players must be present to start a game.",
     "Substitutions are allowed during stoppages in play."
    ]
   },
   {
    "type": "h",
    "text": "2. Scoring"
   },
   {
    "type": "ul",
    "items": [
     "Matches will be played in a best-of-three sets format.",
     "Rally scoring is used, meaning a point is awarded on every serve.",
     "Sets are played to 25 points (with a 2-point advantage), and a third set (if needed) is played to 25 points.",
     "A team must win by at least 2 points. Semifinal and final will be played for 5 sets, 4 sets of 25 points and final set of 15 points. In the last set of each match court will be changed at half score."
    ]
   },
   {
    "type": "h",
    "text": "3. Serve"
   },
   {
    "type": "ul",
    "items": [
     "The server must stand behind the end line when serving.",
     "The serve must clear the net and land in the opposing team’s court."
    ]
   },
   {
    "type": "h",
    "text": "4. Play"
   },
   {
    "type": "ul",
    "items": [
     "Each team is allowed three hits to return the ball over the net.",
     "A player may not hit the ball twice consecutively (except for blocking)."
    ]
   },
   {
    "type": "h",
    "text": "5. Net Violations"
   },
   {
    "type": "ul",
    "items": [
     "Players may not touch the net during play.",
     "Crossing the centerline into the opponent’s side is prohibited."
    ]
   },
   {
    "type": "h",
    "text": "6. Substitutions"
   },
   {
    "type": "ul",
    "items": [
     "Substitutions are allowed but must be made through the back row players and during stoppages in play."
    ]
   },
   {
    "type": "h",
    "text": "7. Timeouts"
   },
   {
    "type": "ul",
    "items": [
     "Each team is allowed two timeouts per set of 1 min each."
    ]
   },
   {
    "type": "h",
    "text": "8. Deciding Sets"
   },
   {
    "type": "ul",
    "items": [
     "In the event of a tied match (1–1 in sets), a deciding third set is played to 25 points."
    ]
   },
   {
    "type": "h",
    "text": "9. Sportsmanship"
   },
   {
    "type": "ul",
    "items": [
     "All participants are expected to display good sportsmanship and respect for opponents and officials."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹1500 per team"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificate, Cash Prize"
   }
  ]
 },
 "Badminton": {
  "blocks": [
   {
    "type": "h",
    "text": "Events"
   },
   {
    "type": "ul",
    "items": [
     "Singles — male and female.",
     "Doubles — male and female.",
     "Mixed doubles."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹200 per person"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificates, Cash Prizes"
   },
   {
    "type": "h",
    "text": "Scoring System"
   },
   {
    "type": "ul",
    "items": [
     "All singles and doubles matches are the best of three games.",
     "The first side to 21 points wins a game.",
     "Point is scored on every serve and awarded to whichever side wins the rally. The winning side gets the next serve.",
     "If the score is 20–20, a side must win by two clear points to win the game. If it reaches 29–29, the first to get their 30th point wins."
    ]
   },
   {
    "type": "h",
    "text": "Changing of Ends"
   },
   {
    "type": "ul",
    "items": [
     "In badminton, players are required to change ends under specific conditions.",
     "They should change ends at the conclusion of the first game.",
     "If a third game is required, they should also change ends at the end of the second game.",
     "In the third game, the change of ends occurs when one side reaches a score of 11 points."
    ]
   },
   {
    "type": "h",
    "text": "Intervals"
   },
   {
    "type": "ul",
    "items": [
     "Players shall have a 60 seconds interval between two consecutive serves.",
     "A 2 minute interval between each set is allowed."
    ]
   },
   {
    "type": "h",
    "text": "Singles"
   },
   {
    "type": "ul",
    "items": [
     "The server serves from the appropriate service court at the start of the match (0–0) and when their score is level.",
     "If their score is odd, they serve from the left service court. If it is even, they serve from the right service court. These are some badminton singles service rules of scoring.",
     "After scoring a point, if the server prevails in the rally, the server then serves again from the secondary service court.",
     "The winner of a rally earns a point and takes over as the new server."
    ]
   },
   {
    "type": "h",
    "text": "Doubles"
   },
   {
    "type": "ul",
    "items": [
     "The service is sent to the player in alternate box.",
     "The server serves from the right service court at the start of the game and when the score is tied. The server serves from the left court when anything is strange.",
     "The serving side earns a point if it prevails in a rally and the same server then serves from the alternate service court.",
     "The point is awarded to the receiving side if the serving side loses the rally and the new service will begin from receiving side by the player alternate to the previous serve of same side.",
     "The players from receiving side will maintain their respective service court until new point to their team is awarded."
    ]
   }
  ]
 },
 "Kabaddi": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "Teams: Each team consists of 7 players on the field and 3 substitutes on the bench.",
     "Objective: The main objective is for a “raider” from one team to enter the opposing team’s half, tag one or more of their players, and return to their half without being tackled.",
     "The Raider: The raider must chant “Kabaddi, Kabaddi” continuously while in the opposing half to prove they are not inhaling. They can take a breath once they’ve tagged an opponent.",
     "Defenders: The opposing team’s players are defenders. They must try to tackle the raider before the raider returns to their own half.",
     "Tackling: A successful tackle is when a defender touches the raider and prevents them from returning to their half. The raider is declared “out.”",
     "Points: Points are awarded for each defender tagged by the raider. The team that successfully tackles the raider earns a point for each defender tagged.",
     "Raider out: If the raider is tackled and goes out of bounds or takes too long to return to their half, they are declared “out.”",
     "Revivals: When a defender is tagged by the raider, they are out, but they can be revived if their team successfully tags an opponent raider.",
     "All-out: If an entire defending team is declared “out” in a single raid, the opposing team earns two additional points, known as an “all-out.”",
     "Time limits: 40 minutes (2 halves of 20 minutes).",
     "Winning: The team with the most points at the end of the game or the first team to reach a predetermined number of points wins.",
     "Fouls: Players must play fairly, and fouls such as holding, kicking, or any form of unsportsmanlike conduct are penalized.",
     "Bonus: Rules of PKL will apply."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "ul",
    "items": [
     "Men: ₹1000 per team",
     "Women: ₹750 per team"
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Cash Prizes, Medals, Certificate"
   }
  ]
 },
 "Athletics": {
  "blocks": [
   {
    "type": "h",
    "text": "The 100 Meters"
   },
   {
    "type": "ol",
    "items": [
     "Starting position: Athletes begin the race in a crouched position with one foot forward and one foot back, in the starting blocks. They place their fingers or hands on the ground in front of the starting line.",
     "Starting commands: The race starts with a series of commands from the starter. These typically include “on your marks” (athletes get into the starting position), “set” (athletes raise their hips and get ready to sprint), and the firing of the starting gun or a sound signal.",
     "False starts: Athletes are allowed one false start without disqualification. If any athlete false starts again after the initial warning, they are disqualified from the race.",
     "Running lanes: Athletes must stay within their assigned lanes throughout the race. Running outside of your lane can result in disqualification.",
     "Finish line: The finish line is marked with a white line across the track. Athletes must cross this line to finish the race.",
     "Timing: Electronic timing systems are used to measure the athletes’ times with high precision.",
     "Winning: The first athlete to cross the finish line is the winner. The times of all participants are recorded.",
     "Records: World records and national records are kept for the 100 meters.",
     "Doping control: Athletes may be subject to doping control to ensure fair play and adherence to anti-doping regulations.",
     "Clothing and footwear: Athletes must adhere to specific rules regarding clothing and footwear, including the use of starting blocks."
    ]
   },
   {
    "type": "h",
    "text": "Shot Put — Throwing Rules"
   },
   {
    "type": "ul",
    "items": [
     "Technique: The shot must be put from the shoulder with one hand only. It should be held close to the neck and remain in that position throughout the motion, not dropping below shoulder height.",
     "Grip: Athletes can tape their fingertips but cannot wear gloves.",
     "Time limit: A competitor must begin the throwing motion within 60 seconds of their name being called."
    ]
   },
   {
    "type": "h",
    "text": "Discus Throw — General Rules"
   },
   {
    "type": "ul",
    "items": [
     "The throw must be made from a circle with a 2.5m diameter.",
     "The athlete cannot touch the top of the rim or the ground outside the circle at any point during the throw.",
     "The discus must land within the 34.92° landing sector marked on the field.",
     "The thrower must remain in the circle until the discus has landed. Once the discus has landed, the thrower must exit the circle from the back half."
    ]
   },
   {
    "type": "h",
    "text": "Discus Throw — Fouls"
   },
   {
    "type": "ul",
    "items": [
     "Touching the ground outside the circle before the discus lands.",
     "Stepping out of the circle from the front half before the discus lands.",
     "Touching the top of the throwing circle’s rim.",
     "The discus landing outside the designated 34.92° sector.",
     "Stepping into the circle before the announcer calls the athlete’s name."
    ]
   },
   {
    "type": "h",
    "text": "Long Jump — Key Rules"
   },
   {
    "type": "ul",
    "items": [
     "Take-off: Athletes must take off from the runway without touching the ground beyond the take-off board.",
     "Foul line: The take-off board has a foul line at its end. Stepping over this line is a foul.",
     "Measurement: The jump is measured from the foul line to the closest point of the mark made in the sand upon landing.",
     "Landing: The athlete must land in the sandpit. Stepping back in the sand after landing or falling back with your hands behind you are fouls.",
     "Attempts: Competitors are given a set number of attempts, with the best legal jump counting as their score.",
     "Time limit: An athlete must begin their jump within a one-minute time limit after their name is called.",
     "Wind: For a jump to be considered for record purposes, the wind speed must not exceed 2 meters per second."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹100 per person"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificate, Cash Prize"
   }
  ]
 },
 "Carrom": {
  "blocks": [
   {
    "type": "h",
    "text": "Setup"
   },
   {
    "type": "ol",
    "items": [
     "Board and pieces: The board has 9 pieces of each color (usually black and white) and a red piece called the “Queen.”",
     "Formation: The pieces are arranged in the center in a circular formation with the Queen in the middle."
    ]
   },
   {
    "type": "h",
    "text": "Objective"
   },
   {
    "type": "p",
    "text": "The goal is to score points by sinking your pieces (either black or white) into the pockets, and ultimately to sink the Queen."
   },
   {
    "type": "h",
    "text": "Gameplay"
   },
   {
    "type": "ol",
    "items": [
     "Turns: Players take turns striking their pieces with a striker.",
     "Striking: You can strike the striker with your finger to hit your pieces. The striker must touch your pieces first.",
     "Pocketing pieces: If you successfully pocket one of your pieces, you continue your turn. If you miss, the turn passes to the other player.",
     "Sinking the Queen: To claim the Queen, you must sink it and then sink one of your pieces in the next turn. If you fail, the Queen is returned to the center."
    ]
   },
   {
    "type": "h",
    "text": "Fouls"
   },
   {
    "type": "ul",
    "items": [
     "Pocketing the striker: If you pocket the striker, you lose one of your pieces.",
     "Incorrect strike: Hitting the opponent’s pieces first is a foul, and the turn passes."
    ]
   },
   {
    "type": "h",
    "text": "Winning"
   },
   {
    "type": "p",
    "text": "The game ends when a player has pocketed all their pieces and the Queen according to the rules. Points can also be counted based on pieces left on the board for scoring."
   },
   {
    "type": "h",
    "text": "Scoring"
   },
   {
    "type": "p",
    "text": "Players can keep track of scores based on pieces pocketed and any penalties incurred."
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹50 per person"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificate, Cash Prize"
   }
  ]
 },
 "Rubik's Mania": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "Scrambling: Before each solve, the cube is scrambled randomly using a computer-generated algorithm.",
     "Solving time: Competitors have a maximum amount of time (usually 15 seconds) to inspect the cube before starting their solve.",
     "Solving: The competitor starts the solve by placing their hands on a timer pad. They must then solve the cube as quickly as possible.",
     "Stopping the timer: The timer stops automatically when the cube is solved. Competitors are also allowed to manually stop the timer when they believe they have completed the solve.",
     "Average of 3: A competitor’s result is an average time of 3 solves.",
     "Penalties: Penalties can be added to a solve time for various infractions, such as using an incorrect method, making extra moves, or performing illegal moves.",
     "Inspection: A competitor may not touch the cube during the inspection phase after the solve begins.",
     "Cube integrity: The cube must be a standard Rubik’s Cube, and it is subject to inspection to ensure it is not modified or tampered with.",
     "Disqualification: Competitors can be disqualified for violating rules or attempting to cheat.",
     "Cube will be 3×3.",
     "There will be 2 rounds. A competitor can use only the beginners method to solve for round 1. And top 5 will qualify for 2nd round. And qualifier can use any method to solve the cube in 2nd round."
    ]
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificate, Cash Prize"
   }
  ]
 },
 "BGMI": {
  "blocks": [
   {
    "type": "ol",
    "items": [
     "A player can register from one squad only.",
     "Groups will be decided randomly.",
     "Emulator is not allowed. (Players can use mobile or tab)",
     "If caught cheating, will result in direct disqualification of team.",
     "Matches will start on scheduled time, so join the lobby on time.",
     "Replacement will be allowed in emergency cases. Contact coordinators for that.",
     "In case of tie, finish point will be prioritized."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹200 per squad"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificate, Cash Prize"
   }
  ]
 },
 "Table Tennis": {
  "blocks": [
   {
    "type": "h",
    "text": "Events"
   },
   {
    "type": "ul",
    "items": [
     "Singles — Men, Women",
     "Doubles",
     "Mixed Doubles"
    ]
   },
   {
    "type": "h",
    "text": "Guidelines"
   },
   {
    "type": "ol",
    "items": [
     "Table size: A standard table tennis table is 9 feet long, 5 feet wide, and 2.5 feet high (2.74m × 1.525m × 76cm).",
     "Equipment: Players use a lightweight ball and paddles (also known as rackets or bats) with rubber on both sides.",
     "Scoring: A game will be played to 11 points, and a player must win by a margin of at least 2 points.",
     "Serve: The serve must be hit from an open palm, and the ball must bounce once on the server’s side of the table before clearing the net and landing in the opponent’s side. The server must alternate serving diagonally. Serve changes after 2 points.",
     "Rally: Players take turns hitting the ball over the net. The ball must bounce once on each side of the table during a rally.",
     "Let: If a point is interrupted due to outside interference or an unexpected event, a let is called, and the point is replayed.",
     "Point scoring: Points are awarded when one player fails to return the ball according to the rules (e.g., it lands out of bounds, doesn’t clear the net, or is hit twice in a row by a player).",
     "Doubles: In doubles play, each team alternates hitting the ball, and the ball must cross the net diagonally.",
     "Deuce: When the score reaches 10–10, players continue until one player leads by 2 points until 15 points."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹150 per person"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificate, Cash Prize"
   }
  ]
 },
 "Chess": {
  "blocks": [
   {
    "type": "h",
    "text": "Fair Play & General Rules for Online Rounds"
   },
   {
    "type": "ul",
    "items": [
     "Entry requirements: A player should have played at least 10 rated blitz games to enter the tournament.",
     "We will not be responsible for any network issues a player may encounter.",
     "Cheating is strictly prohibited, including using cheat engines or external help. Players found to be abusing this policy will be disqualified and will be forbidden from participating in future tournaments conducted by Lichess.org.",
     "Allegations of suspected players must be reported to the organizers personally. The organizers will manually analyze the games by comparing them with their previous available games, and appropriate actions will be taken.",
     "In case of any observed discrepancy, the organizing committee’s decision will be final."
    ]
   },
   {
    "type": "h",
    "text": "Entry Fee"
   },
   {
    "type": "p",
    "text": "₹100 per person"
   },
   {
    "type": "h",
    "text": "Prizes"
   },
   {
    "type": "p",
    "text": "Medals, Certificate, Cash Prize"
   }
  ]
 },
 "The Desi Soiree!! (Prom Night 26)": {
  "blocks": [
   {
    "type": "p",
    "text": "Shaadi Season Meets Prom Night! Step into the Spotlight, Dulha-Dulhan Style! Get ready for an evening straight out of a Bollywood wedding! From glamorous ramp walks to dance-floor madness, bring your shaadi vibes, dress to impress and celebrate the night in full wedding style!"
   },
   {
    "type": "h",
    "text": "1. Entry & Registration"
   },
   {
    "type": "ul",
    "items": [
     "Entry to Prom Night is FREE for all students.",
     "Registration is mandatory for students participating in the Prom Fun Games.",
     "Registration fee: Singles — ₹50 | Couples — ₹100.",
     "Registration is required to compete for the titles of Prom King and Prom Queen and win exciting gift hampers.",
     "Limited couple registrations are available, so register early!"
    ]
   },
   {
    "type": "h",
    "text": "2. Event Highlights"
   },
   {
    "type": "ul",
    "items": [
     "Glamorous Ramp Walk – Bring your wedding guest fashion!",
     "Fun Games for Singles & Couples",
     "Dance over the beats – Time to show off your thumkas!",
     "Food & Drinks Stalls",
     "Mehndi Stalls – Get your hands wedding-ready!",
     "Jhumka stall – Get her jhumkas and she is yours forever"
    ]
   },
   {
    "type": "h",
    "text": "3. Fun Games & Titles"
   },
   {
    "type": "ul",
    "items": [
     "Both singles and couples can participate in the fun games.",
     "Participants must complete their registration to be eligible for the competitions.",
     "Winners will be crowned: PROM KING and PROM QUEEN.",
     "Exciting gift hampers await the winners!"
    ]
   },
   {
    "type": "h",
    "text": "4. Event Details & Dress Code"
   },
   {
    "type": "ul",
    "items": [
     "Date: 17 December 2026",
     "Venue: IGIMS Campus",
     "Dress Code: We invite everyone to adorn themselves in their finest traditional attires on the evening of the prom."
    ]
   },
   {
    "type": "h",
    "text": "5. A Little Shaadi Invitation & Contact Details"
   },
   {
    "type": "p",
    "text": "So, get your wedding fits ready, bring your dancing shoes and arrive with your best baraati energy! For registration and further queries, contact the organising team:"
   },
   {
    "type": "ul",
    "items": [
     "Supriya Raj: +91 87899 58960",
     "Nishant Kumar: +91 91281 92505",
     "Shweta Hansika: +91 84096 84445"
    ]
   },
   {
    "type": "tag",
    "text": "Whether you're a dulha, dulhan, baraati or just here for the band-baaja, there's a place for everyone! Let's make this Prom Night a shaandaar shaadi celebration to remember!"
   }
  ]
 }
};
