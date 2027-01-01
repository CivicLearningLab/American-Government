/* Philadelphia 1787: game content.
   Everything a teacher might want to edit lives in this file: states, goals, quotes, images, votes and the
   positions computer delegates take. The screens in app.js read from it. */
window.P87 = window.P87 || {};

P87.IMG = {
  indhall: ['img/indhall.jpg', 'Independence Hall, a red brick building with a white clock tower', 'Independence Hall in Philadelphia, called the Pennsylvania State House in 1787.', 'Photo: Rdsmith4, CC BY-SA 2.5, via Wikimedia Commons.'],
  assembly: ['img/assembly.jpg', 'The Assembly Room with green-covered tables and Windsor chairs', 'The Assembly Room in Independence Hall, where the Convention met from May to September 1787.', 'Photo: Rdsmith4, CC BY-SA 2.5, via Wikimedia Commons.'],
  washington: ['img/washington.jpg', 'Portrait of George Washington', 'George Washington, painted by Gilbert Stuart in about 1796. The Convention chose him as its president.', 'Clark Art Institute. Public domain, via Wikimedia Commons.'],
  madison: ['img/madison.jpg', 'Portrait of James Madison', 'James Madison of Virginia, painted by Gilbert Stuart around 1804. His notes are our best record of the debates.', 'Public domain, via Wikimedia Commons.'],
  sherman: ['img/sherman.jpg', 'Portrait of Roger Sherman in a red coat', 'Roger Sherman of Connecticut, painted by Ralph Earl in about 1775.', 'Yale University Art Gallery. Public domain, via Wikimedia Commons.'],
  mason: ['img/mason.jpg', 'Portrait of George Mason', 'George Mason of Virginia, a copy by Dominic Boudet after a 1750 portrait by John Hesselius.', 'Public domain, via Wikimedia Commons.'],
  morris: ['img/morris.jpg', 'Engraved portrait of Gouverneur Morris', 'Gouverneur Morris of Pennsylvania, who wrote the final wording of the Constitution. Engraving by J. Rogers.', 'Public domain, via Wikimedia Commons.'],
  wheatley: ['img/wheatley.jpg', 'Engraving of Phillis Wheatley writing at a desk', 'Phillis Wheatley, from the front of her 1773 book of poems. The engraving is credited to Scipio Moorhead.', 'Public domain, via Wikimedia Commons.'],
  medallion: ['img/medallion.jpg', 'A kneeling man in chains with the words Am I not a man and a brother', 'The antislavery medallion first made at Josiah Wedgwood’s pottery in 1787, the same year as the Convention.', 'Public domain, via Wikimedia Commons.'],
  articles: ['img/articles.jpg', 'First page of the Articles of Confederation', 'The first page of the Articles of Confederation, the plan of government the Convention replaced.', 'National Archives. Public domain, via Wikimedia Commons.'],
  const1: ['img/const1.jpg', 'First page of the Constitution with We the People in large script', 'The first page of the Constitution as signed on September 17, 1787.', 'National Archives. Public domain, via Wikimedia Commons.'],
  signing: ['img/signing.jpg', 'Painting of delegates signing the Constitution', 'Scene at the Signing of the Constitution of the United States, painted by Howard Chandler Christy in 1940.', 'Architect of the Capitol. Public domain, via Wikimedia Commons.']
};

/* 12 states. Rhode Island stayed home. big = gets a second delegate seat when the class is large enough.
   pop and enslaved are from the 1790 census (Massachusetts includes Maine, which was part of it then). */
