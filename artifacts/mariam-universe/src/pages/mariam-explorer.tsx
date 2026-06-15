import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  ChevronLeft, Search, Shuffle, BookOpen, Heart, Star, Copy,
  Share2, Bookmark, ChevronRight, ChevronDown, Sparkles, Globe,
  Trophy, Lock, Eye, ArrowRight, X, Check, RotateCcw
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface QAItem {
  id: number;
  categoryId: string;
  question: string;
  questionAr: string;
  answer: string;
  answerAr: string;
  isPopular?: boolean;
  isSecret?: boolean;
  tags?: string[];
}

interface Category {
  id: string;
  en: string;
  ar: string;
  icon: string;
  color: string;
}

type Lang = "en" | "ar";
type View = "explorer" | "answer" | "discover" | "read" | "favorites";

// ─── Data ─────────────────────────────────────────────────────────────────────

const CATEGORIES: Category[] = [
  { id: "about", en: "About Mariam", ar: "عن مريم", icon: "👤", color: "#daa520" },
  { id: "friendship", en: "Friendship & Relationships", ar: "الصداقة والعلاقات", icon: "💖", color: "#e91e63" },
  { id: "hobbies", en: "Hobbies & Interests", ar: "الهوايات والاهتمامات", icon: "🎯", color: "#4169e1" },
  { id: "achievements", en: "Achievements & Ambition", ar: "الإنجازات والطموح", icon: "🌟", color: "#ff9800" },
  { id: "fun", en: "Fun Facts", ar: "حقائق ممتعة", icon: "😂", color: "#9370db" },
  { id: "special", en: "Special Questions", ar: "أسئلة خاصة", icon: "🎂", color: "#c9956a" },
];

