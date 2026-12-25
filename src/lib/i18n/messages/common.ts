import type { Pair } from '../index'

export const common: Record<string, Pair> = {
  'brand.companion': ['زونو', 'Zono'],
  'brand.tagline': ['دفعة DataCamp · TechZone SkillUp', 'DataCamp cohort · TechZone SkillUp'],
  'brand.product': ['داشبورد دفعة DataCamp', 'DataCamp cohort dashboard'],
  'brand.footer': [
    'TechZone SkillUp · داشبورد دفعة DataCamp',
    'TechZone SkillUp · DataCamp cohort dashboard',
  ],
  // DataCamp is credited as text under this heading, never as a logo in the
  // header: the header carries the TechZone mark only.
  'brand.learningPartner': ['شريك التعلّم', 'Learning Partner'],
  'brand.partnerName': ['DataCamp', 'DataCamp'],
  // DataCamp's own canonical description (datacamp.com/pages/ai-instructions).
  'brand.partnerLine': [
    'داتاكامب هي منصة التعلّم اللي بتقدّم المُدرّس الأول للذكاء الاصطناعي والبيانات، بكورسات ومسارات ومشاريع وشهادات عملية للأفراد والفرق والمدارس. اتأسست سنة 2013، وبيستخدمها أكتر من 20 مليون متعلم وأكتر من 6000 مؤسسة حول العالم.',
    "DataCamp is the learning platform offering the world's #1 AI tutor for AI and data, with hands-on courses, tracks, projects, and certifications for individuals, teams, and schools. Founded in 2013, it serves over 20 million learners and over 6,000 organizations worldwide.",
  ],

  'nav.home': ['الرئيسية', 'Home'],
  'nav.tracks': ['المسارات', 'Tracks'],
  'nav.certificates': ['شهاداتي', 'My certificates'],
  'nav.posts': ['بوستاتي', 'My posts'],
  'nav.help': ['ساعد زميل', 'Help a colleague'],
  'nav.leaderboard': ['المتصدرين', 'Leaderboard'],
  'nav.feedback': ['رأيك', 'Feedback'],
  'nav.admin': ['لوحة الأدمن', 'Admin'],
  'nav.review': ['لوحة المراجعة', 'Review panel'],
  'nav.profile': ['بروفايلي', 'My profile'],
  'nav.logout': ['خروج', 'Log out'],
  'nav.language': ['اللغة', 'Language'],

  'common.points': ['نقطة', 'pts'],
  'common.of': ['من', 'of'],
  'common.course': ['كورس', 'courses'],
  'common.hours': ['ساعة', 'hours'],
  'common.now': ['دلوقتي', 'just now'],
  'common.minutesAgo': ['من {n} دقيقة', '{n} min ago'],
  'common.hoursAgo': ['من {n} ساعة', '{n} h ago'],
  'common.yesterday': ['امبارح', 'yesterday'],
  'common.daysAgo': ['من {n} يوم', '{n} days ago'],
  'common.bytes': ['{n} بايت', '{n} bytes'],
  'common.kb': ['{n} ك.ب', '{n} KB'],
  'common.mb': ['{n} م.ب', '{n} MB'],

  'zono.label': ['زونو:', 'Zono:'],

  'zono.dash.start1': [
    'أول شهادة هي أصعب حاجة، وبعد كده كل حاجة بتسهل. ابدأ بكورس واحد النهاردة وخلاص.',
    'The first certificate is the hardest. After that everything gets easier. Start with one course today.',
  ],
  'zono.dash.start2': [
    'لسه في أول الطريق، وده أحسن وقت تبدأ فيه. كورس واحد بس، وأنا معاك.',
    'You are at the very start, which is the best time to begin. Just one course, and I am with you.',
  ],
  'zono.dash.almost1': [
    'باقي {n} شهادة على الهدف. إنت قريب جدًا، متسيبهاش.',
    '{n} certificates left to hit your goal. You are close, do not drop it now.',
  ],
  'zono.dash.almost2': [
    'إنت عديت النص! اللي وصلك هنا تعب عليه، فكمّل للآخر.',
    'You are past halfway. You worked for this, so take it all the way.',
  ],
  'zono.dash.done1': [
    'وصلت للهدف! اختار مسار جديد، لأن اللي وصلك هنا مش هيقف.',
    'Goal reached! Pick a new track, nobody who gets here stops.',
  ],
  'zono.dash.done2': [
    'الهدف خلص، واللي جاي أحسن. مسار جديد وبنفس الحماس.',
    'Goal done, and what comes next is better. A new track, same energy.',
  ],
  'zono.dash.mid1': [
    'كل شهادة بتزودك خطوة، ومفيش خطوة صغيرة. كمّل بنفس النفس.',
    'Every certificate moves you a step, and no step is small. Keep the same pace.',
  ],
  'zono.dash.mid2': [
    'شغلك ماشي وأنا معاك. خلّي هدف النهاردة كورس واحد بس.',
    'Your work is moving and I am with you. Make today one course, that is all.',
  ],
  'zono.dash.mid3': [
    'البداية دايمًا أصعب حاجة، وإنت عديتها خلاص. كمّل.',
    'The beginning is always the hardest, and you are past it. Keep going.',
  ],

  'zono.tracks.none': [
    'لسه مختارتش حاجة. بص على المتاح واختار اللي يشدك، وأنا معاك.',
    'Nothing picked yet. Look through what is available and pick what pulls you, I am with you.',
  ],
  'zono.tracks.done1': [
    'خلصت {n} مسار! ده مش حظ، ده شغل واضح. المسار اللي بعده مستنيك.',
    'You finished {n} tracks. That is not luck, that is real work. The next one is waiting.',
  ],
  'zono.tracks.done2': [
    'عندك {n} مسار خلص بالكامل. اختار اللي بعده وخلّي الرقم يكبر.',
    'You have {n} tracks fully done. Pick the next one and let the number grow.',
  ],
  'zono.tracks.some1': [
    'بدأت {started} مسار و{n} شهادة. امسك اللي بتحبه وكمّل فيه، والباقي موجود وقت ما تحتاجه.',
    'You started {started} tracks and have {n} certificates. Stay with the one you like, the rest is there when you need it.',
  ],
  'zono.tracks.some2': [
    'كل كورس بتخلصه بيتسجل في مساره. خد وقتك، مفيش ترتيب إجباري.',
    'Every course you finish counts inside its track. Take your time, there is no set order.',
  ],
  'zono.track.done': [
    'المسار كله خلص! ده إنجاز حقيقي، وخلّينا نحتفل بيه مع الدفعة.',
    'The whole track is done. That is a real achievement, let us celebrate it with the cohort.',
  ],
  'zono.track.start': [
    'المسار ده متاح ليك. ابدأ بأي كورس تحبه منه، مفيش ترتيب إجباري.',
    'This track is open to you. Start with whichever course you like, there is no set order.',
  ],
  'zono.track.mid': [
    'إنت في نص المسار، فاضل {n} كورس. ده أصعب جزء، وانت بتعديه.',
    'You are halfway, {n} courses left. This is the hard part and you are getting through it.',
  ],
  'zono.track.early': [
    'خطوة كويسة! خلصت {n} كورس، وكل واحد فيهم بيتسجل في مكانه.',
    'Good step. {n} courses done, and each one counts where it belongs.',
  ],

  'zono.review.pending': [
    'طلبك عندنا وبنراجعه واحد واحد. متقلقش، أول ما يتقبل هتلاقي حسابك مفتوح على طول.',
    'We have your request and we review them one by one. The moment it is approved your account opens.',
  ],
  'zono.review.approved': [
    'حسابك مفتوح يا بطل. ابدأ بأول كورس، وهتلاقي معاك في كل خطوة.',
    'Your account is open. Start your first course, I will be with you at every step.',
  ],
  'zono.review.rejected': [
    'الطلب ماتقبلش المرة دي، وده مش آخر الطريق. كلم الأدمن واعرف إيه الناقص.',
    'The request was not approved this time, and that is not the end of the road. Talk to the admin.',
  ],

  'zono.lb.none': [
    'لسه مش ظاهر في الترتيب. شهادة واحدة بتحط اسمك على اللوحة.',
    'You are not on the board yet. One certificate puts your name up there.',
  ],
  'zono.lb.first': ['إنت في القمة. خلّي الناس تجري وراك.', 'You are on top. Let the rest chase you.'],
  'zono.lb.top3': ['إنت في التوب ٣، فاضل خطوة واحدة للقمة.', 'You are top three, one step from the top.'],
  'zono.lb.mid': [
    'إنت رقم {rank} من {total}. الترتيب بيتحرك كل يوم، وشهادة واحدة بتغيّر مكانك.',
    'You are #{rank} of {total}. The board moves every day, one certificate changes your place.',
  ],

  'zono.certs.one': [
    'عندك {n} شهادة، وكل واحدة وراها ليلة مذاكرة. شوف المسار اللي بعده.',
    'You have {n} certificates, each one earned. Look at the next track.',
  ],
  'zono.certs.many': [
    '{n} شهادة مسجلة. كل واحدة بتقربك من هدفك، وخلّي اللي بعدها النهاردة.',
    '{n} certificates logged. Each one brings you closer. Make the next one today.',
  ],
  'zono.posts.none': [
    'شغلك لما يتشاف بيفرق. انزل بوست عن آخر شهادة، والدفعة كلها هتشوفه.',
    'Your work counts more when it is seen. Post about your last certificate.',
  ],
  'zono.posts.some': [
    'عندك {n} بوست. بوست واحد كل شهادة، واسمك بيكبر مع الدفعة.',
    '{n} posts so far. One post per certificate and your name grows with the cohort.',
  ],
  'zono.help.none': [
    'ساعد زميل في حاجة إنت فاهمها، حتى لو شرح بسيط. النقطة بتيجي لوحدها.',
    'Help a colleague with something you know, even a small explanation. The points follow.',
  ],
  'zono.help.some': [
    '{n} مساعدة و{points} نقطة. اللي بتعلمه لحد بيرسخ في دماغك إنت الأول.',
    '{n} times helping, {points} points. What you teach someone sticks with you first.',
  ],
  'zono.celebration.remaining': [
    'فاضل {n} شهادة على الهدف. أنا مش بتحرك من جنبك.',
    '{n} certificates left to your goal. I am not leaving your side.',
  ],
  'zono.celebration.done': [
    'وصلت للهدف! خلّينا نشوف مسار جديد ونكمل الحكاية.',
    'Goal reached! Let us find a new track and keep the story going.',
  ],
  'zono.profile.one': [
    'دي حصيلة شغلك: {certs} شهادة و{points} نقطة مساعدة. كل رقم هنا إنت اللي عملته.',
    'This is your record: {certs} certificates and {points} help points. Every number here is yours.',
  ],
  'zono.profile.two': [
    'البروفايل ده سيرتك في الدفعة. خلّيه دايمًا فيه حاجة جديدة.',
    'This profile is your record in the cohort. Keep something new on it.',
  ],
}