P87.STATES = [
  { id: 'NH', name: 'New Hampshire', region: 'North', size: 'small', pop: 141885, enslaved: 158, late: true,
    delegates: ['John Langdon', 'Nicholas Gilman'], people: ['A Portsmouth shipbuilder who wants one national trade policy', 'A hill farmer who fears high taxes', 'A settler on the edge of the White Mountains', 'About 160 people were held in slavery here in 1790'],
    goals: ['equal_senate', 'congress_trade', 'ratify_ninth'] },
  { id: 'MA', name: 'Massachusetts', region: 'North', size: 'large', big: true, pop: 475327, enslaved: 0,
    delegates: ['Elbridge Gerry', 'Rufus King', 'Nathaniel Gorham', 'Caleb Strong'], people: ['A Boston merchant who lost trade with Britain', 'A farmer who marched with Daniel Shays over debts and taxes', 'A settler in the District of Maine', 'Courts here ended slavery in the 1780s, after suits by enslaved people such as Elizabeth Freeman'],
    goals: ['house_population', 'congress_trade', 'strong_tax'] },
  { id: 'CT', name: 'Connecticut', region: 'North', size: 'small', pop: 237946, enslaved: 2764,
    delegates: ['Roger Sherman', 'Oliver Ellsworth', 'William Samuel Johnson'], people: ['A New Haven merchant squeezed by New York’s import taxes', 'A farmer who wants low taxes', 'A family moving west to the Western Reserve', 'About 2,800 people were held in slavery here in 1790, with gradual emancipation under way'],
    goals: ['equal_senate', 'compromise', 'congress_trade'] },
  { id: 'NY', name: 'New York', region: 'North', size: 'mid', pop: 340120, enslaved: 21324,
    delegates: ['Alexander Hamilton', 'Robert Yates', 'John Lansing Jr.'], people: ['A Manhattan merchant who wants a strong national government', 'A Hudson Valley landlord who likes New York’s own import taxes', 'A settler near the Mohawk River', 'About 21,000 people were held in slavery here in 1790'],
    goals: ['equal_senate', 'state_power', 'bill_of_rights'] },
  { id: 'NJ', name: 'New Jersey', region: 'North', size: 'small', pop: 184139, enslaved: 11423,
    delegates: ['William Paterson', 'David Brearley', 'William Livingston'], people: ['A ferry owner taxed by both New York and Pennsylvania', 'A farmer near Trenton', 'A miller on the Delaware River', 'About 11,000 people were held in slavery here in 1790'],
    goals: ['nj_plan', 'equal_senate', 'congress_trade'] },
  { id: 'PA', name: 'Pennsylvania', region: 'North', size: 'large', big: true, pop: 434373, enslaved: 3737,
    delegates: ['Benjamin Franklin', 'James Wilson', 'Gouverneur Morris', 'Robert Morris'], people: ['A Philadelphia printer and shopkeeper', 'A German-speaking farmer in Lancaster County', 'A frontier settler near Pittsburgh', 'About 3,700 people were held in slavery here in 1790, under a 1780 gradual abolition law'],
    goals: ['virginia_plan', 'house_population', 'single_exec'] },
  { id: 'DE', name: 'Delaware', region: 'North', size: 'small', pop: 59094, enslaved: 8887,
    delegates: ['John Dickinson', 'George Read', 'Gunning Bedford Jr.'], people: ['A Wilmington miller who ships flour', 'A small farmer worried big states will swallow Delaware', 'A ship pilot on the Delaware Bay', 'About 8,900 people were held in slavery here in 1790'],
    goals: ['equal_senate', 'nj_plan', 'ratify_first'] },
  { id: 'MD', name: 'Maryland', region: 'South', size: 'mid', pop: 319728, enslaved: 103036,
    delegates: ['Luther Martin', 'James McHenry', 'Daniel of St. Thomas Jenifer'], people: ['A Baltimore merchant', 'A tobacco planter on the Eastern Shore', 'A wheat farmer in the western hills', 'About 103,000 people were held in slavery here in 1790'],
    goals: ['equal_senate', 'state_power', 'end_trade'] },
  { id: 'VA', name: 'Virginia', region: 'South', size: 'large', big: true, pop: 747610, enslaved: 292627,
    delegates: ['George Washington', 'James Madison', 'Edmund Randolph', 'George Mason'], people: ['A Norfolk merchant', 'A tobacco planter on the James River', 'A settler in the Kentucky country', 'About 293,000 people were held in slavery here in 1790, the most of any state'],
    goals: ['virginia_plan', 'house_population', 'end_trade'] },
  { id: 'NC', name: 'North Carolina', region: 'South', size: 'mid', big: true, pop: 393751, enslaved: 100783,
    delegates: ['William Blount', 'Hugh Williamson', 'Richard Dobbs Spaight'], people: ['A Wilmington merchant who ships tar and turpentine', 'A small farmer in the Piedmont', 'A settler across the mountains in the Tennessee country', 'About 101,000 people were held in slavery here in 1790'],
    goals: ['house_population', 'state_power', 'single_exec'] },
  { id: 'SC', name: 'South Carolina', region: 'South', size: 'mid', pop: 249073, enslaved: 107094,
    delegates: ['John Rutledge', 'Charles Pinckney', 'Charles Cotesworth Pinckney', 'Pierce Butler'], people: ['A Charleston merchant who ships rice and indigo', 'A rice planter in the Lowcountry', 'A farmer in the backcountry', 'About 107,000 people were held in slavery here in 1790, a majority on the coast'],
    goals: ['house_population', 'state_power', 'strong_tax'] },
  { id: 'GA', name: 'Georgia', region: 'South', size: 'small', pop: 82548, enslaved: 29264,
    delegates: ['Abraham Baldwin', 'William Few', 'William Houstoun'], people: ['A Savannah merchant', 'A planter on the coast', 'A settler on the Creek and Cherokee frontier who wants federal troops', 'About 29,000 people were held in slavery here in 1790'],
    goals: ['strong_army', 'house_population', 'state_power'] }
];
P87.RI = { id: 'RI', name: 'Rhode Island', note: 'Stayed home. Rhode Island refused to send delegates.' };