const ALL_QUESTIONS: QAItem[] = [
  // About Mariam
  { id: 1, categoryId: "about", isPopular: true,
    question: "Who is Mariam?",
    questionAr: "من هي مريم؟",
    answer: "Mariam is a kind, ambitious, and supportive person who is known for her positive energy and genuine care for others.",
    answerAr: "مريم شخصية طيبة وطموحة وداعمة، معروفة بطاقتها الإيجابية واهتمامها الحقيقي بالآخرين.",
    tags: ["personality", "kindness"] },
  { id: 2, categoryId: "about",
    question: "What is Mariam like?",
    questionAr: "كيف هي مريم؟",
    answer: "She is respectful, cheerful, loyal, and always tries to bring positivity into the lives of the people around her.",
    answerAr: "هي محترمة ومرحة وفية وتحاول دائماً إحضار الإيجابية إلى حياة من حولها." },
  { id: 3, categoryId: "about",
    question: "Describe Mariam in three words.",
    questionAr: "صفي مريم بثلاث كلمات.",
    answer: "Kind, Ambitious, Supportive.",
    answerAr: "طيبة، طموحة، داعمة.", tags: ["summary"] },
  { id: 4, categoryId: "about",
    question: "What are Mariam's best qualities?",
    questionAr: "ما هي أفضل صفات مريم؟",
    answer: "Her kindness, loyalty, sincerity, ambition, and willingness to help others stand out the most.",
    answerAr: "طيبتها وولاءها وصدقها وطموحها واستعدادها لمساعدة الآخرين تبرز أكثر من غيرها." },
  { id: 5, categoryId: "about", isPopular: true,
    question: "Why is Mariam special?",
    questionAr: "لماذا مريم مميزة؟",
    answer: "Because she combines a warm heart with a strong personality and a genuine desire to support the people she cares about.",
    answerAr: "لأنها تجمع بين القلب الدافئ والشخصية القوية والرغبة الحقيقية في دعم من تهتم بهم." },
  { id: 6, categoryId: "about",
    question: "What makes Mariam unique?",
    questionAr: "ما الذي يجعل مريم فريدة؟",
    answer: "Her ability to balance ambition, kindness, humor, and emotional warmth makes her truly unique.",
    answerAr: "قدرتها على الموازنة بين الطموح واللطف والفكاهة والدفء العاطفي تجعلها فريدة حقاً." },
  { id: 7, categoryId: "about",
    question: "What values are important to Mariam?",
    questionAr: "ما هي القيم المهمة لمريم؟",
    answer: "She values respect, loyalty, friendship, personal growth, and meaningful relationships.",
    answerAr: "تقدر الاحترام والولاء والصداقة والنمو الشخصي والعلاقات ذات المعنى." },
  { id: 8, categoryId: "about",
    question: "What do people admire most about Mariam?",
    questionAr: "ما الذي يعجب الناس في مريم؟",
    answer: "Many people admire her caring nature and the way she consistently supports those around her.",
    answerAr: "يُعجب كثيرون بطبيعتها المهتمة وطريقتها في دعم من حولها باستمرار." },
  { id: 9, categoryId: "about",
    question: "What kind of energy does Mariam bring?",
    questionAr: "ما هي الطاقة التي تحضرها مريم؟",
    answer: "She brings positive, cheerful, and comforting energy wherever she goes.",
    answerAr: "تحضر طاقة إيجابية ومرحة ومريحة أينما ذهبت." },
  { id: 10, categoryId: "about",
    question: "What makes Mariam memorable?",
    questionAr: "ما الذي يجعل مريم لا تُنسى؟",
    answer: "Her personality, kindness, and ability to create meaningful memories make her unforgettable.",
    answerAr: "شخصيتها ولطفها وقدرتها على خلق ذكريات ذات معنى تجعلها لا تُنسى." },
  { id: 11, categoryId: "about",
    question: "What is Mariam known for?",
    questionAr: "بم تُعرف مريم؟",
    answer: "She is known for being supportive, ambitious, and genuinely caring.",
    answerAr: "تُعرف بكونها داعمة وطموحة ومهتمة حقاً." },
  { id: 12, categoryId: "about",
    question: "Why do people enjoy being around Mariam?",
    questionAr: "لماذا يستمتع الناس بالتواجد مع مريم؟",
    answer: "Because she is friendly, fun to talk to, and makes people feel appreciated.",
    answerAr: "لأنها ودية وممتعة في الحديث وتجعل الناس يشعرون بالتقدير." },

  // Friendship & Relationships
  { id: 13, categoryId: "friendship", isPopular: true,
    question: "What kind of friend is Mariam?",
    questionAr: "ما نوع الصديقة التي هي مريم؟",
    answer: "She is a loyal friend who stands by the people she cares about.",
    answerAr: "هي صديقة وفية تقف إلى جانب من تهتم بهم." },
  { id: 14, categoryId: "friendship",
    question: "Is Mariam a good friend?",
    questionAr: "هل مريم صديقة جيدة؟",
    answer: "Yes, she is supportive, trustworthy, and always willing to help.",
    answerAr: "نعم، هي داعمة وجديرة بالثقة ومستعدة دائماً للمساعدة." },
  { id: 15, categoryId: "friendship",
    question: "Can Mariam be trusted?",
    questionAr: "هل يمكن الوثوق بمريم؟",
    answer: "Absolutely. Loyalty and honesty are among her strongest qualities.",
    answerAr: "بالتأكيد. الولاء والصدق من أقوى صفاتها." },
  { id: 16, categoryId: "friendship",
    question: "How does Mariam support her friends?",
    questionAr: "كيف تدعم مريم أصدقاءها؟",
    answer: "She listens, encourages, helps, and stays present when people need her.",
    answerAr: "تستمع وتشجع وتساعد وتبقى حاضرة عندما يحتاجها الناس." },
  { id: 17, categoryId: "friendship", isPopular: true,
    question: "Why do people appreciate Mariam?",
    questionAr: "لماذا يقدّر الناس مريم؟",
    answer: "Because she genuinely cares and makes others feel valued.",
    answerAr: "لأنها تهتم حقاً وتجعل الآخرين يشعرون بالتقدير." },
  { id: 18, categoryId: "friendship",
    question: "Is Mariam loyal?",
    questionAr: "هل مريم وفية؟",
    answer: "Yes, loyalty is one of the qualities that defines her character.",
    answerAr: "نعم، الولاء من الصفات التي تحدد شخصيتها." },
  { id: 19, categoryId: "friendship",
    question: "Does Mariam care about people?",
    questionAr: "هل تهتم مريم بالناس؟",
    answer: "Very much. She enjoys helping others and being there for them.",
    answerAr: "كثيراً. تستمتع بمساعدة الآخرين والتواجد معهم." },
  { id: 20, categoryId: "friendship",
    question: "How does Mariam show she cares?",
    questionAr: "كيف تُظهر مريم اهتمامها؟",
    answer: "Through support, encouragement, kindness, and thoughtful actions.",
    answerAr: "من خلال الدعم والتشجيع واللطف والأفعال المدروسة." },
  { id: 21, categoryId: "friendship",
    question: "What impact does Mariam have on others?",
    questionAr: "ما التأثير الذي تتركه مريم على الآخرين؟",
    answer: "She leaves people feeling happier, supported, and appreciated.",
    answerAr: "تجعل الناس يشعرون بسعادة أكبر ودعم وتقدير." },
  { id: 22, categoryId: "friendship",
    question: "Why is Mariam a valuable friend?",
    questionAr: "لماذا مريم صديقة قيّمة؟",
    answer: "Because she combines trust, kindness, and consistency.",
    answerAr: "لأنها تجمع الثقة واللطف والثبات." },

  // Hobbies & Interests
  { id: 23, categoryId: "hobbies", isPopular: true,
    question: "What are Mariam's hobbies?",
    questionAr: "ما هي هوايات مريم؟",
    answer: "Photography, creating memories, watching movies, Korean dramas, and learning languages.",
    answerAr: "التصوير وخلق الذكريات ومشاهدة الأفلام والمسلسلات الكورية وتعلم اللغات." },
  { id: 24, categoryId: "hobbies",
    question: "Why does Mariam love photography?",
    questionAr: "لماذا تحب مريم التصوير؟",
    answer: "Because photography helps her preserve meaningful memories.",
    answerAr: "لأن التصوير يساعدها على حفظ الذكريات الثمينة." },
  { id: 25, categoryId: "hobbies",
    question: "What does photography mean to Mariam?",
    questionAr: "ماذا يعني التصوير لمريم؟",
    answer: "It is a way to capture special moments and keep them forever.",
    answerAr: "إنه طريقة لالتقاط اللحظات الخاصة والاحتفاظ بها إلى الأبد." },
  { id: 26, categoryId: "hobbies",
    question: "What kind of movies does Mariam enjoy?",
    questionAr: "ما نوع الأفلام التي تستمتع بها مريم؟",
    answer: "She especially enjoys horror movies.",
    answerAr: "تستمتع بأفلام الرعب بشكل خاص." },
  { id: 27, categoryId: "hobbies",
    question: "Why does she like horror movies?",
    questionAr: "لماذا تحب أفلام الرعب؟",
    answer: "She enjoys the excitement and suspense they provide.",
    answerAr: "تستمتع بالإثارة والتشويق الذي توفره." },
  { id: 28, categoryId: "hobbies",
    question: "What TV series does Mariam enjoy?",
    questionAr: "ما المسلسلات التلفزيونية التي تستمتع بها مريم؟",
    answer: "She enjoys Korean dramas the most.",
    answerAr: "تستمتع بالمسلسلات الكورية أكثر من غيرها." },
  { id: 29, categoryId: "hobbies",
    question: "Why does she like Korean dramas?",
    questionAr: "لماذا تحب المسلسلات الكورية؟",
    answer: "Because of their stories, emotions, and cultural atmosphere.",
    answerAr: "بسبب قصصها ومشاعرها وجوها الثقافي." },
  { id: 30, categoryId: "hobbies",
    question: "Does Mariam like Korean culture?",
    questionAr: "هل تحب مريم الثقافة الكورية؟",
    answer: "Yes, she has a strong interest in Korean culture.",
    answerAr: "نعم، لديها اهتمام قوي بالثقافة الكورية." },
  { id: 31, categoryId: "hobbies",
    question: "What languages is Mariam interested in?",
    questionAr: "ما اللغات التي تهتم مريم بتعلمها؟",
    answer: "She is especially interested in learning Korean.",
    answerAr: "تهتم بشكل خاص بتعلم اللغة الكورية." },
  { id: 32, categoryId: "hobbies",
    question: "Why does Mariam enjoy learning languages?",
    questionAr: "لماذا تستمتع مريم بتعلم اللغات؟",
    answer: "Because she loves learning new things and exploring cultures.",
    answerAr: "لأنها تحب تعلم أشياء جديدة واستكشاف الثقافات." },
  { id: 33, categoryId: "hobbies",
    question: "What music does Mariam enjoy?",
    questionAr: "ما الموسيقى التي تستمتع بها مريم؟",
    answer: "She enjoys Korean music and songs by Amr Diab.",
    answerAr: "تستمتع بالموسيقى الكورية وأغاني عمرو دياب." },
  { id: 34, categoryId: "hobbies",
    question: "Who are her favorite artists?",
    questionAr: "من هم فنانوها المفضلون؟",
    answer: "She enjoys Korean artists as well as Amr Diab.",
    answerAr: "تستمتع بالفنانين الكوريين وعمرو دياب." },
  { id: 35, categoryId: "hobbies", isPopular: true,
    question: "What is Mariam's favorite food?",
    questionAr: "ما هو الطعام المفضل لمريم؟",
    answer: "Sushi is her favorite food.",
    answerAr: "السوشي هو طعامها المفضل." },
  { id: 36, categoryId: "hobbies",
    question: "Does Mariam enjoy going out?",
    questionAr: "هل تستمتع مريم بالخروج؟",
    answer: "Yes, she loves spending time outside and creating memories.",
    answerAr: "نعم، تحب قضاء الوقت في الخارج وخلق الذكريات." },

  // Achievements & Ambition
  { id: 37, categoryId: "achievements",
    question: "Is Mariam ambitious?",
    questionAr: "هل مريم طموحة؟",
    answer: "Yes, she is highly ambitious and always works on improving herself.",
    answerAr: "نعم، هي طموحة جداً وتعمل دائماً على تحسين نفسها." },
  { id: 38, categoryId: "achievements",
    question: "What motivates Mariam?",
    questionAr: "ما الذي يحفز مريم؟",
    answer: "Growth, learning, and becoming the best version of herself.",
    answerAr: "النمو والتعلم والسعي لتكون أفضل نسخة من نفسها." },
  { id: 39, categoryId: "achievements",
    question: "Is Mariam hardworking?",
    questionAr: "هل مريم مجتهدة؟",
    answer: "Yes, she is focused, responsible, and dedicated.",
    answerAr: "نعم، هي مركّزة ومسؤولة ومخلصة." },
  { id: 40, categoryId: "achievements",
    question: "What are Mariam's achievements?",
    questionAr: "ما هي إنجازات مريم؟",
    answer: "She has achievements in academics, language learning, work, and personal growth.",
    answerAr: "لديها إنجازات في الأكاديميا وتعلم اللغات والعمل والنمو الشخصي." },
  { id: 41, categoryId: "achievements",
    question: "How does Mariam approach her work?",
    questionAr: "كيف تتعامل مريم مع عملها؟",
    answer: "With commitment, responsibility, and attention to improvement.",
    answerAr: "بالتزام ومسؤولية واهتمام بالتحسين." },
  { id: 42, categoryId: "achievements",
    question: "What makes Mariam successful?",
    questionAr: "ما الذي يجعل مريم ناجحة؟",
    answer: "Her determination and willingness to keep learning.",
    answerAr: "إصرارها واستعدادها للاستمرار في التعلم." },
  { id: 43, categoryId: "achievements",
    question: "How does Mariam handle challenges?",
    questionAr: "كيف تتعامل مريم مع التحديات؟",
    answer: "She faces them with patience, effort, and a positive mindset.",
    answerAr: "تواجهها بصبر وجهد وعقلية إيجابية." },
  { id: 44, categoryId: "achievements",
    question: "Does Mariam enjoy learning new things?",
    questionAr: "هل تستمتع مريم بتعلم أشياء جديدة؟",
    answer: "Yes, continuous learning is an important part of her personality.",
    answerAr: "نعم، التعلم المستمر جزء مهم من شخصيتها." },
  { id: 45, categoryId: "achievements",
    question: "What is her attitude toward self-improvement?",
    questionAr: "ما موقفها من تطوير الذات؟",
    answer: "She believes in constantly becoming better and developing new skills.",
    answerAr: "تؤمن بالتحسن المستمر وتطوير مهارات جديدة." },
  { id: 46, categoryId: "achievements",
    question: "What inspires Mariam to keep moving forward?",
    questionAr: "ما الذي يلهم مريم للمضي قدماً؟",
    answer: "Her goals, ambition, and desire for growth.",
    answerAr: "أهدافها وطموحها ورغبتها في النمو." },

  // Fun Facts
  { id: 47, categoryId: "fun",
    question: "What makes Mariam laugh?",
    questionAr: "ما الذي يضحك مريم؟",
    answer: "Even simple and silly jokes can make her laugh.",
    answerAr: "حتى النكات البسيطة والسخيفة يمكنها أن تضحكها." },
  { id: 48, categoryId: "fun",
    question: "Does Mariam enjoy surprises?",
    questionAr: "هل تستمتع مريم بالمفاجآت؟",
    answer: "Yes, especially thoughtful and meaningful surprises.",
    answerAr: "نعم، خاصة المفاجآت المدروسة والهادفة." },
  { id: 49, categoryId: "fun",
    question: "Is Mariam social?",
    questionAr: "هل مريم اجتماعية؟",
    answer: "Yes, she enjoys spending time with people she cares about.",
    answerAr: "نعم، تستمتع بقضاء الوقت مع من تهتم بهم." },
  { id: 50, categoryId: "fun",
    question: "Does Mariam enjoy being alone sometimes?",
    questionAr: "هل تستمتع مريم بالوقت وحدها أحياناً؟",
    answer: "Yes, she occasionally enjoys quiet time to relax and recharge.",
    answerAr: "نعم، تستمتع أحياناً بوقت هادئ للراحة وإعادة الشحن." },
  { id: 51, categoryId: "fun", isPopular: true,
    question: "What is something Mariam never gets tired of?",
    questionAr: "ما الذي لا تمل منه مريم أبداً؟",
    answer: "Taking photos and creating memories.",
    answerAr: "التقاط الصور وخلق الذكريات." },
  { id: 52, categoryId: "fun",
    question: "Can Mariam enjoy games?",
    questionAr: "هل يمكن لمريم أن تستمتع بالألعاب؟",
    answer: "Yes, especially when friends encourage her to join.",
    answerAr: "نعم، خاصة عندما يشجعها الأصدقاء على الانضمام." },
  { id: 53, categoryId: "fun",
    question: "Is Mariam usually on time?",
    questionAr: "هل مريم دائماً في الوقت المحدد؟",
    answer: "Most of the time, although not always.",
    answerAr: "في معظم الأوقات، وإن لم يكن دائماً." },
  { id: 54, categoryId: "fun",
    question: "What random fact describes Mariam well?",
    questionAr: "ما الحقيقة العشوائية التي تصف مريم بشكل جيد؟",
    answer: "She can turn an ordinary moment into a memorable one with a simple photo.",
    answerAr: "يمكنها تحويل لحظة عادية إلى لحظة لا تُنسى بصورة بسيطة." },

  // Special Questions
  { id: 55, categoryId: "special", isPopular: true,
    question: "What would make Mariam happy?",
    questionAr: "ما الذي يجعل مريم سعيدة؟",
    answer: "Meaningful memories, loved ones, and thoughtful experiences.",
    answerAr: "الذكريات الهادفة والأحباء والتجارب المدروسة." },
  { id: 56, categoryId: "special",
    question: "What gift would suit Mariam?",
    questionAr: "ما الهدية التي تناسب مريم؟",
    answer: "Something related to photography, memories, Korean culture, or personal meaning.",
    answerAr: "شيء متعلق بالتصوير أو الذكريات أو الثقافة الكورية أو ذو معنى شخصي." },
  { id: 57, categoryId: "special", isSecret: true,
    question: "What would a perfect day look like for Mariam?",
    questionAr: "كيف سيبدو اليوم المثالي لمريم؟",
    answer: "A day filled with laughter, photos, good food, and people she loves.",
    answerAr: "يوم مليء بالضحك والصور والطعام الجيد والناس الذين تحبهم." },
  { id: 58, categoryId: "special",
    question: "Why is Mariam worth celebrating?",
    questionAr: "لماذا مريم تستحق الاحتفال؟",
    answer: "Because she positively impacts the lives of the people around her.",
    answerAr: "لأنها تؤثر إيجابياً في حياة من حولها." },
  { id: 59, categoryId: "special", isSecret: true,
    question: "What makes Mariam unforgettable?",
    questionAr: "ما الذي يجعل مريم لا تُنسى؟",
    answer: "Her kindness, warmth, and supportive nature.",
    answerAr: "لطفها ودفؤها وطبيعتها الداعمة." },
  { id: 60, categoryId: "special",
    question: "What would friends say about Mariam?",
    questionAr: "ماذا سيقول أصدقاء مريم عنها؟",
    answer: "That she is caring, loyal, cheerful, and dependable.",
    answerAr: "إنها مهتمة ووفية ومرحة ويمكن الاعتماد عليها." },
  { id: 61, categoryId: "special",
    question: "What is the best thing about Mariam?",
    questionAr: "ما أفضل شيء في مريم؟",
    answer: "Her genuine heart and the way she cares about others.",
    answerAr: "قلبها الصادق وطريقتها في الاهتمام بالآخرين." },
  { id: 62, categoryId: "special",
    question: "Why does Mariam deserve appreciation?",
    questionAr: "لماذا تستحق مريم التقدير؟",
    answer: "Because she consistently gives kindness and support to those around her.",
    answerAr: "لأنها تمنح اللطف والدعم باستمرار لمن حولها." },
  { id: 63, categoryId: "special", isSecret: true,
    question: "What should someone remember about Mariam?",
    questionAr: "ما الذي يجب أن يتذكره الناس عن مريم؟",
    answer: "Her positivity, ambition, and ability to make people feel valued.",
    answerAr: "إيجابيتها وطموحها وقدرتها على جعل الناس يشعرون بالتقدير." },
  { id: 64, categoryId: "special", isPopular: true,
    question: "What does The Mariam Universe represent?",
    questionAr: "ماذا يمثل عالم مريم؟",
    answer: "A celebration of Mariam's personality, memories, achievements, and story.",
    answerAr: "احتفال بشخصية مريم وذكرياتها وإنجازاتها وقصتها." },
];

