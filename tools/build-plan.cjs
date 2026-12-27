// Builds app/plan.js: 365 days that together cover all 1,189 chapters exactly once.
const fs=require('fs');const V=JSON.parse(fs.readFileSync(__dirname+'/verses.json'));
const idx=Object.fromEntries(V.map(([b],i)=>[b,i]));
const T={
story:[['Gen','Exod','Lev','Num','Deut','Josh','Judg','Ruth','1Sam','2Sam','1Kgs','2Kgs','1Chr','2Chr','Ezra','Neh','Esth'],`
Gen 1 In the beginning
Gen 3 The garden and the first lie
Gen 7 The rain starts
Gen 12 Abram packs up and goes
Gen 15 Count the stars
Gen 22 The hardest walk up a mountain
Gen 28 A stairway in a dream
Gen 32 Wrestling until daybreak
Gen 37 The coat, the pit, the brothers
Gen 41 From prison to palace
Gen 45 "I am Joseph"
Gen 50 What was meant for evil
Exod 3 A bush that would not burn up
Exod 7 Showdown with Pharaoh begins
Exod 12 The night of the Passover
Exod 14 A road through the sea
Exod 16 Bread on the ground every morning
Exod 20 Ten words from the mountain
Exod 25 Plans for a tent God will live in
Exod 32 The golden calf
Exod 34 Moses comes down shining
Exod 40 The cloud fills the tent
Lev 9 Fire falls on the altar
Lev 16 The Day of Atonement
Lev 19 Love your neighbor, first draft
Lev 25 The year everyone goes free
Num 6 A blessing worth memorizing
Num 11 Tired of manna
Num 13 Twelve spies, two opinions
Num 16 The ground opens up
Num 20 Moses strikes the rock
Num 22 The donkey that talked back
Num 27 Five sisters ask a fair question
Num 35 Cities to run to
Deut 1 Moses looks back
Deut 6 Love God with everything
Deut 8 Do not forget
Deut 15 Open your hand
Deut 18 A prophet like Moses
Deut 30 Choose life
Deut 34 The view from Mount Nebo
Josh 2 Rahab hides the spies
Josh 6 The walls of Jericho
Josh 10 The day the sun stood still
Josh 14 Caleb asks for the hill country
Josh 20 A place of refuge
Josh 24 Choose whom you will serve
Judg 4 Deborah leads
Judg 7 Gideon's shrinking army
Judg 11 A reckless vow
Judg 14 Samson's riddle
Judg 16 Samson and Delilah
Judg 21 No king in Israel
Ruth 1 "Where you go I will go"
Ruth 3 Midnight at the threshing floor
1Sam 3 A voice in the night
1Sam 8 "Give us a king"
1Sam 10 Saul hides in the baggage
1Sam 14 Jonathan climbs the cliff
1Sam 17 David and Goliath
1Sam 20 A friend and three arrows
1Sam 24 Mercy in a cave
1Sam 25 Abigail saves the day
1Sam 28 Saul's darkest night
2Sam 1 How the mighty have fallen
2Sam 6 David dances
2Sam 9 A seat at the king's table
2Sam 12 "You are the man!"
2Sam 15 A son steals the kingdom
2Sam 18 The oak tree
2Sam 23 David's mighty men
1Kgs 3 Solomon asks for wisdom
1Kgs 8 Glory fills the temple
1Kgs 10 The queen with hard questions
1Kgs 12 The kingdom splits
1Kgs 17 Fed by ravens
1Kgs 18 Fire on Mount Carmel
1Kgs 19 A low whisper
2Kgs 2 The chariot of fire
2Kgs 4 Jars that kept pouring
2Kgs 5 Naaman and the muddy river
2Kgs 7 Four outcasts find an empty camp
2Kgs 11 The hidden boy king
2Kgs 19 A letter spread before God
2Kgs 22 The lost book is found
1Chr 4 The prayer of Jabez
1Chr 11 Water from the well at Bethlehem
1Chr 16 A song for the ark
1Chr 28 David hands over the plans
2Chr 5 The cloud in the temple
2Chr 14 Outnumbered with Asa
2Chr 20 The choir goes first
2Chr 26 Uzziah's rise and fall
2Chr 30 A Passover for everyone
2Chr 33 The worst king turns around
Ezra 3 Shouts and weeping together
Ezra 7 Ezra sets out
Neh 2 The cupbearer's big ask
Neh 4 Trowel in one hand, sword in the other
Neh 8 The whole city listens
Neh 12 Two choirs on the wall
Esth 2 An unlikely queen
Esth 4 For such a time as this
Esth 7 Haman's last dinner`],
song:[['Ps'],`
Ps 1 A tree beside the water
Ps 4 A prayer for bedtime
Ps 8 Looking up at the night sky
Ps 13 "How long?"
Ps 16 You are my portion
Ps 19 The heavens are talking
Ps 22 Why have you forsaken me?
Ps 23 The shepherd's song
Ps 27 Light in a frightening place
Ps 30 Joy comes with the morning
Ps 32 The relief of confessing
Ps 34 Taste and see
Ps 37 Do not fret
Ps 40 Out of the miry bog
Ps 42 Thirsty like a deer
Ps 46 Be still
Ps 51 A clean heart
Ps 56 Tears in a bottle
Ps 57 Singing from a cave
Ps 61 The rock that is higher
Ps 63 Thirsty in the desert
Ps 65 Hills dressed for joy
Ps 67 A blessing for every nation
Ps 71 A song for growing old
Ps 73 When life looks unfair
Ps 77 Remembering in the dark
Ps 80 Restore us
Ps 84 Better than a thousand days
Ps 86 An undivided heart
Ps 88 The darkest psalm
Ps 90 Number your days
Ps 91 In the shadow of the Almighty
Ps 95 Come, let us sing
Ps 98 Rivers clapping their hands
Ps 100 Five verses of thanks
Ps 103 Forget not his benefits
Ps 104 A tour of creation
Ps 107 Four rescues
Ps 110 The psalm the New Testament loves
Ps 113 Lifted from the dust
Ps 116 I love the Lord because he heard
Ps 118 The rejected stone
Ps 119 The longest chapter of all
Ps 121 Eyes on the hills
Ps 126 Like people in a dream
Ps 130 Out of the depths
Ps 133 When family gets along
Ps 136 The song with one refrain
Ps 139 Known completely
Ps 142 No one notices me
Ps 145 An A to Z of praise
Ps 150 Everything that has breath`],
jesus:[['Mark','Luke','Acts','Matt','John'],`
Mark 1 It starts fast
Mark 4 Asleep in the storm
Mark 5 The touch in the crowd
Mark 8 "Who do you say that I am?"
Mark 9 On the mountain, in the valley
Mark 12 Two coins
Mark 14 The night of the arrest
Mark 16 The stone is rolled away
Luke 2 Born in Bethlehem
Luke 4 Forty days in the wilderness
Luke 5 Nets full of fish
Luke 7 She loved much
Luke 10 The good Samaritan
Luke 12 Consider the ravens
Luke 15 Lost sheep, lost coin, lost son
Luke 18 The prayer that went home right
Luke 19 Zacchaeus up a tree
Luke 23 "Remember me"
Luke 24 The road to Emmaus
Acts 2 Wind, fire, and every language
Acts 3 The man at the Beautiful Gate
Acts 7 Stephen's last sermon
Acts 8 A chariot on the desert road
Acts 9 Saul is stopped in his tracks
Acts 12 Peter's prison break
Acts 13 Sent out from Antioch
Acts 16 Singing at midnight
Acts 17 Paul in Athens
Acts 20 The sleeper in the window
Acts 23 The plot and the nephew
Acts 27 Shipwreck
Acts 28 Finally, Rome
Matt 2 Travelers following a star
Matt 5 The Sermon on the Mount
Matt 6 How to pray, how not to worry
Matt 8 The centurion's faith
Matt 11 Rest for the weary
Matt 13 Seeds, weeds, and hidden treasure
Matt 14 Walking on water
Matt 18 Seventy-seven times
Matt 20 The last hired, paid the same
Matt 25 The least of these
Matt 28 Go into all the world
John 1 The Word became flesh
John 3 A visitor at night
John 4 The woman at the well
John 8 Stones dropped one by one
John 11 Lazarus, come out
John 13 The towel and the basin
John 15 The vine
John 19 "It is finished"
John 21 Breakfast on the beach`],
wisdom:[['Jonah','Prov','Dan','Job','Eccl','Song','Hos','Joel','Amos','Obad','Mic','Nah','Hab','Zeph','Hag','Zech','Mal'],`
Jonah 1 The prophet who ran
Jonah 4 Angry about a plant
Prov 3 Trust with all your heart
Prov 6 Take a lesson from the ant
Prov 8 Wisdom calls out
Prov 11 Generous people
Prov 15 A soft answer
Prov 18 The power of words
Prov 22 A good name
Prov 27 Iron sharpens iron
Prov 31 A woman of strength
Dan 1 Four friends in Babylon
Dan 3 The fourth man in the fire
Dan 5 Writing on the wall
Dan 6 A night with lions
Dan 9 Daniel prays for home
Job 1 Everything lost in a day
Job 3 Job finally speaks
Job 7 Honest complaints
Job 12 Ask the animals
Job 14 If a man dies, shall he live again?
Job 19 "I know that my Redeemer lives"
Job 23 Looking for God everywhere
Job 28 Where is wisdom found?
Job 31 Job rests his case
Job 38 God answers from the whirlwind
Job 42 Job sees
Eccl 1 Nothing new under the sun
Eccl 3 A time for everything
Eccl 5 Let your words be few
Eccl 11 Bread on the waters
Song 2 Winter is past
Song 8 Love as strong as death
Hos 2 Wooed back in the wilderness
Hos 6 Mercy, not sacrifice
Hos 11 Taught to walk
Hos 14 Come home
Joel 2 The years the locusts ate
Amos 3 A lion has roared
Amos 5 Let justice roll down
Amos 8 A basket of summer fruit
Mic 4 Swords into plowshares
Mic 6 What does the Lord require?
Nah 1 Stronghold in the day of trouble
Hab 3 Though the fig tree fails
Zeph 3 He sings over you
Hag 1 Consider your ways
Zech 3 Clean clothes for Joshua
Zech 4 The day of small things
Zech 8 Old folks and kids in the streets
Zech 9 A king on a donkey
Mal 3 The refiner's fire`],
letter:[['Phil','Jas','Gal','Eph','Col','Phlm','Rom','1Cor','2Cor','1Thess','2Thess','1Tim','2Tim','Titus','Heb','1Pet','2Pet','1John','2John','3John','Jude','Rev'],`
Phil 2 He emptied himself
Phil 4 A letter of joy from prison
Jas 1 Count it all joy
Jas 3 The tongue is a small fire
Gal 3 Children of the promise
Gal 5 The fruit of the Spirit
Eph 2 By grace, through faith
Eph 6 The armor of God
Col 1 Before all things
Col 3 What to put on
Phlm 1 One page about forgiveness
Rom 1 Not ashamed
Rom 5 While we were still sinners
Rom 8 Nothing can separate us
Rom 10 Beautiful feet
Rom 12 A living sacrifice
Rom 15 Welcome one another
1Cor 1 The foolishness of the cross
1Cor 3 Whose field is it?
1Cor 9 Run to win
1Cor 12 One body, many parts
1Cor 13 The love chapter
1Cor 15 If Christ has not been raised
2Cor 1 The God of all comfort
2Cor 4 Treasure in jars of clay
2Cor 9 The cheerful giver
2Cor 12 Strength in weakness
1Thess 2 Gentle like a mother
1Thess 5 Pray without ceasing
2Thess 3 Do not grow weary
1Tim 1 The worst of sinners
1Tim 6 Contentment
2Tim 1 Grandma Lois's faith
2Tim 4 Finishing the race
Titus 2 Grace that trains us
Heb 1 God has spoken by his Son
Heb 4 An open door to the throne
Heb 9 Once for all
Heb 11 The hall of faith
Heb 12 Eyes on the finish
1Pet 1 A living hope
1Pet 5 Cast your anxieties
2Pet 1 Eyewitnesses
1John 1 Walking in the light
1John 4 God is love
Jude 1 Kept from stumbling
Rev 1 A voice like many waters
Rev 3 Standing at the door
Rev 5 The Lion who is a Lamb
Rev 7 A crowd no one could count
Rev 12 The woman and the dragon
Rev 19 The wedding supper`],
prophet:[['Isa','Jer','Lam','Ezek'],`
Isa 1 Though your sins are like scarlet
Isa 6 "Here I am! Send me"
Isa 9 To us a child is born
Isa 11 The wolf and the lamb
Isa 14 The fall of a proud king
Isa 20 Isaiah's strangest assignment
Isa 25 Tears wiped away
Isa 29 Lips near, hearts far
Isa 32 Streams in a dry place
Isa 35 The desert blossoms
Isa 38 Fifteen more years
Isa 40 Wings like eagles
Isa 43 Through the waters
Isa 46 Carried, even to gray hairs
Isa 49 Written on his palms
Isa 53 The suffering servant
Isa 55 Come, everyone who thirsts
Isa 58 The fast God wants
Isa 61 Good news for the brokenhearted
Isa 65 New heavens and a new earth
Jer 1 "I am only a youth"
Jer 2 Broken cisterns
Jer 7 A sermon at the temple gate
Jer 9 The weeping prophet
Jer 13 The ruined belt
Jer 17 A tree that does not fear heat
Jer 18 At the potter's house
Jer 23 The righteous Branch
Jer 29 A letter to people far from home
Jer 31 A new covenant
Jer 32 Buying a field in a siege
Jer 36 The king who burned the scroll
Jer 38 Pulled out of the well
Jer 45 A short word for Baruch
Jer 50 Babylon's turn
Lam 1 The lonely city
Lam 3 New every morning
Ezek 1 Wheels within wheels
Ezek 3 Eating the scroll
Ezek 8 What was hidden in the temple
Ezek 11 A heart of flesh
Ezek 16 The abandoned child
Ezek 18 Turn and live
Ezek 22 Standing in the gap
Ezek 28 The proud prince of Tyre
Ezek 33 The watchman
Ezek 34 The shepherd searches
Ezek 36 A new spirit
Ezek 37 The valley of dry bones
Ezek 40 A guided tour of a new temple
Ezek 43 The glory comes back
Ezek 47 The river that gets deeper`]};
const len={story:104};const out={};
for(const k in T){const [books,txt]=T[k];
 let ch=[];for(const b of books)V[idx[b]][1].forEach((n,i)=>ch.push([idx[b],i+1,n]));
 if(k=='letter')ch=ch.filter(c=>!(c[0]==65&&c[1]>20));
 const picks=txt.trim().split('\n').map(l=>{const m=l.match(/^(\S+) (\d+) (.+)$/);const at=ch.findIndex(c=>c[0]==idx[m[1]]&&c[1]==+m[2]);if(at<0)throw l;return{at,t:m[3]}});
 if(picks.length!=(len[k]||52))throw k+' '+picks.length;
 picks.forEach((p,i)=>{if(i&&p.at<=picks[i-1].at)throw k+p.t});
 // cumulative verses; DP over the cut placed between neighbouring picks
 const c=[0];ch.forEach(x=>c.push(c.at(-1)+x[2]));
 let st=new Map([[0,[0,[0]]]]);
 picks.forEach((p,i)=>{const hi=i==picks.length-1?[ch.length]:Array.from({length:picks[i+1].at-p.at},(_,j)=>p.at+1+j);const n=new Map();
  for(const e of hi){let best=null;for(const [s,[v,path]] of st){const w=v+(c[e]-c[s])**2;if(!best||w<best[0])best=[w,[...path,e]]}n.set(e,best)}st=n});
 const cuts=[...st.values()][0][1];
 out[k]=picks.map((p,i)=>{const all=ch.slice(cuts[i],cuts[i+1]);const m=ch[p.at];return[m[0],m[1],p.t,all.filter(x=>x!==m).map(x=>[x[0],x[1]])]});
}
const rh=['story','song','jesus','story','wisdom','letter','prophet'],pos={};const days=[];
for(let d=0;d<364;d++){const k=rh[d%7];const i=pos[k]=(pos[k]??-1)+1;days.push([k,...out[k][i]])}
days.push(['letter',65,21,'All things new',[[65,22]]]);
const seen=new Set();days.forEach(d=>{for(const x of[[d[1],d[2]],...d[4]]){const s=x+'';if(seen.has(s))throw'dup '+s;seen.add(s)}});
const max=days.map((d,i)=>[d[4].length,i+1]).sort((a,b)=>b[0]-a[0]).slice(0,5);
console.log(days.length,'days',seen.size,'chapters; most extra chapters:',JSON.stringify(max));
const dd=days.map(d=>JSON.stringify(d)).join(',\n');
fs.writeFileSync(__dirname+'/../plan.js',`// Verse counts per chapter (ESV versification), in canon order.\nconst BOOKS=${JSON.stringify(V)};\n// 365 days: [kind, book, chapter, title, extra chapters]. Together they cover every chapter once.\nconst PLAN=[\n${dd}\n];\n`);