/* Secret goals. pts 0 = instruction your legislature gave, kept for history, never scored. */
P87.GOALS = {
  equal_senate: { text: 'Every state gets an equal vote in at least one house of Congress.', pts: 1 },
  house_population: { text: 'Seats in at least one house are based on population.', pts: 1 },
  virginia_plan: { text: 'The Convention starts from the Virginia Plan.', pts: 1 },
  nj_plan: { text: 'The Convention starts from the New Jersey Plan, which keeps one vote per state.', pts: 1 },
  compromise: { text: 'Break the deadlock on representation with a compromise both sides accept.', pts: 1 },
  congress_trade: { text: 'Congress gets the power to regulate trade between the states and with other nations.', pts: 1 },
  strong_tax: { text: 'Congress gets the power to tax, so the nation can pay its war debts.', pts: 1 },
  strong_army: { text: 'Congress can raise an army to defend the frontier.', pts: 1 },
  single_exec: { text: 'One person, not a council, runs the executive branch.', pts: 1 },
  state_power: { text: 'Congress is NOT given the open-ended Necessary and Proper Clause.', pts: 1 },
  bill_of_rights: { text: 'Refuse to sign unless the Constitution protects individual rights.', pts: 1 },
  ratify_first: { text: 'Your state is the first to ratify.', pts: 1 },
  ratify_ninth: { text: 'Your state casts the deciding ninth vote to ratify.', pts: 1 },
  end_trade: { text: 'Congress gets the power to end the importation of enslaved people.', pts: 1 },
};

P87.ISSUES = [
  { id: 'rep', label: 'Representation', blurb: 'Who gets how many votes in Congress' },
  { id: 'exec', label: 'The executive', blurb: 'Who runs the government day to day' },
  { id: 'tax', label: 'Taxes', blurb: 'Whether Congress can tax, and how' },
  { id: 'trade', label: 'Trade', blurb: 'Who controls trade between states and with other nations' },
  { id: 'slavery', label: 'Slavery', blurb: 'How enslaved people are counted, and the slave trade' },
  { id: 'states', label: 'State power', blurb: 'How much power the states keep' }
];

/* Sample class: first names and last initials only. The teacher's real roster replaces this. */
P87.ROSTER = ['Avery M.', 'Ben T.', 'Caleb R.', 'Dani S.', 'Eli W.', 'Grace H.', 'Hannah P.', 'Isaac L.', 'Jada K.', 'Luke B.', 'Maya C.', 'Noah F.', 'Olivia G.', 'Sam D.', 'Tess J.', 'Zoe N.', 'Aiden P.', 'Bella R.', 'Carter S.', 'Chloe V.', 'Drew A.', 'Emma K.', 'Gabe O.', 'Ivy M.', 'Jack E.', 'Lily W.', 'Mason Y.', 'Nora B.', 'Owen H.', 'Ruby C.', 'Seth G.', 'Taylor F.', 'Wyatt D.', 'Ella J.', 'Reid L.'];