const DISCOVER_FACTS = [
  { en: "Loves Photography", ar: "تحب التصوير", icon: "📸" },
  { en: "Loves Sushi", ar: "تحب السوشي", icon: "🍣" },
  { en: "Loves Korean Culture", ar: "تحب الثقافة الكورية", icon: "🇰🇷" },
  { en: "Loves Horror Movies", ar: "تحب أفلام الرعب", icon: "🎬" },
  { en: "Loves Learning", ar: "تحب التعلم", icon: "📚" },
  { en: "Always Supportive", ar: "دائماً داعمة", icon: "💪" },
  { en: "Creates Memories", ar: "تخلق الذكريات", icon: "✨" },
  { en: "Loyal Friend", ar: "صديقة وفية", icon: "💖" },
  { en: "Listens to Amr Diab", ar: "تستمع لعمرو دياب", icon: "🎵" },
  { en: "Learning Korean", ar: "تتعلم الكورية", icon: "🗣️" },
  { en: "Enjoys Going Out", ar: "تحب الخروج", icon: "🌟" },
  { en: "Birthday: May 29", ar: "عيد ميلادها: 29 مايو", icon: "🎂" },
];

const ACHIEVEMENTS_DATA = [
  { id: "beginner", threshold: 10, icon: "🏅", en: "Mariam Beginner", ar: "مبتدئة في عالم مريم", desc_en: "Opened 10 questions", desc_ar: "فتحت 10 أسئلة" },
  { id: "explorer", threshold: 30, icon: "🏅", en: "Mariam Explorer", ar: "مستكشفة عالم مريم", desc_en: "Opened 30 questions", desc_ar: "فتحت 30 سؤالاً" },
  { id: "expert", threshold: 64, icon: "🏆", en: "Mariam Expert", ar: "خبيرة في عالم مريم", desc_en: "Discovered all questions", desc_ar: "اكتشفت كل الأسئلة" },
];

