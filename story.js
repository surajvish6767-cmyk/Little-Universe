// Start times in seconds. The film renders at any aspect ratio from this timeline.
// Each entry contains the time, illustration, title and Suraj's words.
const story = {
  duration:711,
  chapters:[
    [0,'Vaishno’s Little Universe','night'],
    [42,'Pehli nazar','office'],
    [75,'Lonavala','bus'],
    [141,'Hamari pehli date','ride'],
    [195,'Ek sawaal','proposal'],
    [228,'Mandap mein','glance'],
    [255,'Hamare saat phere','mandap'],
    [402,'Vaishno ka pati','vows'],
    [468,'Subah ke das minute','dawn'],
    [543,'Tiffin ki chitthi','tiffin'],
    [603,'Ghar aa gayi tum','return'],
    [663,'Ek umar baad','stars']
  ],
  shots:[
    [0,'opening','Vaishno’s Little Universe','Meri Radhee, tum par kitni kavitaayein likhi hain na maine… Aaj socha, ek chhoti si duniya hi bana doon. Tumhare liye.'],
    [42,'office0','Woh neeli T-shirt','Tum office mein apni jagah par baithi thi. Nazrein screen par, ungliyaan keyboard par… aur main darwaaze par hi ruk gaya.'],
    [60,'office1','Phir baatein hone lagi…','Pehle tumse baat karne ke liye koi kaam dhoondhta tha. Phir kaam khatam ho jaata tha, aur hamari baatein chalti rehti thi.'],
    [75,'bus0','Lonavala waali bus','Ek seat tumhari, ek meri. Earphones ka ek sira tumhare paas, ek mere paas. Film ka naam yaad hai tumhe? Mujhe toh bas tum yaad ho.'],
    [93,'bus1','“Achha, bhabhi ke saath ho!”','Dost ka call aaya toh maine kaha, “Earphone mat nikaalna.” Usne tumhara naam sunte hi ye keh diya… aur tumhare gaal dekhe the maine, madam.'],
    [111,'trip0','Nazar na lage','Tum taiyaar hokar meri taraf palti aur maine tumhari nazar utaar li. Ek baat bataun? Sabse pehle toh apni hi nazar utaari thi.'],
    [126,'trip1','Thodi der aur','Sabki baatein chalti rahin. Tum mere kandhe par so gayi. Us raat pehli baar mann kiya ki koi mujhse uthne ko na kahe.'],
    [141,'mirror','Hamari pehli date','Is chhote se sheeshe mein dekho, kitne paas hain hum. Jab bhi ye tasveer dekhta hoon, us din ki saari bakbak phir se sunaai dene lagti hai.'],
    [162,'ride0','Phir ek din, isi aaine mein…','Tumne peeche se mujhe thaam liya tha. Aankhein band theen tumhari, aur hothon par itni si muskaan. Us pal ki tasveer nahi hai… par mujhe sab yaad hai.'],
    [177,'ride1','Raat mein','“Neend nahi aa rahi, baat karo.” Phir tum call par hi so gayi. Call rakha, thodi himmat jutaayi aur likh diya… “Love you, baccha.”'],
    [195,'proposal0','Agar main apni kahani likh paata…','Yahaan se aage ek sapna hai, meri Radhee. Usmein main tumhare saamne ghutnon par baith kar poochhta hoon… “Vaishno, mere saath ghar basaogi?”'],
    [213,'proposal1','Tumhari ek haan','Mere sapne mein tum mera haath pakad kar kehti ho, “Haan, Suraj.” Aur main? Itni kavitaayein likhne waala ladka ek shabd bhi nahi bol paata.'],
    [228,'glance0','Peeli saari mein tum','Pandit ji mantra padh rahe hain. Sabki nazar Agni Dev par hai. Main chupke se tumhe dekh raha hoon.'],
    [243,'glance1','Aur tumne dekh liya…','Tum aankhon hi aankhon mein poochhti ho, “Kya hua?” Main bhi aankhon se keh deta hoon… “Bas, yakeen kar raha hoon.”'],
    [255,'round','Pehla phera','Jis din tum apna sabse bada sapna mujhe bataogi, mera pehla sawaal hoga… “Achha, toh shuru kab karein?”'],
    [276,'round','Doosra phera','Ghar hum dono ka hoga. Tumhari chhutti bhi chhutti hogi, meri Radhee. Us din chai bhi main banaunga aur bartan bhi main dhoonga.'],
    [297,'round','Teesra phera','Kabhi mann bhaari ho toh mere paas aa jaana. Main pehle poochhunga, “Kuch kahun, ya bas tumhara haath pakde rahun?”'],
    [318,'round','Chautha phera','Kabhi hum dono rooth gaye, toh bhi raat ko tumhari taraf mudkar soonga. Aur galti meri hui, toh maafi bhi main hi maangunga.'],
    [339,'round','Paanchva phera','Tumhari kitaabein, tumhare dost, tumhara apna waqt… hamare ghar mein tumhari poori duniya ke liye jagah hogi.'],
    [360,'round','Chhatha phera','Thakaan tumhaare chehre par padhna seekhunga. Har baar tumhe kehna na pade ki aaj thoda sa laad chahiye.'],
    [381,'round','Saatva phera','Aur jab hum dono buddhe ho jaayenge na, tab bhi tumse sharmaate hue poochhunga… “Kal mere saath date par chalogi?”'],
    [402,'vows0','Thoda sa sindoor','Tumhari maang mein sindoor bharte waqt mere haath kaanpein toh hans dena. Tumhari hansi dekh kar meri ghabraahat chali jaati hai.'],
    [417,'thread0','Mangalsutra','Ye dor baandhte hue tumhare kaan mein dheere se kahunga… “Suno, ab toh roz tumhari saari bakbak sunne ko milegi na?”'],
    [432,'blessing','Tumhara aashirvaad','Agni Dev ke saamne, sabke beech, main ghutnon par baith kar tumhare charanon mein maatha rakhunga. Meri Radhee, mujhe bhi apna aashirvaad dena.'],
    [450,'thread1','Mera sabse pyaara parichay','Phir tumhara haath thaam kar sabke saamne bade garv se kahunga… “Ji, main Suraj hoon. Vaishno ka pati.”'],
    [468,'dawn0','Bas, bajna mat!','Tumhara alarm saade chhe ka hai. Mera chhe bees ka. Aur roz subah meri pehli daud hoti hai… isse pehle ki tum uth jao, main ise band kar doon.','06:20'],
    [483,'dawn1','Das minute kyun?','Paanch minute coffee ke liye. Baaki paanch tumhe nihaarne ke liye. Achha… ek chhoti si kiss tumhare gaal par bhi.','06:25'],
    [498,'prayer0','Ek cup tumhare liye','Abhi bhi aadhi neend mein ho tum. Main kitchen se awaaz lagaata hoon, “Uth jao, meri jaan… warna tumhari coffee bhi main hi pee jaaunga.”','06:30'],
    [513,'prayer1','Radhe Radhe','Diya tum jalaati ho. Main apni hatheli se lau ko hawa se bacha leta hoon. Aaj Bhagwan se bas itna kehna tha… dhanyavaad.','07:00'],
    [528,'pack0','Hamari chhoti si rasoi','Main rotiyaan bana kar tumhara tiffin bhar raha hoon. Beech mein tum ek garam nivaala mujhe khila deti ho. Din ban gaya mera.','08:00'],
    [543,'pack1','Ek chhoti si chori','Tum bag lene gayi aur maine jhat se ek chitthi mod kar tiffin ke saath rakh di. “Sabse chhota dabba office mein hi kholna, theek hai?”','08:30'],
    [558,'tiffin0','Lunch break','Subah se meeting par meeting. Aakhir tumne tiffin khola… aur khaane se pehle tumhare haath meri chitthi lag gayi.','13:00'],
    [573,'note','Suno, meri Radhee…','Aaj roti thodi tedhi hai. Tum paas khadi thi na, dhyaan udhar tha. Kal bhi wahin khadi rehna.','13:01'],
    [588,'tiffin1','Padh li na tumne?','Tumne idhar udhar dekha, phir chitthi se apni muskaan chhupa li. Kaash us waqt tumhare saamne waali kursi meri hoti.','13:02'],
    [603,'return0','Ghar aa gayi tum','Darwaaza khulte hi tumhara bag mere haath mein. Tum kehti ho, “Suraj, aaj na…” Aur main samajh jaata hoon, aaj do cup bade waale banaane hain.','19:00'],
    [618,'home0','Aaraam se batao','“Bahut lambi kahani hai.” Main apni kursi aur paas kheench leta hoon. “Achha? Toh phir subah se shuru karo.”','19:15'],
    [633,'return1','Ab tum aaraam karo','Khaana ho gaya. Bartan bhi dho diye. Haath do na, baccha. Aaj tumhari ungliyon ki thakaan bhi main hi door karunga.','21:30'],
    [648,'home1','Wahi puraani zid','“Neend nahi aa rahi, baat karo.” Main phir maan leta hoon. Bas is baar call kaatne ki jagah tumhe chaadar odha deta hoon.','23:00'],
    [663,'stars0','Ek umar baad','Baal safed ho gaye. Chashme ka number bhi badh gaya. Par aaj bhi mera alarm tumse das minute pehle hi bajta hai.'],
    [678,'stars1','Chhat par hum dono','Tum taare gin rahi ho. Main tumhe dekh raha hoon. Tum phir poochhti ho, “Kya hua, Suraj?” Is baar mere paas jawaab hai.'],
    [696,'sky','Thank you, Vaishno, for choosing me.','I love you, meri Radhee.']
  ],
  // Background music. Songs play in this order, then the list repeats, and each one
  // fades in and out softly. Put your own files in assets/music/ and edit the names here.
  // A file that is missing is skipped. The original score stays last as a safety net;
  // delete that line once you are happy with your own songs.
  music:{
    volume:.85,
    tracks:[
      'assets/music/romantic-1.mp3',
      'assets/music/romantic-2.mp3',
      'assets/music/romantic-3.mp3',
      'assets/music/romantic-4.mp3',
      'assets/ek-umar.mp3'
    ]
  },
  flowers:[
    'Tumhe manana ho toh main shayari likhta hoon. Mujhe manane ke liye tum bas muskura deti ho. Ye toh cheating hai yaar.',
    'Ek chipkali, ek cheekh aur phir tumhari hansi. Meri chipkali toh gayi, par woh hansi aaj bhi yaad hai.',
    'Challan toh tumne seedha reject kar diya tha. Par jo jhappi mili na, uski receipt maine dil mein sambhaal rakhi hai.',
    'Jab tum apni kitaab mein kho jaati ho na, mera mann karta hai chupke se tumhare paas apni kitaab lekar baith jaun.',
    'Tum meri likhi kitaab ke panne palat rahi thi. Main har panne par tumhare gaalon ka badalta rang padh raha tha.'
  ]
};
function shotAt(time){
  let i=story.shots.length-1;
  while(i>0&&time<story.shots[i][0])i--;
  return i;
}