P87.BLOCS = [
  { id: 'large', name: 'Large-state bloc', color: '#b5452f', members: ['MA', 'PA', 'VA', 'NC', 'SC', 'GA'], pitch: 'More people should mean more votes.',
    wants: ['Seats in Congress based on population', 'A strong national government that acts directly on people', 'Starting from the Virginia Plan'] },
  { id: 'small', name: 'Small-state bloc', color: '#2f6f8f', members: ['NH', 'CT', 'NY', 'NJ', 'DE', 'MD'], pitch: 'Every state is equal, so every state gets an equal vote.',
    wants: ['An equal vote for every state, as under the Articles', 'Protection from being outvoted by three or four big states', 'Starting from the New Jersey Plan'] }
];

/* Votes. npc maps state to its 1787 position. Missing state = absent or not yet arrived.
   real tells students how it actually went. */
P87.VOTES = {
  plan: {
    q: 'Which plan should the Convention start from?',
    opts: [{ id: 'va', label: 'The Virginia Plan', sub: 'A new national government; seats in both houses by population' }, { id: 'nj', label: 'The New Jersey Plan', sub: 'Fix the Articles; every state keeps one equal vote' }],
    npc: { MA: 'va', CT: 'va', PA: 'va', VA: 'va', NC: 'va', SC: 'va', GA: 'va', NY: 'nj', NJ: 'nj', DE: 'nj', MD: 'divided' },
    real: 'The Virginia Plan became the Convention’s starting point. It gave states with more people more votes in Congress, so large states liked it. On June 19, 1787, seven states voted to keep working from it. New York, New Jersey and Delaware voted no, and Maryland was divided.'
  },
  senate: {
    q: 'How should states be represented in the Senate?',
    opts: [{ id: 'pop', label: 'By population', sub: 'Bigger states get more senators' }, { id: 'equal', label: 'Equally', sub: 'Every state gets the same number of senators' }],
    npc: { MA: 'pop', PA: 'pop', VA: 'pop', NC: 'pop', SC: 'pop', CT: 'equal', NY: 'equal', NJ: 'equal', DE: 'equal', MD: 'equal', GA: 'divided' },
    real: 'On July 2, 1787, this vote tied 5 to 5, with Georgia divided. The Convention sent the problem to a Grand Committee, one delegate from each state.'
  },
  compromise: {
    q: 'Accept the Grand Committee’s compromise?',
    opts: [{ id: 'yes', label: 'Accept it' }, { id: 'no', label: 'Reject it' }],
    npc: { CT: 'yes', NJ: 'yes', DE: 'yes', MD: 'yes', NC: 'yes', PA: 'no', VA: 'no', SC: 'no', GA: 'no', MA: 'divided' },
    real: 'On July 16, 1787, the Great Compromise passed 5 to 4, with Massachusetts divided. New York’s delegates had gone home and New Hampshire’s had not yet arrived.'
  },
  exec_one: {
    q: 'One president, or a council of three?', short: 'Who leads',
    opts: [{ id: 'one', label: 'One president' }, { id: 'council', label: 'A council of three' }],
    npc: { MA: 'one', CT: 'one', PA: 'one', VA: 'one', NC: 'one', SC: 'one', GA: 'one', NY: 'council', DE: 'council', MD: 'council' },
    real: 'On June 4, 1787, seven states voted for a single executive and three voted for more than one.'
  },
  exec_term: {
    q: 'How long is the term?', short: 'Term',
    opts: [{ id: '4', label: '4 years, can run again' }, { id: '7', label: '7 years, one term only' }, { id: 'life', label: 'For life, during good behavior' }],
    npc: { NH: '4', MA: '4', CT: '4', NY: '4', NJ: '4', PA: '4', DE: '4', MD: '4', VA: '4', NC: '7', SC: '7', GA: '4' },
    real: 'For most of the summer the plan was one seven-year term. In September the Convention switched to four years with no limit on re-election. Hamilton had proposed a term for life.'
  },
  exec_choose: {
    q: 'Who chooses the president?', short: 'Chosen by',
    opts: [{ id: 'congress', label: 'Congress' }, { id: 'people', label: 'The people, directly' }, { id: 'electors', label: 'Electors chosen in each state' }],
    npc: { NH: 'electors', MA: 'electors', CT: 'electors', NY: 'electors', NJ: 'electors', PA: 'electors', DE: 'electors', MD: 'electors', VA: 'electors', NC: 'congress', SC: 'congress', GA: 'electors' },
    real: 'On September 6, 1787, the Convention approved the Electoral College, 9 states to 2. North and South Carolina wanted Congress to choose.'
  },
  exec_veto: {
    q: 'Can the president veto laws?', short: 'Veto',
    opts: [{ id: 'none', label: 'No veto' }, { id: 'override', label: 'A veto Congress can override with two-thirds' }, { id: 'absolute', label: 'A veto that is final' }],
    npc: { NH: 'override', MA: 'override', CT: 'override', NY: 'override', NJ: 'override', PA: 'override', DE: 'override', MD: 'override', VA: 'override', NC: 'override', SC: 'override', GA: 'override' },
    real: 'On June 4, 1787, every state voted against a final veto. The Convention chose a veto Congress can override, first with three-fourths, and in September with two-thirds.'
  },
  count: {
    q: 'When seats in the House are handed out, how should enslaved people be counted?', personal: true,
    opts: [{ id: 'full', label: 'Count them fully' }, { id: '35', label: 'Count three of every five' }, { id: 'none', label: 'Do not count them' }],
    npc: { NH: '35', MA: '35', CT: '35', NY: '35', NJ: 'none', PA: '35', DE: 'none', MD: '35', VA: '35', NC: '35', SC: 'full', GA: 'full' },
    real: 'On July 11, 1787, a motion to count enslaved people fully failed, with only Delaware, South Carolina and Georgia in favor. On July 12 the Convention adopted the three-fifths rule for seats and direct taxes.'
  },
  trade: {
    q: 'May Congress ban the importing of enslaved people?', personal: true,
    opts: [{ id: 'now', label: 'Yes, as soon as it wants' }, { id: '1808', label: 'Yes, but not before 1808' }, { id: 'never', label: 'No, never' }],
    npc: { NH: '1808', MA: '1808', CT: '1808', MD: '1808', NC: '1808', SC: '1808', GA: '1808', NJ: 'now', PA: 'now', DE: 'now', VA: 'now' },
    real: 'On August 25, 1787, the Convention voted 7 to 4 to stop Congress from banning the slave trade before 1808. Congress banned it as soon as it could, starting January 1, 1808.'
  },
  necprop: {
    q: 'Add the Necessary and Proper Clause, letting Congress make all laws needed to carry out its powers?',
    opts: [{ id: 'yes', label: 'Yes, add it' }, { id: 'no', label: 'No, list every power' }],
    npc: { NH: 'yes', MA: 'yes', CT: 'yes', NY: 'yes', NJ: 'yes', PA: 'yes', DE: 'yes', MD: 'yes', VA: 'yes', NC: 'yes', SC: 'yes', GA: 'yes' },
    real: 'On August 20, 1787, the clause passed with no state voting against it. The fight over what it means started a few years later, over a national bank.'
  },
  preamble: {
    q: 'Which Preamble should go in the final draft?',
    npc: {},
    real: 'The Committee of Style, led by Gouverneur Morris, changed “We the People of the States of New Hampshire, Massachusetts…” to “We the People of the United States.”'
  },
  sign: {
    q: 'Sign the Constitution, or refuse?',
    opts: [{ id: 'sign', label: 'Sign it' }, { id: 'refuse', label: 'Refuse to sign' }],
    real: 'On September 17, 1787, 39 delegates signed. Three who stayed to the end refused: George Mason and Edmund Randolph of Virginia, and Elbridge Gerry of Massachusetts.'
  },
  ratify: {
    q: 'Your state’s ratifying convention meets. How does your state vote?',
    opts: [{ id: 'yes', label: 'Ratify' }, { id: 'no', label: 'Reject' }],
    real: 'Delaware ratified first, on December 7, 1787. New Hampshire was the ninth state, on June 21, 1788, which put the Constitution into effect. Rhode Island was last, in 1790.'
  }
};