// ─── Storage helpers ───────────────────────────────────────────────────────────

function loadSet(key: string): Set<number> {
  try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); } catch { return new Set(); }
}
function saveSet(key: string, s: Set<number>) {
  localStorage.setItem(key, JSON.stringify([...s]));
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function MariamExplorer() {
  const [lang, setLang] = useState<Lang>("en");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<View>("explorer");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<QAItem | null>(null);
  const [favorites, setFavorites] = useState<Set<number>>(() => loadSet("mxp_favorites"));
  const [explored, setExplored] = useState<Set<number>>(() => loadSet("mxp_explored"));
  const [copied, setCopied] = useState(false);
  const [unlockedAchievement, setUnlockedAchievement] = useState<string | null>(null);
  const [discoverIndex, setDiscoverIndex] = useState(0);
  const [savedQuestions, setSavedQuestions] = useState<Set<number>>(() => loadSet("mxp_saved"));

  const isAr = lang === "ar";
  const secretUnlocked = explored.size >= 20;
  const visibleQuestions = useMemo(() =>
    ALL_QUESTIONS.filter(q => q.isSecret ? secretUnlocked : true),
    [secretUnlocked]
  );
  const totalVisible = visibleQuestions.length;

  // Daily highlight — stable per day using date as seed
  const dailyHighlight = useMemo(() => {
    const seed = new Date().toDateString();
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
    const publicQs = ALL_QUESTIONS.filter(q => !q.isSecret);
    return publicQs[Math.abs(hash) % publicQs.length];
  }, []);

  // Filtered questions for search
  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return visibleQuestions.filter(item =>
      (isAr ? item.questionAr : item.question).toLowerCase().includes(q) ||
      (isAr ? item.answerAr : item.answer).toLowerCase().includes(q)
    );
  }, [search, visibleQuestions, isAr]);

  const popularQuestions = useMemo(() => visibleQuestions.filter(q => q.isPopular), [visibleQuestions]);

  const markExplored = useCallback((id: number) => {
    setExplored(prev => {
      const next = new Set(prev);
      next.add(id);
      saveSet("mxp_explored", next);
      // Check achievements
      const count = next.size;
      for (const a of ACHIEVEMENTS_DATA) {
        if (count === a.threshold && !loadSet("mxp_ach").has(a.threshold)) {
          const ach = new Set(loadSet("mxp_ach"));
          ach.add(a.threshold);
          saveSet("mxp_ach", ach);
          setUnlockedAchievement(a.id);
          setTimeout(() => setUnlockedAchievement(null), 3500);
        }
      }
      return next;
    });
  }, []);

  const openQuestion = useCallback((q: QAItem) => {
    setSelectedQuestion(q);
    setView("answer");
    markExplored(q.id);
  }, [markExplored]);

  const toggleFavorite = (id: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      saveSet("mxp_favorites", next);
      return next;
    });
  };

  const toggleSaved = (id: number) => {
    setSavedQuestions(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      saveSet("mxp_saved", next);
      return next;
    });
  };

  const copyAnswer = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const surpriseMe = () => {
    const pool = visibleQuestions;
    const random = pool[Math.floor(Math.random() * pool.length)];
    openQuestion(random);
  };

  const getRelated = (q: QAItem) =>
    visibleQuestions.filter(x => x.categoryId === q.categoryId && x.id !== q.id).slice(0, 4);

  // Cycling discover facts
  useEffect(() => {
    const t = setInterval(() => setDiscoverIndex(i => (i + 1) % DISCOVER_FACTS.length), 2500);
    return () => clearInterval(t);
  }, []);

  const unlockedAchievements = useMemo(() => {
    const stored = loadSet("mxp_ach");
    return ACHIEVEMENTS_DATA.filter(a => stored.has(a.threshold));
  }, [explored]);

  const t = {
    back: isAr ? "رجوع للكون" : "Back to Universe",
    title: isAr ? "مستكشف مريم" : "Mariam Explorer",
    subtitle: isAr ? "اكتشفي قصصها وهواياتها وإنجازاتها وكل ما يجعل مريم مميزة." : "Discover her stories, hobbies, achievements, and everything that makes Mariam special.",
    searchPlaceholder: isAr ? "ابحثي عن سؤال عن مريم..." : "Search a question about Mariam...",
    questionsAvailable: (n: number) => isAr ? `${n} سؤال متاح` : `${n} Questions Available`,
    popular: isAr ? "الأسئلة الشائعة" : "Popular Questions",
    categories: isAr ? "التصنيفات" : "Categories",
    surpriseMe: isAr ? "فاجئني" : "Surprise Me",
    discover: isAr ? "اكتشفي مريم" : "Discover Mariam",
    readMode: isAr ? "اقرئي عن مريم" : "Read About Mariam",
    favorites: isAr ? "المفضلة" : "Favorites",
    progress: isAr ? "الأسئلة المستكشفة" : "Questions Explored",
    dailyHighlight: isAr ? "نجمة اليوم" : "Today's Highlight",
    question: isAr ? "السؤال" : "Question",
    answer: isAr ? "الإجابة" : "Answer",
    related: isAr ? "قد يعجبك أيضاً" : "You May Also Like",
    back_to_explorer: isAr ? "رجوع للاستكشاف" : "Back to Explorer",
    copy: isAr ? "نسخ" : "Copy",
    copied: isAr ? "تم النسخ" : "Copied",
    secretUnlock: isAr ? "أسئلة سرية متاحة الآن" : "Secret Questions Now Unlocked",
    secretHint: isAr ? `استكشفي ${20 - explored.size} سؤال آخر لفتح الأسئلة السرية` : `Explore ${20 - explored.size} more questions to unlock secret questions`,
    noFavorites: isAr ? "لا توجد مفضلة بعد. أضفي بعض الأسئلة!" : "No favorites yet. Add some questions!",
    achievements: isAr ? "الإنجازات" : "Achievements",
    achievementUnlocked: isAr ? "إنجاز جديد!" : "Achievement Unlocked!",
  };

  const StarField = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 70 }).map((_, i) => (
        <motion.div key={i} className="absolute rounded-full bg-white"
          style={{ left: `${(i * 137.508) % 100}%`, top: `${(i * 97.3) % 100}%`, width: `${(i % 3) + 0.5}px`, height: `${(i % 3) + 0.5}px`, opacity: (i % 10) * 0.04 + 0.03 }}
          animate={{ opacity: [null, (i % 10) * 0.05 + 0.1, null] }}
          transition={{ duration: (i % 5) + 2, repeat: Infinity, repeatType: "mirror", delay: (i % 4) * 0.5 }} />
      ))}
    </div>
  );

  // ─── Achievement Toast ───────────────────────────────────────────────────────
  const achievementData = unlockedAchievement ? ACHIEVEMENTS_DATA.find(a => a.id === unlockedAchievement) : null;

  // ─── Answer View ─────────────────────────────────────────────────────────────
  if (view === "answer" && selectedQuestion) {
    const q = selectedQuestion;
    const related = getRelated(q);
    const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
    const answerText = isAr ? q.answerAr : q.answer;
    const questionText = isAr ? q.questionAr : q.question;

    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily: "Inter, sans-serif", direction: isAr ? "rtl" : "ltr" }}>
        <StarField />
        <AnimatePresence>
          {achievementData && (
            <motion.div initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -60 }}
              className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl flex items-center gap-3"
              style={{ background: "linear-gradient(135deg, #b8860b, #daa520)", boxShadow: "0 8px 32px rgba(184,134,11,0.4)" }}>
              <span className="text-xl">{achievementData.icon}</span>
              <div><div className="text-xs text-white/70">{t.achievementUnlocked}</div>
                <div className="text-white font-semibold text-sm">{isAr ? achievementData.ar : achievementData.en}</div></div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <button onClick={() => setView("explorer")}
            className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm mb-8">
            {isAr ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {t.back_to_explorer}
          </button>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            {/* Category tag */}
            <div className="flex items-center gap-2 mb-5">
              <span className="text-lg">{cat.icon}</span>
              <span className="text-xs uppercase tracking-widest" style={{ color: cat.color }}>
                {isAr ? cat.ar : cat.en}
              </span>
            </div>

            {/* Question */}
            <div className="rounded-2xl p-6 mb-4" style={{ background: `${cat.color}10`, border: `1px solid ${cat.color}25` }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs uppercase tracking-widest text-white/40">{t.question}</span>
              </div>
              <p className="text-white text-xl font-light leading-relaxed" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                {questionText}
              </p>
            </div>

            {/* Answer */}
            <div className="rounded-2xl p-6 mb-5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={13} className="text-amber-400" />
                <span className="text-xs uppercase tracking-widest text-white/40">{t.answer}</span>
              </div>
              <p className="text-white/90 text-base leading-relaxed">{answerText}</p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 flex-wrap mb-8">
              {[
                { icon: copied ? <Check size={14} /> : <Copy size={14} />, label: copied ? t.copied : t.copy, action: () => copyAnswer(answerText), active: copied },
                { icon: <Heart size={14} />, label: isAr ? "مفضلة" : "Favorite", action: () => toggleFavorite(q.id), active: favorites.has(q.id) },
                { icon: <Bookmark size={14} />, label: isAr ? "حفظ" : "Save", action: () => toggleSaved(q.id), active: savedQuestions.has(q.id) },
                { icon: <Share2 size={14} />, label: isAr ? "مشاركة" : "Share", action: () => copyAnswer(`${questionText}\n\n${answerText}`) },
              ].map((btn, i) => (
                <motion.button key={i} whileTap={{ scale: 0.95 }} onClick={btn.action}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
                  style={{
                    background: btn.active ? "rgba(184,134,11,0.2)" : "rgba(255,255,255,0.05)",
                    border: btn.active ? "1px solid rgba(184,134,11,0.4)" : "1px solid rgba(255,255,255,0.08)",
                    color: btn.active ? "#daa520" : "rgba(255,255,255,0.6)"
                  }}>
                  {btn.icon}
                  <span>{btn.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Related questions */}
            {related.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Star size={13} className="text-amber-400/60" />
                  <span className="text-xs uppercase tracking-widest text-white/30">{t.related}</span>
                </div>
                <div className="space-y-2">
                  {related.map(rq => (
                    <motion.button key={rq.id} whileHover={{ x: isAr ? -4 : 4 }}
                      onClick={() => openQuestion(rq)}
                      className="w-full text-left px-4 py-3 rounded-xl flex items-center justify-between group transition-all"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <span className="text-white/70 text-sm group-hover:text-white transition-colors">
                        {isAr ? rq.questionAr : rq.question}
                      </span>
                      {isAr ? <ChevronLeft size={14} className="text-white/20 group-hover:text-white/60 flex-shrink-0 ms-2" />
                        : <ChevronRight size={14} className="text-white/20 group-hover:text-white/60 flex-shrink-0 ms-2" />}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  // ─── Favorites View ───────────────────────────────────────────────────────────
  if (view === "favorites") {
    const favList = visibleQuestions.filter(q => favorites.has(q.id));
    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily: "Inter, sans-serif", direction: isAr ? "rtl" : "ltr" }}>
        <StarField />
        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <button onClick={() => setView("explorer")}
            className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm mb-8">
            {isAr ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {t.back_to_explorer}
          </button>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="text-3xl font-light mb-6" style={{ fontFamily: "Cormorant Garamond, serif" }}>
              {isAr ? "المفضلة" : "Favorite Questions"}
            </h2>
            {favList.length === 0
              ? <p className="text-white/30 text-center py-16">{t.noFavorites}</p>
              : <div className="space-y-3">
                  {favList.map(q => (
                    <motion.button key={q.id} whileHover={{ scale: 1.01 }} onClick={() => openQuestion(q)}
                      className="w-full text-left p-4 rounded-2xl"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(184,134,11,0.2)" }}>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-white/80 text-sm">{isAr ? q.questionAr : q.question}</p>
                        <Heart size={14} className="text-amber-400 flex-shrink-0 mt-0.5" fill="#daa520" />
                      </div>
                    </motion.button>
                  ))}
                </div>
            }
          </motion.div>
        </div>
      </div>
    );
  }

  // ─── Read Mode ────────────────────────────────────────────────────────────────
  if (view === "read") {
    const readList = visibleQuestions.filter(q => !q.isSecret);
    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily: "Inter, sans-serif", direction: isAr ? "rtl" : "ltr" }}>
        <StarField />
        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <button onClick={() => setView("explorer")}
            className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm mb-8">
            {isAr ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {t.back_to_explorer}
          </button>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-8">
              <BookOpen size={20} className="text-amber-400/70" />
              <h2 className="text-3xl font-light" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                {t.readMode}
              </h2>
            </div>
            <div className="space-y-5">
              {readList.map((q, i) => {
                const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
                return (
                  <motion.div key={q.id}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.02, 0.6) }}
                    className="rounded-2xl p-5 cursor-pointer transition-all hover:scale-[1.01]"
                    style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${cat.color}20` }}
                    onClick={() => openQuestion(q)}>
                    <div className="flex items-center gap-2 mb-2">
                      <span>{cat.icon}</span>
                      <span className="text-xs" style={{ color: cat.color }}>{isAr ? cat.ar : cat.en}</span>
                    </div>
                    <p className="text-white/80 text-sm font-medium mb-2">{isAr ? q.questionAr : q.question}</p>
                    <p className="text-white/40 text-xs leading-relaxed line-clamp-2">{isAr ? q.answerAr : q.answer}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ─── Main Explorer View ───────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily: "Inter, sans-serif", direction: isAr ? "rtl" : "ltr" }}>
      <StarField />

      {/* Ambient glows */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(184,134,11,0.05) 0%, transparent 70%)" }} />
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(147,112,219,0.04) 0%, transparent 70%)" }} />

      {/* Achievement Toast */}
      <AnimatePresence>
        {achievementData && (
          <motion.div initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -60 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl flex items-center gap-3"
            style={{ background: "linear-gradient(135deg, #b8860b, #daa520)", boxShadow: "0 8px 32px rgba(184,134,11,0.4)" }}>
            <span className="text-xl">{achievementData.icon}</span>
            <div><div className="text-xs text-white/70">{t.achievementUnlocked}</div>
              <div className="text-white font-semibold text-sm">{isAr ? achievementData.ar : achievementData.en}</div></div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-4xl mx-auto px-5 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-10 flex-wrap gap-4">
          <div>
            <Link href="/universe">
              <button className="flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm mb-4">
                {isAr ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
                {t.back}
              </button>
            </Link>
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
              <div className="text-amber-400/50 text-xs uppercase tracking-widest mb-1">
                {isAr ? "مرحباً بك في" : "Welcome to"}
              </div>
              <h1 className="text-4xl md:text-5xl font-light text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                {isAr ? "مستكشف مريم" : "Mariam Explorer"}
              </h1>
              <p className="text-white/35 text-sm mt-2 max-w-md leading-relaxed">{t.subtitle}</p>
            </motion.div>
          </div>

          {/* Language switcher */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
            className="flex items-center gap-1 p-1 rounded-xl flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            {(["en", "ar"] as Lang[]).map(l => (
              <button key={l} onClick={() => setLang(l)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all"
                style={{
                  background: lang === l ? "rgba(184,134,11,0.2)" : "transparent",
                  color: lang === l ? "#daa520" : "rgba(255,255,255,0.4)",
                  border: lang === l ? "1px solid rgba(184,134,11,0.3)" : "1px solid transparent"
                }}>
                <Globe size={12} />
                {l === "en" ? "English" : "العربية"}
              </button>
            ))}
          </motion.div>
        </div>

        {/* Quick actions row */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-2 mb-8">
          {[
            { icon: <Shuffle size={14} />, label: t.surpriseMe, action: surpriseMe, color: "#9370db" },
            { icon: <BookOpen size={14} />, label: t.readMode, action: () => setView("read"), color: "#4169e1" },
            { icon: <Heart size={14} />, label: `${t.favorites} (${favorites.size})`, action: () => setView("favorites"), color: "#e91e63" },
          ].map((btn, i) => (
            <motion.button key={i} whileTap={{ scale: 0.96 }} onClick={btn.action}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all hover:scale-105"
              style={{ background: `${btn.color}12`, border: `1px solid ${btn.color}30`, color: btn.color }}>
              {btn.icon}
              {btn.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Search */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="relative mb-8">
          <div className="flex items-center gap-3 rounded-2xl px-5 py-4"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <Search size={18} className="text-white/30 flex-shrink-0" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="flex-1 bg-transparent text-white placeholder-white/30 text-sm outline-none"
              style={{ fontFamily: "Inter, sans-serif" }} />
            {search && (
              <button onClick={() => setSearch("")} className="text-white/30 hover:text-white/60 transition-colors">
                <X size={15} />
              </button>
            )}
          </div>

          {/* Search results */}
          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-20"
                style={{ background: "#0f0f1a", border: "1px solid rgba(255,255,255,0.1)" }}>
                <div className="p-2 max-h-72 overflow-y-auto">
                  {searchResults.map(q => {
                    const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
                    return (
                      <button key={q.id} onClick={() => { openQuestion(q); setSearch(""); }}
                        className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 transition-colors flex items-start gap-3 group">
                        <span className="text-base flex-shrink-0 mt-0.5">{cat.icon}</span>
                        <div>
                          <p className="text-white/80 text-sm group-hover:text-white transition-colors">
                            {isAr ? q.questionAr : q.question}
                          </p>
                          <p className="text-white/30 text-xs mt-0.5 line-clamp-1">{isAr ? q.answerAr : q.answer}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Stats row */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="flex flex-wrap gap-6 mb-10">
          <div className="flex items-center gap-2">
            <BookOpen size={14} className="text-amber-400/60" />
            <span className="text-white/60 text-sm">{t.questionsAvailable(totalVisible)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Eye size={14} className="text-purple-400/60" />
            <span className="text-white/60 text-sm">{t.progress}: <span className="text-white font-medium">{explored.size}</span> / {totalVisible}</span>
          </div>
          {unlockedAchievements.length > 0 && (
            <div className="flex items-center gap-2">
              <Trophy size={14} className="text-amber-400/60" />
              <span className="text-white/60 text-sm">{t.achievements}: {unlockedAchievements.map(a => a.icon).join(" ")}</span>
            </div>
          )}
        </motion.div>

        {/* Progress bar */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mb-10">
          <div className="h-1 w-full rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
            <motion.div className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #b8860b, #daa520, #c9956a)" }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((explored.size / totalVisible) * 100, 100)}%` }}
              transition={{ duration: 1, ease: "easeOut" }} />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Categories + Popular */}
          <div className="lg:col-span-2 space-y-8">

            {/* Daily Highlight */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={13} className="text-amber-400/60" />
                <span className="text-xs uppercase tracking-widest text-white/30">{t.dailyHighlight}</span>
              </div>
              <motion.button whileHover={{ scale: 1.01 }} onClick={() => openQuestion(dailyHighlight)}
                className="w-full text-left p-5 rounded-2xl transition-all"
                style={{ background: "linear-gradient(135deg, rgba(184,134,11,0.1) 0%, rgba(201,149,106,0.05) 100%)", border: "1px solid rgba(184,134,11,0.2)" }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-amber-400/80 text-xs mb-2">{isAr ? "💖 سؤال اليوم" : "💖 Today's Question"}</p>
                    <p className="text-white text-lg font-light leading-relaxed" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                      {isAr ? dailyHighlight.questionAr : dailyHighlight.question}
                    </p>
                  </div>
                  <ArrowRight size={16} className="text-amber-400/40 flex-shrink-0 mt-1" />
                </div>
              </motion.button>
            </motion.div>

            {/* Popular Questions */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm">🔥</span>
                <span className="text-xs uppercase tracking-widest text-white/30">{t.popular}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {popularQuestions.map((q, i) => {
                  const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
                  return (
                    <motion.button key={q.id}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.05 }}
                      whileHover={{ scale: 1.02 }} onClick={() => openQuestion(q)}
                      className="text-left p-4 rounded-xl transition-all group"
                      style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${cat.color}20` }}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm">{cat.icon}</span>
                        <span className="text-xs" style={{ color: cat.color }}>{isAr ? cat.ar : cat.en}</span>
                      </div>
                      <p className="text-white/70 text-sm group-hover:text-white transition-colors line-clamp-2">
                        {isAr ? q.questionAr : q.question}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Categories */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs uppercase tracking-widest text-white/30">{t.categories}</span>
              </div>
              <div className="space-y-2">
                {CATEGORIES.map((cat, ci) => {
                  const catQs = visibleQuestions.filter(q => q.categoryId === cat.id);
                  const exploredInCat = catQs.filter(q => explored.has(q.id)).length;
                  const isExpanded = expandedCategory === cat.id;

                  return (
                    <motion.div key={cat.id}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 + ci * 0.05 }}
                      className="rounded-2xl overflow-hidden"
                      style={{ border: `1px solid ${isExpanded ? cat.color + "35" : "rgba(255,255,255,0.06)"}` }}>

                      {/* Category header */}
                      <button onClick={() => setExpandedCategory(isExpanded ? null : cat.id)}
                        className="w-full text-left p-5 flex items-center justify-between transition-all"
                        style={{ background: isExpanded ? `${cat.color}08` : "rgba(255,255,255,0.02)" }}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                            style={{ background: `${cat.color}15`, border: `1px solid ${cat.color}25` }}>
                            {cat.icon}
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">{isAr ? cat.ar : cat.en}</div>
                            <div className="text-white/30 text-xs mt-0.5">
                              {exploredInCat} / {catQs.length} {isAr ? "مستكشف" : "explored"}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${cat.color}15`, color: cat.color }}>
                            {catQs.length}
                          </span>
                          <ChevronDown size={15} className="text-white/30 transition-transform" style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }} />
                        </div>
                      </button>

                      {/* Category questions */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }} style={{ overflow: "hidden" }}>
                            <div className="px-3 pb-3 space-y-1">
                              {catQs.map(q => (
                                <motion.button key={q.id}
                                  initial={{ opacity: 0, x: isAr ? 8 : -8 }} animate={{ opacity: 1, x: 0 }}
                                  whileHover={{ x: isAr ? -4 : 4 }}
                                  onClick={() => openQuestion(q)}
                                  className="w-full text-left px-4 py-3 rounded-xl flex items-center justify-between group transition-all"
                                  style={{ background: explored.has(q.id) ? `${cat.color}08` : "rgba(255,255,255,0.02)" }}>
                                  <div className="flex items-center gap-3 min-w-0">
                                    {explored.has(q.id) && (
                                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                                    )}
                                    <span className="text-white/60 text-sm group-hover:text-white transition-colors truncate">
                                      {isAr ? q.questionAr : q.question}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 flex-shrink-0 ms-2">
                                    {favorites.has(q.id) && <Heart size={11} className="text-amber-400" fill="#daa520" />}
                                    {isAr ? <ChevronLeft size={13} className="text-white/15 group-hover:text-white/50 transition-colors" />
                                      : <ChevronRight size={13} className="text-white/15 group-hover:text-white/50 transition-colors" />}
                                  </div>
                                </motion.button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">

            {/* Discover Mode */}
            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs uppercase tracking-widest text-white/30">{t.discover}</span>
              </div>
              <div className="rounded-2xl p-5 overflow-hidden relative"
                style={{ background: "rgba(147,112,219,0.06)", border: "1px solid rgba(147,112,219,0.15)" }}>
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(147,112,219,0.1) 0%, transparent 70%)" }} />
                <AnimatePresence mode="wait">
                  <motion.div key={discoverIndex}
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.4 }} className="relative text-center py-3">
                    <div className="text-3xl mb-3">{DISCOVER_FACTS[discoverIndex].icon}</div>
                    <p className="text-white/80 text-sm font-medium">
                      {isAr ? DISCOVER_FACTS[discoverIndex].ar : DISCOVER_FACTS[discoverIndex].en}
                    </p>
                  </motion.div>
                </AnimatePresence>
                <div className="flex justify-center gap-1 mt-3">
                  {DISCOVER_FACTS.map((_, i) => (
                    <div key={i} className="w-1 h-1 rounded-full transition-all"
                      style={{ background: i === discoverIndex ? "#9370db" : "rgba(255,255,255,0.15)" }} />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Surprise Me */}
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={surpriseMe}
              initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
              className="w-full p-5 rounded-2xl flex items-center gap-4 transition-all"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(147,112,219,0.15)", border: "1px solid rgba(147,112,219,0.3)" }}>
                <Shuffle size={18} className="text-purple-400" />
              </div>
              <div className="text-left">
                <div className="text-white text-sm font-medium">{isAr ? "فاجئني" : "Surprise Me"}</div>
                <div className="text-white/30 text-xs">{isAr ? "سؤال عشوائي" : "Random question"}</div>
              </div>
            </motion.button>

            {/* Secret Questions */}
            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }}
              className="rounded-2xl p-5"
              style={{ background: secretUnlocked ? "rgba(184,134,11,0.07)" : "rgba(255,255,255,0.02)", border: secretUnlocked ? "1px solid rgba(184,134,11,0.2)" : "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-2 mb-2">
                {secretUnlocked ? <span className="text-base">🎁</span> : <Lock size={14} className="text-white/30" />}
                <span className="text-sm font-medium" style={{ color: secretUnlocked ? "#daa520" : "rgba(255,255,255,0.3)" }}>
                  {isAr ? "أسئلة سرية" : "Secret Questions"}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: secretUnlocked ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.25)" }}>
                {secretUnlocked ? (isAr ? t.secretUnlock : t.secretUnlock) : t.secretHint}
              </p>
              {secretUnlocked && (
                <button onClick={() => setExpandedCategory("special")}
                  className="mt-3 text-xs text-amber-400/70 hover:text-amber-400 transition-colors flex items-center gap-1">
                  {isAr ? "استكشفي الأسئلة السرية" : "Explore secret questions"}
                  <ArrowRight size={11} />
                </button>
              )}
            </motion.div>

            {/* Achievements */}
            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
              className="rounded-2xl p-5"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-2 mb-4">
                <Trophy size={14} className="text-amber-400/50" />
                <span className="text-xs uppercase tracking-widest text-white/30">{t.achievements}</span>
              </div>
              <div className="space-y-3">
                {ACHIEVEMENTS_DATA.map(a => {
                  const unlocked = explored.size >= a.threshold;
                  return (
                    <div key={a.id} className="flex items-center gap-3">
                      <span className="text-lg" style={{ filter: unlocked ? "none" : "grayscale(1) opacity(0.3)" }}>{a.icon}</span>
                      <div>
                        <div className="text-xs font-medium" style={{ color: unlocked ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.25)" }}>
                          {isAr ? a.ar : a.en}
                        </div>
                        <div className="text-xs" style={{ color: unlocked ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.15)" }}>
                          {isAr ? a.desc_ar : a.desc_en}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Ask something else — secondary */}
            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.65 }}
              className="rounded-2xl p-4 text-center"
              style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)" }}>
              <p className="text-white/20 text-xs mb-1">{isAr ? "لديك سؤال مختلف؟" : "Have a different question?"}</p>
              <button onClick={() => {
                const el = document.querySelector<HTMLInputElement>("input[type=text], input:not([type])");
                el?.focus();
              }} className="text-white/30 text-xs hover:text-white/50 transition-colors">
                {isAr ? "ابحثي بحرية" : "Search freely above"}
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