/* Real ratification order and margins, used by computer delegates. */
P87.RATIFY = [
  ['DE', 'December 7, 1787', '30–0'], ['PA', 'December 12, 1787', '46–23'], ['NJ', 'December 18, 1787', '38–0'],
  ['GA', 'January 2, 1788', '26–0'], ['CT', 'January 9, 1788', '128–40'], ['MA', 'February 6, 1788', '187–168'],
  ['MD', 'April 28, 1788', '63–11'], ['SC', 'May 23, 1788', '149–73'], ['NH', 'June 21, 1788', '57–47'],
  ['VA', 'June 25, 1788', '89–79'], ['NY', 'July 26, 1788', '30–27'], ['NC', 'November 21, 1789', '194–77']
];

/* Grand Committee terms for the compromise table. L = how the large states feel, S = the small states. */
P87.TERMS = [
  { id: 'senate_pop', text: 'Senate seats are also based on population', L: 3, S: -4 },
  { id: 'house_pop', text: 'House seats are based on population', L: 3, S: 0, real: true },
  { id: 'one_house', text: 'One house only, one vote per state', L: -4, S: 2 },
  { id: 'money', text: 'Tax and spending bills must start in the House', L: 2, S: -1, real: true },
  { id: 'merge', text: 'Redraw the map into 13 equal-sized states', L: -2, S: 1, note: 'David Brearley of New Jersey really suggested this.' },
  { id: 'senate_eq', text: 'Each state gets an equal vote in the Senate', L: -1, S: 3, real: true },
  { id: 'ratio', text: 'One House member for every 40,000 people', L: 1, S: 0, real: true }
];

P87.POWERS = [
  { id: 'borrow', text: 'Borrow money', ok: true },
  { id: 'nobility', text: 'Grant titles of nobility', ok: false, why: 'Article I, Section 9 forbids it.' },
  { id: 'war', text: 'Declare war', ok: true },
  { id: 'post', text: 'Set up post offices and post roads', ok: true },
  { id: 'schools', text: 'Run the public schools', ok: false, why: 'Left to the states and the people.' },
  { id: 'tax', text: 'Lay and collect taxes', ok: true },
  { id: 'coin', text: 'Coin money', ok: true },
  { id: 'exports', text: 'Tax goods shipped out of a state', ok: false, why: 'Southern states won a ban on export taxes.' },
  { id: 'trade', text: 'Regulate trade with other nations and among the states', ok: true },
  { id: 'army', text: 'Raise and support armies', ok: true }
];

P87.PREAMBLE = {
  openings: [
    { id: 'states', text: 'We the People of the States of New Hampshire, Massachusetts, Rhode Island, Connecticut, New York, New Jersey, Pennsylvania, Delaware, Maryland, Virginia, North Carolina, South Carolina, and Georgia,', note: 'The August draft. Risky: what if a state never ratifies?' },
    { id: 'people', text: 'We the People of the United States,', note: 'Morris’s final wording.' },
    { id: 'states2', text: 'We the States, united in a firm league of friendship,', note: 'Sounds like the Articles.' }
  ],
  goals: ['form a more perfect Union', 'establish Justice', 'insure domestic Tranquility', 'provide for the common defence', 'promote the general Welfare', 'secure the Blessings of Liberty to ourselves and our Posterity'],
  decoys: ['protect the rights of the several States above all', 'pay the debts of the late war and no more'],
  closing: 'do ordain and establish this Constitution for the United States of America.'
};

P87.ARTICLES_FIX = [
  ['Congress could not tax. It could only ask states for money.', 'Congress may lay and collect taxes.'],
  ['There was no president to carry out the laws.', 'One president heads the executive branch.'],
  ['There were no national courts.', 'A Supreme Court, and lower courts Congress creates.'],
  ['Congress could not regulate trade between states.', 'Congress regulates trade among the states.'],
  ['Changing the Articles took all 13 states.', 'Amendments need three-fourths of the states.']
];

/* Quick message buttons, by step. */
P87.QUICK = {
  default: ['Will {state} stand with us?', 'We’ll trade our vote on trade for yours on representation.', 'What does your legislature want most?'],
  rep: ['Small states need an equal Senate. Are you with us?', 'Seats by population is fair. Vote with the large states.'],
  exec: ['One president gives energy and responsibility.', 'One president sounds like a king to me.'],
  sign: ['Will you sign?', 'Without a bill of rights, I can’t sign.']
};
P87.BADWORDS = ['stupid', 'idiot', 'dumb', 'shut up', 'hate', 'loser'];

/* Things computer classmates say in messages and pitches, by state region. */
P87.BOT = {
  pitches: {
    small: ['Delaware is as much a state as Virginia. Equal votes, or we walk.', 'Small states signed the Articles as equals and should stay equals.', 'One state, one vote in the Senate protects us all.'],
    large: ['Votes should follow people, not lines on a map.', 'Why should 60,000 Delawareans outvote 700,000 Virginians?', 'A real national government needs seats by population.'],
    mid: ['We need a government strong enough to pay its debts.', 'Trade is choking. Congress has to regulate it.', 'Give the nation power, but keep the states alive.']
  },
  replies: ['Agreed. We’ll stand with you on this one.', 'Not yet. What will you give us on trade?', 'Let me check with my legislature first.', 'Only if you back us on the executive.', 'Yes, count us in.']
};

/* Teacher videos at the start and end of the project. Add src: 'video/intro.mp4' once recorded. */
P87.VIDEOS = {
  intro: { src: '', title: 'Welcome to the Convention (teacher video)', plan: 'Your teacher explains the game: how to sign in, how state votes work, what the secret goals are, how messages work, and what you turn in at the end.' },
  outro: { src: '', title: 'The Convention adjourns (teacher video)', plan: 'Your teacher looks back at how our Convention compared with 1787 and wraps up the project.' }
};

/* The Hall: one shared feed. Each debate has a question; every delegate rises to speak once
   (position + reason), then reacts to classmates with Hear, hear! (agree) or I object (disagree) and can answer a speech. */
P87.FLOOR = {
  pitch: { step: 2, label: 'Opening pitches', q: 'What does your state need most from this Convention?',
    pos: [{ id: 'rep', label: 'A fair share of votes' }, { id: 'exec', label: 'A strong executive' }, { id: 'tax', label: 'Money to pay the debts' }, { id: 'trade', label: 'Control of trade' }, { id: 'slavery', label: 'A settlement on slavery' }, { id: 'states', label: 'Protect state power' }],
    bot: { rep: ['our people deserve a voice that matches their numbers.', 'small states will be swallowed without an equal vote.'], exec: ['nobody carries out the laws Congress passes.'], tax: ['soldiers and lenders from the war are still unpaid.'], trade: ['each state taxes its neighbors’ goods and trade is choking.'], slavery: ['the Union will split if this is not settled.'], states: ['we did not fight one distant government to build another.'] } },
  plan: { step: 4, label: 'Two plans', q: 'Should we start from the Virginia Plan or the New Jersey Plan?',
    pos: [{ id: 'va', label: 'Virginia Plan' }, { id: 'nj', label: 'New Jersey Plan' }],
    bot: { va: ['the Articles failed, and patching them will fail again.', 'a nation needs a government that acts on people, not just states.'], nj: ['Congress only sent us here to revise the Articles.', 'one vote per state is what every state agreed to.'] } },
  rep: { step: 5, label: 'Representation', q: 'How should states be represented in Congress?',
    pos: [{ id: 'pop', label: 'By population in both houses' }, { id: 'equal', label: 'Equal votes for every state' }, { id: 'both', label: 'A compromise: one house each way' }],
    bot: { pop: ['laws fall on people, so people should be counted.', 'why should 60,000 people outvote 700,000?'], equal: ['states joined as equals and must stay equals.', 'three big states would run everything.'], both: ['nobody leaves this room happy unless both sides win something.', 'the House can protect people and the Senate can protect states.'] } },
  exec: { step: 6, label: 'The executive', q: 'Who should carry out the laws?',
    pos: [{ id: 'one', label: 'One president' }, { id: 'council', label: 'A council of three' }],
    bot: { one: ['one person can act fast and be held responsible.', 'a council would argue while the country waits.'], council: ['one man with that much power is a king by another name.', 'three can check each other.'] } },
  slavery: { step: 7, label: 'Nation or principle?', q: 'Form the nation and accept slavery for now, or hold to your principles and give up the new nation?',
    pos: [{ id: 'nation', label: 'Form the nation' }, { id: 'principle', label: 'Hold to my principles' }],
    bot: { nation: ['without a nation, no Congress could ever ban the slave trade.', 'the Union later ended slavery with the 13th Amendment.'], principle: ['the people held in slavery paid the price for that bargain.', 'a nation built on that compromise gave slaveholders power for 78 years.'] } },
  powers: { step: 8, label: 'Powers of Congress', q: 'Should Congress get the Necessary and Proper Clause?',
    pos: [{ id: 'yes', label: 'Yes, add it' }, { id: 'no', label: 'No, list every power' }],
    bot: { yes: ['no list can foresee everything a nation will need.'], no: ['a clause with no limit will swallow the states.'] } },
  sign: { step: 10, label: 'Sign or refuse', q: 'Will you sign this Constitution?',
    pos: [{ id: 'sign', label: 'I will sign' }, { id: 'refuse', label: 'I refuse' }],
    bot: { sign: ['it is not perfect, but it is far better than the Articles.', 'we can fix the rest with amendments.'], refuse: ['there is no bill of rights to protect the people.'] } }
};

/* Default schedule: steps open in pairs on class days (Mon, Wed, Fri), so students sign in every other day.
   A step closes when the next window opens. The teacher changes these in Teacher tools.
   Students see lesson numbers, weekdays and a countdown, never dates. */
P87.SCHEDULE = {
  opens: ['2027-01-25T08:00', '2027-01-25T08:00', '2027-01-27T08:00', '2027-01-27T08:00', '2027-01-29T08:00', '2027-01-29T08:00',
    '2027-02-01T08:00', '2027-02-01T08:00', '2027-02-03T08:00', '2027-02-03T08:00', '2027-02-05T08:00', '2027-02-05T08:00'],
  end: '2027-02-08T08:00'
};

/* Workbook reminders: which capture page and what to write, by screen title. */
P87.WORKBOOK = {
  'Your timeline': [1, 'Check off each step in the timeline strip as you finish it.'],
  'Draw your state': [1, 'Write your state and its 1790 population.'],
  'Your sealed orders': [1, 'Write your three secret goals in a few words each.'],
  'Elect a president of the Convention': [1, 'Write who the Convention elected as presiding officer.'],
  'Your bloc': [1, 'Write your bloc.'],
  'Rise to speak': [2, 'In the Opening pitch row, write your position and reason. Come back later to add your cheers.'],
  'Choose and argue': [1, 'Fill in the Which plan row: your state’s vote, our class result and the 1787 result. Also fill in the Two plans row on page 2.'],
  'The doors are locked': [2, 'In the Representation row, write your position and reason.'],
  'Vote: the Senate': [1, 'Fill in the Senate row.'],
  'Vote: the Great Compromise': [1, 'Fill in the Great Compromise row.'],
  'Rise to speak: one or three?': [2, 'In The executive row, write your position and reason.'],
  'Draw the blueprint': [1, 'Fill in the four executive rows: one or council, term, who chooses, and veto.'],
  'Follow the power': [1, 'Write the extra seats three-fifths gave the South, and the state that gained the most.'],
  'The result, and what came later': [1, 'Fill in the Step 7 table: your vote, our class result and the 1787 result.'],
  'If you were a founder': [2, 'In the slavery debate row, write the side you chose and your reason.'],
  'Rise to speak: no limit?': [2, 'In the Powers of Congress row, write your position and reason.'],
  'Necessary and Proper': [1, 'Fill in the Necessary and Proper row.'],
  'Your decision': [1, 'Fill in the Sign or refuse row.'],
  'Rise to speak: sign or refuse': [2, 'In the Sign or refuse row, write your position and reason.'],
  'The race to ratify': [3, 'Write the ninth state to ratify and the three delegates who refused to sign in 1787.'],
  'Final scoreboard': [2, 'Write your influence points and the most-cheered speech in our class.'],
  'Your seals': [3, 'Write your seal points total.']
};
