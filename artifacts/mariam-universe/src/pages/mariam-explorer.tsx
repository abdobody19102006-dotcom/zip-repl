import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import confetti from "canvas-confetti";
import {
  ChevronLeft, Search, Shuffle, BookOpen, Heart, Star, Copy,
  Share2, Bookmark, ChevronRight, ChevronDown, Sparkles, Globe,
  Trophy, Lock, Eye, ArrowRight, X, Check, RotateCcw,
  BarChart3, Gift, Flame, Volume2, VolumeX, Map, Zap, Crown
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────
type Lang = "en" | "ar";
type View = "explorer" | "answer" | "favorites" | "read" | "constellation" | "stats" | "birthday";

interface QAItem {
  id: number;
  categoryId: string;
  question: string;
  questionAr: string;
  answer: string;
  answerAr: string;
  isPopular?: boolean;
  isSecret?: boolean;
}

interface Category {
  id: string;
  en: string;
  ar: string;
  icon: string;
  color: string;
}

interface MilestoneData {
  threshold: number;
  icon: string;
  en: string;
  ar: string;
  desc_en: string;
  desc_ar: string;
}

// ─── Data ───────────────────────────────────────────────────────────────────────
const CATEGORIES: Category[] = [
  { id: "about",       en: "About Mariam",             ar: "عن مريم",                   icon: "👤", color: "#daa520" },
  { id: "friendship",  en: "Friendship & Relationships",ar: "الصداقة والعلاقات",          icon: "💖", color: "#e91e63" },
  { id: "hobbies",     en: "Hobbies & Interests",      ar: "الهوايات والاهتمامات",       icon: "🎯", color: "#4169e1" },
  { id: "achievements",en: "Achievements & Ambition",  ar: "الإنجازات والطموح",          icon: "🌟", color: "#ff9800" },
  { id: "fun",         en: "Fun Facts",                ar: "حقائق ممتعة",               icon: "😂", color: "#9370db" },
  { id: "special",     en: "Special Questions",        ar: "أسئلة خاصة",               icon: "🎂", color: "#c9956a" },
];

const ALL_QUESTIONS: QAItem[] = [
  { id:1,  categoryId:"about",        isPopular:true,  question:"Who is Mariam?",                              questionAr:"من هي مريم؟",                                       answer:"Mariam is a kind, ambitious, and supportive person known for her positive energy and genuine care for others.",                                            answerAr:"مريم شخصية طيبة وطموحة وداعمة، معروفة بطاقتها الإيجابية واهتمامها الحقيقي بالآخرين." },
  { id:2,  categoryId:"about",                         question:"What is Mariam like?",                        questionAr:"كيف هي مريم؟",                                      answer:"She is respectful, cheerful, loyal, and always tries to bring positivity into the lives of the people around her.",                                          answerAr:"هي محترمة ومرحة وفية وتحاول دائماً إحضار الإيجابية إلى حياة من حولها." },
  { id:3,  categoryId:"about",                         question:"Describe Mariam in three words.",              questionAr:"صفي مريم بثلاث كلمات.",                              answer:"Kind, Ambitious, Supportive.",                                                                                                                              answerAr:"طيبة، طموحة، داعمة." },
  { id:4,  categoryId:"about",                         question:"What are Mariam's best qualities?",           questionAr:"ما هي أفضل صفات مريم؟",                             answer:"Her kindness, loyalty, sincerity, ambition, and willingness to help others stand out the most.",                                                            answerAr:"طيبتها وولاءها وصدقها وطموحها واستعدادها لمساعدة الآخرين تبرز أكثر من غيرها." },
  { id:5,  categoryId:"about",        isPopular:true,  question:"Why is Mariam special?",                      questionAr:"لماذا مريم مميزة؟",                                  answer:"Because she combines a warm heart with a strong personality and a genuine desire to support the people she cares about.",                                    answerAr:"لأنها تجمع بين القلب الدافئ والشخصية القوية والرغبة الحقيقية في دعم من تهتم بهم." },
  { id:6,  categoryId:"about",                         question:"What makes Mariam unique?",                   questionAr:"ما الذي يجعل مريم فريدة؟",                           answer:"Her ability to balance ambition, kindness, humor, and emotional warmth makes her truly unique.",                                                            answerAr:"قدرتها على الموازنة بين الطموح واللطف والفكاهة والدفء العاطفي تجعلها فريدة حقاً." },
  { id:7,  categoryId:"about",                         question:"What values are important to Mariam?",        questionAr:"ما هي القيم المهمة لمريم؟",                          answer:"She values respect, loyalty, friendship, personal growth, and meaningful relationships.",                                                                   answerAr:"تقدر الاحترام والولاء والصداقة والنمو الشخصي والعلاقات ذات المعنى." },
  { id:8,  categoryId:"about",                         question:"What do people admire most about Mariam?",    questionAr:"ما الذي يعجب الناس في مريم؟",                        answer:"Many people admire her caring nature and the way she consistently supports those around her.",                                                               answerAr:"يُعجب كثيرون بطبيعتها المهتمة وطريقتها في دعم من حولها باستمرار." },
  { id:9,  categoryId:"about",                         question:"What kind of energy does Mariam bring?",      questionAr:"ما هي الطاقة التي تحضرها مريم؟",                     answer:"She brings positive, cheerful, and comforting energy wherever she goes.",                                                                                   answerAr:"تحضر طاقة إيجابية ومرحة ومريحة أينما ذهبت." },
  { id:10, categoryId:"about",                         question:"What makes Mariam memorable?",                questionAr:"ما الذي يجعل مريم لا تُنسى؟",                        answer:"Her personality, kindness, and ability to create meaningful memories make her unforgettable.",                                                               answerAr:"شخصيتها ولطفها وقدرتها على خلق ذكريات ذات معنى تجعلها لا تُنسى." },
  { id:11, categoryId:"about",                         question:"What is Mariam known for?",                   questionAr:"بم تُعرف مريم؟",                                    answer:"She is known for being supportive, ambitious, and genuinely caring.",                                                                                        answerAr:"تُعرف بكونها داعمة وطموحة ومهتمة حقاً." },
  { id:12, categoryId:"about",                         question:"Why do people enjoy being around Mariam?",    questionAr:"لماذا يستمتع الناس بالتواجد مع مريم؟",               answer:"Because she is friendly, fun to talk to, and makes people feel appreciated.",                                                                                answerAr:"لأنها ودية وممتعة في الحديث وتجعل الناس يشعرون بالتقدير." },
  { id:13, categoryId:"friendship",   isPopular:true,  question:"What kind of friend is Mariam?",              questionAr:"ما نوع الصديقة التي هي مريم؟",                       answer:"She is a loyal friend who stands by the people she cares about.",                                                                                            answerAr:"هي صديقة وفية تقف إلى جانب من تهتم بهم." },
  { id:14, categoryId:"friendship",                    question:"Is Mariam a good friend?",                    questionAr:"هل مريم صديقة جيدة؟",                               answer:"Yes, she is supportive, trustworthy, and always willing to help.",                                                                                           answerAr:"نعم، هي داعمة وجديرة بالثقة ومستعدة دائماً للمساعدة." },
  { id:15, categoryId:"friendship",                    question:"Can Mariam be trusted?",                      questionAr:"هل يمكن الوثوق بمريم؟",                              answer:"Absolutely. Loyalty and honesty are among her strongest qualities.",                                                                                         answerAr:"بالتأكيد. الولاء والصدق من أقوى صفاتها." },
  { id:16, categoryId:"friendship",                    question:"How does Mariam support her friends?",         questionAr:"كيف تدعم مريم أصدقاءها؟",                            answer:"She listens, encourages, helps, and stays present when people need her.",                                                                                    answerAr:"تستمع وتشجع وتساعد وتبقى حاضرة عندما يحتاجها الناس." },
  { id:17, categoryId:"friendship",   isPopular:true,  question:"Why do people appreciate Mariam?",            questionAr:"لماذا يقدّر الناس مريم؟",                            answer:"Because she genuinely cares and makes others feel valued.",                                                                                                  answerAr:"لأنها تهتم حقاً وتجعل الآخرين يشعرون بالتقدير." },
  { id:18, categoryId:"friendship",                    question:"Is Mariam loyal?",                            questionAr:"هل مريم وفية؟",                                     answer:"Yes, loyalty is one of the qualities that defines her character.",                                                                                           answerAr:"نعم، الولاء من الصفات التي تحدد شخصيتها." },
  { id:19, categoryId:"friendship",                    question:"Does Mariam care about people?",              questionAr:"هل تهتم مريم بالناس؟",                              answer:"Very much. She enjoys helping others and being there for them.",                                                                                            answerAr:"كثيراً. تستمتع بمساعدة الآخرين والتواجد معهم." },
  { id:20, categoryId:"friendship",                    question:"How does Mariam show she cares?",             questionAr:"كيف تُظهر مريم اهتمامها؟",                           answer:"Through support, encouragement, kindness, and thoughtful actions.",                                                                                          answerAr:"من خلال الدعم والتشجيع واللطف والأفعال المدروسة." },
  { id:21, categoryId:"friendship",                    question:"What impact does Mariam have on others?",     questionAr:"ما التأثير الذي تتركه مريم على الآخرين؟",             answer:"She leaves people feeling happier, supported, and appreciated.",                                                                                            answerAr:"تجعل الناس يشعرون بسعادة أكبر ودعم وتقدير." },
  { id:22, categoryId:"friendship",                    question:"Why is Mariam a valuable friend?",            questionAr:"لماذا مريم صديقة قيّمة؟",                            answer:"Because she combines trust, kindness, and consistency.",                                                                                                    answerAr:"لأنها تجمع الثقة واللطف والثبات." },
  { id:23, categoryId:"hobbies",      isPopular:true,  question:"What are Mariam's hobbies?",                  questionAr:"ما هي هوايات مريم؟",                                answer:"Photography, creating memories, watching movies, Korean dramas, and learning languages.",                                                                     answerAr:"التصوير وخلق الذكريات ومشاهدة الأفلام والمسلسلات الكورية وتعلم اللغات." },
  { id:24, categoryId:"hobbies",                       question:"Why does Mariam love photography?",           questionAr:"لماذا تحب مريم التصوير؟",                            answer:"Because photography helps her preserve meaningful memories.",                                                                                               answerAr:"لأن التصوير يساعدها على حفظ الذكريات الثمينة." },
  { id:25, categoryId:"hobbies",                       question:"What does photography mean to Mariam?",       questionAr:"ماذا يعني التصوير لمريم؟",                           answer:"It is a way to capture special moments and keep them forever.",                                                                                             answerAr:"إنه طريقة لالتقاط اللحظات الخاصة والاحتفاظ بها إلى الأبد." },
  { id:26, categoryId:"hobbies",                       question:"What kind of movies does Mariam enjoy?",      questionAr:"ما نوع الأفلام التي تستمتع بها مريم؟",               answer:"She especially enjoys horror movies.",                                                                                                                      answerAr:"تستمتع بأفلام الرعب بشكل خاص." },
  { id:27, categoryId:"hobbies",                       question:"Why does she like horror movies?",            questionAr:"لماذا تحب أفلام الرعب؟",                             answer:"She enjoys the excitement and suspense they provide.",                                                                                                      answerAr:"تستمتع بالإثارة والتشويق الذي توفره." },
  { id:28, categoryId:"hobbies",                       question:"What TV series does Mariam enjoy?",           questionAr:"ما المسلسلات التلفزيونية التي تستمتع بها مريم؟",      answer:"She enjoys Korean dramas the most.",                                                                                                                       answerAr:"تستمتع بالمسلسلات الكورية أكثر من غيرها." },
  { id:29, categoryId:"hobbies",                       question:"Why does she like Korean dramas?",            questionAr:"لماذا تحب المسلسلات الكورية؟",                       answer:"Because of their stories, emotions, and cultural atmosphere.",                                                                                              answerAr:"بسبب قصصها ومشاعرها وجوها الثقافي." },
  { id:30, categoryId:"hobbies",                       question:"Does Mariam like Korean culture?",            questionAr:"هل تحب مريم الثقافة الكورية؟",                       answer:"Yes, she has a strong interest in Korean culture.",                                                                                                         answerAr:"نعم، لديها اهتمام قوي بالثقافة الكورية." },
  { id:31, categoryId:"hobbies",                       question:"What languages is Mariam interested in?",     questionAr:"ما اللغات التي تهتم مريم بتعلمها؟",                  answer:"She is especially interested in learning Korean.",                                                                                                          answerAr:"تهتم بشكل خاص بتعلم اللغة الكورية." },
  { id:32, categoryId:"hobbies",                       question:"Why does Mariam enjoy learning languages?",   questionAr:"لماذا تستمتع مريم بتعلم اللغات؟",                    answer:"Because she loves learning new things and exploring cultures.",                                                                                             answerAr:"لأنها تحب تعلم أشياء جديدة واستكشاف الثقافات." },
  { id:33, categoryId:"hobbies",                       question:"What music does Mariam enjoy?",               questionAr:"ما الموسيقى التي تستمتع بها مريم؟",                  answer:"She enjoys Korean music and songs by Amr Diab.",                                                                                                            answerAr:"تستمتع بالموسيقى الكورية وأغاني عمرو دياب." },
  { id:34, categoryId:"hobbies",                       question:"Who are her favorite artists?",               questionAr:"من هم فنانوها المفضلون؟",                            answer:"She enjoys Korean artists as well as Amr Diab.",                                                                                                            answerAr:"تستمتع بالفنانين الكوريين وعمرو دياب." },
  { id:35, categoryId:"hobbies",      isPopular:true,  question:"What is Mariam's favorite food?",             questionAr:"ما هو الطعام المفضل لمريم؟",                          answer:"Sushi is her favorite food.",                                                                                                                               answerAr:"السوشي هو طعامها المفضل." },
  { id:36, categoryId:"hobbies",                       question:"Does Mariam enjoy going out?",                questionAr:"هل تستمتع مريم بالخروج؟",                            answer:"Yes, she loves spending time outside and creating memories.",                                                                                               answerAr:"نعم، تحب قضاء الوقت في الخارج وخلق الذكريات." },
  { id:37, categoryId:"achievements",                  question:"Is Mariam ambitious?",                        questionAr:"هل مريم طموحة؟",                                    answer:"Yes, she is highly ambitious and always works on improving herself.",                                                                                       answerAr:"نعم، هي طموحة جداً وتعمل دائماً على تحسين نفسها." },
  { id:38, categoryId:"achievements",                  question:"What motivates Mariam?",                      questionAr:"ما الذي يحفز مريم؟",                                answer:"Growth, learning, and becoming the best version of herself.",                                                                                               answerAr:"النمو والتعلم والسعي لتكون أفضل نسخة من نفسها." },
  { id:39, categoryId:"achievements",                  question:"Is Mariam hardworking?",                      questionAr:"هل مريم مجتهدة؟",                                   answer:"Yes, she is focused, responsible, and dedicated.",                                                                                                          answerAr:"نعم، هي مركّزة ومسؤولة ومخلصة." },
  { id:40, categoryId:"achievements",                  question:"What are Mariam's achievements?",             questionAr:"ما هي إنجازات مريم؟",                               answer:"She has achievements in academics, language learning, work, and personal growth.",                                                                           answerAr:"لديها إنجازات في الأكاديميا وتعلم اللغات والعمل والنمو الشخصي." },
  { id:41, categoryId:"achievements",                  question:"How does Mariam approach her work?",          questionAr:"كيف تتعامل مريم مع عملها؟",                          answer:"With commitment, responsibility, and attention to improvement.",                                                                                            answerAr:"بالتزام ومسؤولية واهتمام بالتحسين." },
  { id:42, categoryId:"achievements",                  question:"What makes Mariam successful?",               questionAr:"ما الذي يجعل مريم ناجحة؟",                           answer:"Her determination and willingness to keep learning.",                                                                                                       answerAr:"إصرارها واستعدادها للاستمرار في التعلم." },
  { id:43, categoryId:"achievements",                  question:"How does Mariam handle challenges?",          questionAr:"كيف تتعامل مريم مع التحديات؟",                       answer:"She faces them with patience, effort, and a positive mindset.",                                                                                             answerAr:"تواجهها بصبر وجهد وعقلية إيجابية." },
  { id:44, categoryId:"achievements",                  question:"Does Mariam enjoy learning new things?",      questionAr:"هل تستمتع مريم بتعلم أشياء جديدة؟",                 answer:"Yes, continuous learning is an important part of her personality.",                                                                                         answerAr:"نعم، التعلم المستمر جزء مهم من شخصيتها." },
  { id:45, categoryId:"achievements",                  question:"What is her attitude toward self-improvement?",questionAr:"ما موقفها من تطوير الذات؟",                          answer:"She believes in constantly becoming better and developing new skills.",                                                                                     answerAr:"تؤمن بالتحسن المستمر وتطوير مهارات جديدة." },
  { id:46, categoryId:"achievements",                  question:"What inspires Mariam to keep moving forward?", questionAr:"ما الذي يلهم مريم للمضي قدماً؟",                    answer:"Her goals, ambition, and desire for growth.",                                                                                                               answerAr:"أهدافها وطموحها ورغبتها في النمو." },
  { id:47, categoryId:"fun",                            question:"What makes Mariam laugh?",                    questionAr:"ما الذي يضحك مريم؟",                                answer:"Even simple and silly jokes can make her laugh.",                                                                                                            answerAr:"حتى النكات البسيطة والسخيفة يمكنها أن تضحكها." },
  { id:48, categoryId:"fun",                            question:"Does Mariam enjoy surprises?",                questionAr:"هل تستمتع مريم بالمفاجآت؟",                          answer:"Yes, especially thoughtful and meaningful surprises.",                                                                                                      answerAr:"نعم، خاصة المفاجآت المدروسة والهادفة." },
  { id:49, categoryId:"fun",                            question:"Is Mariam social?",                           questionAr:"هل مريم اجتماعية؟",                                 answer:"Yes, she enjoys spending time with people she cares about.",                                                                                                answerAr:"نعم، تستمتع بقضاء الوقت مع من تهتم بهم." },
  { id:50, categoryId:"fun",                            question:"Does Mariam enjoy being alone sometimes?",    questionAr:"هل تستمتع مريم بالوقت وحدها أحياناً؟",               answer:"Yes, she occasionally enjoys quiet time to relax and recharge.",                                                                                            answerAr:"نعم، تستمتع أحياناً بوقت هادئ للراحة وإعادة الشحن." },
  { id:51, categoryId:"fun",          isPopular:true,   question:"What is something Mariam never gets tired of?",questionAr:"ما الذي لا تمل منه مريم أبداً؟",                  answer:"Taking photos and creating memories.",                                                                                                                      answerAr:"التقاط الصور وخلق الذكريات." },
  { id:52, categoryId:"fun",                            question:"Can Mariam enjoy games?",                     questionAr:"هل يمكن لمريم أن تستمتع بالألعاب؟",                 answer:"Yes, especially when friends encourage her to join.",                                                                                                       answerAr:"نعم، خاصة عندما يشجعها الأصدقاء على الانضمام." },
  { id:53, categoryId:"fun",                            question:"Is Mariam usually on time?",                  questionAr:"هل مريم دائماً في الوقت المحدد؟",                    answer:"Most of the time, although not always.",                                                                                                                    answerAr:"في معظم الأوقات، وإن لم يكن دائماً." },
  { id:54, categoryId:"fun",                            question:"What random fact describes Mariam well?",      questionAr:"ما الحقيقة العشوائية التي تصف مريم بشكل جيد؟",       answer:"She can turn an ordinary moment into a memorable one with a simple photo.",                                                                                 answerAr:"يمكنها تحويل لحظة عادية إلى لحظة لا تُنسى بصورة بسيطة." },
  { id:55, categoryId:"special",      isPopular:true,   question:"What would make Mariam happy?",               questionAr:"ما الذي يجعل مريم سعيدة؟",                           answer:"Meaningful memories, loved ones, and thoughtful experiences.",                                                                                              answerAr:"الذكريات الهادفة والأحباء والتجارب المدروسة." },
  { id:56, categoryId:"special",                        question:"What gift would suit Mariam?",                questionAr:"ما الهدية التي تناسب مريم؟",                         answer:"Something related to photography, memories, Korean culture, or personal meaning.",                                                                           answerAr:"شيء متعلق بالتصوير أو الذكريات أو الثقافة الكورية أو ذو معنى شخصي." },
  { id:57, categoryId:"special",      isSecret:true,    question:"What would a perfect day look like for Mariam?",questionAr:"كيف سيبدو اليوم المثالي لمريم؟",                  answer:"A day filled with laughter, photos, good food, and people she loves.",                                                                                     answerAr:"يوم مليء بالضحك والصور والطعام الجيد والناس الذين تحبهم." },
  { id:58, categoryId:"special",                        question:"Why is Mariam worth celebrating?",            questionAr:"لماذا مريم تستحق الاحتفال؟",                         answer:"Because she positively impacts the lives of the people around her.",                                                                                        answerAr:"لأنها تؤثر إيجابياً في حياة من حولها." },
  { id:59, categoryId:"special",      isSecret:true,    question:"What makes Mariam unforgettable?",            questionAr:"ما الذي يجعل مريم لا تُنسى؟",                        answer:"Her kindness, warmth, and supportive nature.",                                                                                                              answerAr:"لطفها ودفؤها وطبيعتها الداعمة." },
  { id:60, categoryId:"special",                        question:"What would friends say about Mariam?",        questionAr:"ماذا سيقول أصدقاء مريم عنها؟",                       answer:"That she is caring, loyal, cheerful, and dependable.",                                                                                                      answerAr:"إنها مهتمة ووفية ومرحة ويمكن الاعتماد عليها." },
  { id:61, categoryId:"special",                        question:"What is the best thing about Mariam?",        questionAr:"ما أفضل شيء في مريم؟",                               answer:"Her genuine heart and the way she cares about others.",                                                                                                     answerAr:"قلبها الصادق وطريقتها في الاهتمام بالآخرين." },
  { id:62, categoryId:"special",                        question:"Why does Mariam deserve appreciation?",       questionAr:"لماذا تستحق مريم التقدير؟",                          answer:"Because she consistently gives kindness and support to those around her.",                                                                                  answerAr:"لأنها تمنح اللطف والدعم باستمرار لمن حولها." },
  { id:63, categoryId:"special",      isSecret:true,    question:"What should someone remember about Mariam?",  questionAr:"ما الذي يجب أن يتذكره الناس عن مريم؟",               answer:"Her positivity, ambition, and ability to make people feel valued.",                                                                                         answerAr:"إيجابيتها وطموحها وقدرتها على جعل الناس يشعرون بالتقدير." },
  { id:64, categoryId:"special",      isPopular:true,   question:"What does The Mariam Universe represent?",    questionAr:"ماذا يمثل عالم مريم؟",                               answer:"A celebration of Mariam's personality, memories, achievements, and story.",                                                                                 answerAr:"احتفال بشخصية مريم وذكرياتها وإنجازاتها وقصتها." },
];

const MILESTONES: MilestoneData[] = [
  { threshold: 1,  icon: "✨", en: "Welcome Explorer",           ar: "أهلاً بالمستكشفة",        desc_en: "Your journey begins!",                    desc_ar: "رحلتك تبدأ الآن!" },
  { threshold: 10, icon: "🌟", en: "First Discovery",            ar: "أول اكتشاف",              desc_en: "10 questions explored",                   desc_ar: "استكشفت 10 أسئلة" },
  { threshold: 25, icon: "🚀", en: "Explorer",                   ar: "مستكشفة",                  desc_en: "25 questions explored",                   desc_ar: "استكشفت 25 سؤالاً" },
  { threshold: 40, icon: "💫", en: "Deep Explorer",              ar: "مستكشفة عميقة",            desc_en: "40 questions explored",                   desc_ar: "استكشفت 40 سؤالاً" },
  { threshold: 61, icon: "👑", en: "Master of The Mariam Universe", ar: "سيدة عالم مريم",       desc_en: "All questions discovered!",               desc_ar: "اكتشفت كل الأسئلة!" },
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
  { en: "Birthday: May 29", ar: "عيد ميلادها: 29 مايو", icon: "🎂" },
  { en: "Nickname: Maryoma", ar: "لقبها: ماريوما", icon: "🌸" },
];

// Constellation node positions (in 800x500 viewBox)
const CONSTELLATION_NODES = [
  { id: "about",       cx: 400, cy: 80,  stars: [[400,80],[360,110],[440,110],[390,140],[415,135]], lines: [[0,1],[0,2],[1,3],[2,4],[3,4]] },
  { id: "friendship",  cx: 650, cy: 180, stars: [[650,180],[620,210],[680,205],[640,240],[670,235],[655,260]], lines: [[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]] },
  { id: "hobbies",     cx: 640, cy: 390, stars: [[640,390],[610,370],[670,370],[620,420],[660,415]], lines: [[0,1],[0,2],[1,3],[2,4],[3,4]] },
  { id: "achievements",cx: 400, cy: 460, stars: [[400,460],[365,440],[435,440],[380,480],[420,480]], lines: [[0,1],[0,2],[1,3],[2,4],[1,4]] },
  { id: "fun",         cx: 155, cy: 390, stars: [[155,390],[125,375],[185,370],[130,415],[175,410],[155,435]], lines: [[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]] },
  { id: "special",     cx: 145, cy: 185, stars: [[145,185],[115,165],[175,160],[125,210],[165,205]], lines: [[0,1],[0,2],[1,3],[2,4],[3,4]] },
];

// ─── Storage helpers ─────────────────────────────────────────────────────────
function loadSet(key: string): Set<number> {
  try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); } catch { return new Set(); }
}
function saveSet(key: string, s: Set<number>) { localStorage.setItem(key, JSON.stringify([...s])); }
function loadNum(key: string, def = 0): number { return parseInt(localStorage.getItem(key) || String(def)); }
function loadStr(key: string, def = ""): string { return localStorage.getItem(key) || def; }

// ─── Sound system (Web Audio API) ────────────────────────────────────────────
function playTone(freq: number, duration: number, type: OscillatorType = "sine", vol = 0.08) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = freq; osc.type = type;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(); osc.stop(ctx.currentTime + duration);
  } catch {}
}
function playChime() { playTone(523, 0.3); setTimeout(() => playTone(659, 0.25), 150); setTimeout(() => playTone(784, 0.4), 280); }
function playUnlock() { [523,659,784,1047].forEach((f,i) => setTimeout(() => playTone(f,0.35,"sine",0.1), i*120)); }
function playClick() { playTone(440, 0.12, "sine", 0.05); }

// ─── Main Component ──────────────────────────────────────────────────────────
export default function MariamExplorer() {
  const [lang, setLang] = useState<Lang>("en");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<View>("explorer");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<QAItem | null>(null);
  const [favorites, setFavorites] = useState<Set<number>>(() => loadSet("mxp_favorites"));
  const [explored, setExplored] = useState<Set<number>>(() => loadSet("mxp_explored"));
  const [saved, setSaved] = useState<Set<number>>(() => loadSet("mxp_saved"));
  const [copied, setCopied] = useState(false);
  const [celebration, setCelebration] = useState<{ milestone: MilestoneData } | null>(null);
  const [discoverIndex, setDiscoverIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem("mxp_sound") !== "off");
  const [streak, setStreak] = useState(0);
  const [constellationHover, setConstellationHover] = useState<string | null>(null);
  const [constellationSelected, setConstellationSelected] = useState<string | null>(null);
  const [showExplMap, setShowExplMap] = useState(false);
  const celebrationCanvasRef = useRef<HTMLCanvasElement>(null);

  const isAr = lang === "ar";
  const secretUnlocked = explored.size >= 20;
  const birthdayUnlocked = explored.size >= 30;

  const visibleQuestions = useMemo(() =>
    ALL_QUESTIONS.filter(q => q.isSecret ? secretUnlocked : true),
    [secretUnlocked]
  );
  const totalVisible = visibleQuestions.length;
  const completionPct = Math.round((explored.size / totalVisible) * 100);

  // Daily highlight
  const dailyHighlight = useMemo(() => {
    const seed = new Date().toDateString();
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
    const pub = ALL_QUESTIONS.filter(q => !q.isSecret);
    return pub[Math.abs(hash) % pub.length];
  }, []);

  // Search results
  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return visibleQuestions.filter(item =>
      (isAr ? item.questionAr : item.question).toLowerCase().includes(q) ||
      (isAr ? item.answerAr : item.answer).toLowerCase().includes(q)
    );
  }, [search, visibleQuestions, isAr]);

  const popularQuestions = useMemo(() => visibleQuestions.filter(q => q.isPopular), [visibleQuestions]);

  // Most explored category
  const mostExploredCat = useMemo(() => {
    const counts = CATEGORIES.map(cat => ({
      cat,
      count: visibleQuestions.filter(q => q.categoryId === cat.id && explored.has(q.id)).length
    }));
    return counts.sort((a,b) => b.count - a.count)[0];
  }, [explored, visibleQuestions]);

  // Per-category completion
  const catCompletion = useMemo(() => CATEGORIES.map(cat => {
    const total = visibleQuestions.filter(q => q.categoryId === cat.id).length;
    const done = visibleQuestions.filter(q => q.categoryId === cat.id && explored.has(q.id)).length;
    return { cat, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }), [explored, visibleQuestions]);

  // Streak tracking
  useEffect(() => {
    const today = new Date().toDateString();
    const last = loadStr("mxp_last_visit");
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    let s = loadNum("mxp_streak", 1);
    if (last === today) { setStreak(s); return; }
    if (last === yesterday) { s++; }
    else if (last !== today) { s = 1; }
    localStorage.setItem("mxp_streak", String(s));
    localStorage.setItem("mxp_last_visit", today);
    setStreak(s);
  }, []);

  // Fire confetti
  const fireConfetti = useCallback(() => {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 }, colors: ["#daa520","#c9956a","#9370db","#ffffff","#e91e63"] });
    setTimeout(() => confetti({ particleCount: 60, spread: 60, origin: { x: 0.2, y: 0.6 } }), 300);
    setTimeout(() => confetti({ particleCount: 60, spread: 60, origin: { x: 0.8, y: 0.6 } }), 500);
  }, []);

  const sound = useCallback((fn: () => void) => { if (soundEnabled) fn(); }, [soundEnabled]);

  const markExplored = useCallback((id: number) => {
    setExplored(prev => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      saveSet("mxp_explored", next);
      const count = next.size;
      const triggered = loadSet("mxp_milestones_hit");
      for (const m of MILESTONES) {
        if (count >= m.threshold && !triggered.has(m.threshold)) {
          triggered.add(m.threshold);
          saveSet("mxp_milestones_hit", triggered);
          setTimeout(() => {
            setCelebration({ milestone: m });
            fireConfetti();
          }, 300);
          break;
        }
      }
      return next;
    });
  }, [fireConfetti]);

  const openQuestion = useCallback((q: QAItem) => {
    setSelectedQuestion(q);
    setView("answer");
    markExplored(q.id);
    sound(playChime);
  }, [markExplored, sound]);

  const toggleFavorite = (id: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      saveSet("mxp_favorites", next);
      return next;
    });
  };
  const toggleSaved = (id: number) => {
    setSaved(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      saveSet("mxp_saved", next);
      return next;
    });
  };
  const copyAnswer = (text: string) => {
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };
  const surpriseMe = () => {
    const random = visibleQuestions[Math.floor(Math.random() * visibleQuestions.length)];
    openQuestion(random);
    sound(playClick);
  };
  const getRelated = (q: QAItem) => visibleQuestions.filter(x => x.categoryId === q.categoryId && x.id !== q.id).slice(0, 4);

  useEffect(() => {
    const t = setInterval(() => setDiscoverIndex(i => (i + 1) % DISCOVER_FACTS.length), 2600);
    return () => clearInterval(t);
  }, []);

  // Unlocked milestones
  const unlockedMilestones = useMemo(() => {
    const hit = loadSet("mxp_milestones_hit");
    return MILESTONES.filter(m => hit.has(m.threshold));
  }, [explored]);

  // ─── Shared StarField ──────────────────────────────────────────────────────
  const StarField = () => (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 70 }).map((_, i) => (
        <motion.div key={i} className="absolute rounded-full bg-white"
          style={{ left:`${(i*137.5)%100}%`, top:`${(i*97.3)%100}%`, width:`${(i%3)+0.5}px`, height:`${(i%3)+0.5}px`, opacity:(i%10)*0.04+0.03 }}
          animate={{ opacity:[null,(i%10)*0.05+0.1,null] }}
          transition={{ duration:(i%5)+2, repeat:Infinity, repeatType:"mirror", delay:(i%4)*0.5 }} />
      ))}
    </div>
  );

  // ─── Celebration Overlay ───────────────────────────────────────────────────
  const CelebrationOverlay = () => (
    <AnimatePresence>
      {celebration && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)" }}
          onClick={() => setCelebration(null)}>
          <motion.div initial={{ scale:0.5, y:40 }} animate={{ scale:1, y:0 }} exit={{ scale:0.8, y:-20 }}
            transition={{ type:"spring", damping:18, stiffness:200 }}
            className="text-center px-10 py-12 rounded-3xl mx-6 max-w-sm"
            style={{ background:"linear-gradient(135deg, rgba(184,134,11,0.2) 0%, rgba(147,112,219,0.2) 100%)", border:"1px solid rgba(184,134,11,0.4)" }}
            onClick={e => e.stopPropagation()}>
            <motion.div animate={{ rotate:[0,10,-10,0], scale:[1,1.2,1] }} transition={{ duration:0.8, repeat:2 }}
              className="text-6xl mb-5">{celebration.milestone.icon}</motion.div>
            <div className="text-amber-400/60 text-xs uppercase tracking-widest mb-2">
              {isAr ? "إنجاز جديد!" : "Achievement Unlocked!"}
            </div>
            <h3 className="text-2xl font-light text-white mb-2" style={{ fontFamily:"Cormorant Garamond, serif" }}>
              {isAr ? celebration.milestone.ar : celebration.milestone.en}
            </h3>
            <p className="text-white/50 text-sm mb-6">
              {isAr ? celebration.milestone.desc_ar : celebration.milestone.desc_en}
            </p>
            <button onClick={() => setCelebration(null)}
              className="px-6 py-2 rounded-xl text-sm text-white/60 hover:text-white transition-colors"
              style={{ border:"1px solid rgba(255,255,255,0.1)" }}>
              {isAr ? "متابعة الاستكشاف" : "Continue Exploring"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ─── Shared back header ────────────────────────────────────────────────────
  const BackHeader = ({ label }: { label: string }) => (
    <button onClick={() => setView("explorer")}
      className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm mb-8">
      {isAr ? <ChevronRight size={16}/> : <ChevronLeft size={16}/>}
      {label}
    </button>
  );

  // ─── Answer View ──────────────────────────────────────────────────────────
  if (view === "answer" && selectedQuestion) {
    const q = selectedQuestion;
    const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
    const answerText = isAr ? q.answerAr : q.answer;
    const questionText = isAr ? q.questionAr : q.question;
    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily:"Inter, sans-serif", direction:isAr?"rtl":"ltr" }}>
        <StarField/>
        <CelebrationOverlay/>
        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <BackHeader label={isAr ? "رجوع للاستكشاف" : "Back to Explorer"} />
          <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-lg">{cat.icon}</span>
              <span className="text-xs uppercase tracking-widest" style={{ color:cat.color }}>{isAr ? cat.ar : cat.en}</span>
            </div>
            <div className="rounded-2xl p-6 mb-4" style={{ background:`${cat.color}10`, border:`1px solid ${cat.color}25` }}>
              <p className="text-white/40 text-xs uppercase tracking-widest mb-3">{isAr ? "السؤال" : "Question"}</p>
              <p className="text-white text-xl font-light leading-relaxed" style={{ fontFamily:"Cormorant Garamond, serif" }}>{questionText}</p>
            </div>
            <div className="rounded-2xl p-6 mb-5" style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)" }}>
              <div className="flex items-center gap-2 mb-3"><Sparkles size={13} className="text-amber-400"/>
                <span className="text-xs uppercase tracking-widest text-white/40">{isAr ? "الإجابة" : "Answer"}</span></div>
              <p className="text-white/90 text-base leading-relaxed">{answerText}</p>
            </div>
            <div className="flex gap-2 flex-wrap mb-8">
              {[
                { icon: copied ? <Check size={14}/> : <Copy size={14}/>, label: copied ? (isAr?"تم النسخ":"Copied") : (isAr?"نسخ":"Copy"), action:()=>copyAnswer(answerText), active:copied },
                { icon: <Heart size={14}/>, label: isAr?"مفضلة":"Favorite", action:()=>toggleFavorite(q.id), active:favorites.has(q.id) },
                { icon: <Bookmark size={14}/>, label: isAr?"حفظ":"Save", action:()=>toggleSaved(q.id), active:saved.has(q.id) },
                { icon: <Share2 size={14}/>, label: isAr?"مشاركة":"Share", action:()=>copyAnswer(`${questionText}\n\n${answerText}`) },
              ].map((btn,i) => (
                <motion.button key={i} whileTap={{ scale:0.95 }} onClick={btn.action}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
                  style={{ background:btn.active?"rgba(184,134,11,0.2)":"rgba(255,255,255,0.05)", border:btn.active?"1px solid rgba(184,134,11,0.4)":"1px solid rgba(255,255,255,0.08)", color:btn.active?"#daa520":"rgba(255,255,255,0.6)" }}>
                  {btn.icon}<span>{btn.label}</span>
                </motion.button>
              ))}
            </div>
            {getRelated(q).length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Star size={13} className="text-amber-400/60"/>
                  <span className="text-xs uppercase tracking-widest text-white/30">{isAr?"قد يعجبك أيضاً":"You May Also Like"}</span>
                </div>
                <div className="space-y-2">
                  {getRelated(q).map(rq => (
                    <motion.button key={rq.id} whileHover={{ x:isAr?-4:4 }} onClick={()=>openQuestion(rq)}
                      className="w-full text-left px-4 py-3 rounded-xl flex items-center justify-between group transition-all"
                      style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.06)" }}>
                      <span className="text-white/70 text-sm group-hover:text-white transition-colors">{isAr?rq.questionAr:rq.question}</span>
                      {isAr ? <ChevronLeft size={14} className="text-white/20 group-hover:text-white/60 flex-shrink-0 ms-2"/>
                             : <ChevronRight size={14} className="text-white/20 group-hover:text-white/60 flex-shrink-0 ms-2"/>}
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

  // ─── Stats View ────────────────────────────────────────────────────────────
  if (view === "stats") {
    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily:"Inter, sans-serif", direction:isAr?"rtl":"ltr" }}>
        <StarField/>
        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <BackHeader label={isAr?"رجوع":"Back to Explorer"} />
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
            <div className="flex items-center gap-3 mb-8">
              <BarChart3 size={20} className="text-amber-400/70"/>
              <h2 className="text-3xl font-light" style={{ fontFamily:"Cormorant Garamond, serif" }}>
                {isAr ? "إحصائياتي في عالم مريم" : "My Universe Stats"}
              </h2>
            </div>
            {/* Big completion ring */}
            <div className="flex items-center justify-center mb-8">
              <div className="relative w-40 h-40">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10"/>
                  <motion.circle cx="80" cy="80" r="68" fill="none" stroke="url(#grad)" strokeWidth="10"
                    strokeLinecap="round" strokeDasharray={`${2*Math.PI*68}`}
                    initial={{ strokeDashoffset: 2*Math.PI*68 }}
                    animate={{ strokeDashoffset: 2*Math.PI*68 * (1 - completionPct/100) }}
                    transition={{ duration:1.5, ease:"easeOut" }}/>
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#b8860b"/>
                      <stop offset="100%" stopColor="#9370db"/>
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-white">{completionPct}%</span>
                  <span className="text-white/40 text-xs">{isAr?"مكتمل":"Complete"}</span>
                </div>
              </div>
            </div>
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {[
                { icon:"🔍", label:isAr?"أسئلة مستكشفة":"Explored", value:`${explored.size} / ${totalVisible}` },
                { icon:"❤️", label:isAr?"المفضلة":"Favorites", value:favorites.size },
                { icon:"🔥", label:isAr?"أيام متتالية":"Streak", value:`${streak} ${isAr?"يوم":"days"}` },
                { icon:"🏅", label:isAr?"الإنجازات":"Achievements", value:unlockedMilestones.length },
              ].map((s,i) => (
                <motion.div key={i} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }}
                  className="rounded-2xl p-5 text-center"
                  style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)" }}>
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <div className="text-white font-semibold text-xl mb-1">{s.value}</div>
                  <div className="text-white/40 text-xs">{s.label}</div>
                </motion.div>
              ))}
            </div>
            {/* Most explored */}
            {mostExploredCat.count > 0 && (
              <div className="rounded-2xl p-5 mb-4" style={{ background:`${mostExploredCat.cat.color}10`, border:`1px solid ${mostExploredCat.cat.color}25` }}>
                <div className="text-xs text-white/40 uppercase tracking-widest mb-2">
                  {isAr ? "الأكثر استكشافاً" : "Most Explored Category"}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{mostExploredCat.cat.icon}</span>
                  <div>
                    <div className="text-white font-medium">{isAr?mostExploredCat.cat.ar:mostExploredCat.cat.en}</div>
                    <div className="text-white/40 text-xs">{mostExploredCat.count} {isAr?"أسئلة مستكشفة":"questions explored"}</div>
                  </div>
                </div>
              </div>
            )}
            {/* Category breakdown */}
            <div className="rounded-2xl p-5" style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)" }}>
              <div className="text-xs text-white/30 uppercase tracking-widest mb-4">{isAr ? "تفصيل التصنيفات" : "Category Breakdown"}</div>
              <div className="space-y-4">
                {catCompletion.map(({ cat, done, total, pct }) => (
                  <div key={cat.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{cat.icon}</span>
                        <span className="text-white/70 text-sm">{isAr?cat.ar:cat.en}</span>
                      </div>
                      <span className="text-xs text-white/40">{done}/{total}</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background:"rgba(255,255,255,0.06)" }}>
                      <motion.div className="h-full rounded-full"
                        style={{ background:`linear-gradient(90deg, ${cat.color}99, ${cat.color})` }}
                        initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:1, ease:"easeOut" }}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Milestones */}
            {unlockedMilestones.length > 0 && (
              <div className="mt-4 rounded-2xl p-5" style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)" }}>
                <div className="text-xs text-white/30 uppercase tracking-widest mb-4">{isAr?"الإنجازات المكتسبة":"Earned Milestones"}</div>
                <div className="flex flex-wrap gap-3">
                  {unlockedMilestones.map(m => (
                    <div key={m.threshold} className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                      style={{ background:"rgba(184,134,11,0.1)", border:"1px solid rgba(184,134,11,0.25)" }}>
                      <span>{m.icon}</span>
                      <span className="text-amber-400/80 text-xs">{isAr?m.ar:m.en}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  // ─── Birthday View ─────────────────────────────────────────────────────────
  if (view === "birthday") {
    if (!birthdayUnlocked) { setView("explorer"); return null; }
    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily:"Inter, sans-serif", direction:isAr?"rtl":"ltr" }}>
        <StarField/>
        <div className="fixed inset-0 pointer-events-none" style={{ background:"radial-gradient(ellipse at 50% 30%, rgba(233,30,99,0.08) 0%, transparent 65%)" }}/>
        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <BackHeader label={isAr?"رجوع":"Back to Explorer"} />
          <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}>
            <div className="text-center mb-10">
              <motion.div animate={{ rotate:[0,5,-5,0], scale:[1,1.05,1] }} transition={{ duration:3, repeat:Infinity }}>
                <span className="text-6xl">🎁</span>
              </motion.div>
              <motion.h2 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
                className="text-4xl font-light mt-5 mb-3" style={{ fontFamily:"Cormorant Garamond, serif" }}>
                {isAr ? "مفاجأة عيد الميلاد" : "Birthday Surprise"}
              </motion.h2>
              <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
                className="text-amber-400/60 text-sm">{isAr ? "تم الفتح — مفاجأة خاصة جداً لك" : "Unlocked — A very special surprise"}</motion.p>
            </div>
            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.6 }}
              className="rounded-3xl p-8"
              style={{ background:"linear-gradient(135deg, rgba(233,30,99,0.08) 0%, rgba(184,134,11,0.08) 50%, rgba(147,112,219,0.08) 100%)", border:"1px solid rgba(233,30,99,0.2)" }}>
              <div className="flex items-center gap-2 mb-6">
                <Heart size={16} className="text-rose-400"/>
                <span className="text-rose-400/70 text-xs uppercase tracking-widest">{isAr ? "رسالة عيد الميلاد" : "Birthday Letter"}</span>
              </div>
              {isAr ? (
                <div className="space-y-4 text-white/80 text-base leading-loose" style={{ fontFamily:"Cormorant Garamond, serif", fontSize:"1.1rem" }}>
                  <p>مريم العزيزة،</p>
                  <p>في يوم ميلادك المبارك، أردنا أن نقول لك شيئاً من القلب.</p>
                  <p>لقد خُلق هذا العالم تكريماً لك — لشخصيتك الفريدة، لطاقتك المضيئة، لقلبك الكبير الذي يسع الجميع.</p>
                  <p>أنتِ من تحوّل اللحظات العادية إلى ذكريات لا تُنسى. أنتِ من تجعل من حولها يشعرون بأنهم محظوظون.</p>
                  <p>كل سؤال في هذا الاستكشاف يحمل جزءاً من قصتك، وكل إجابة تعكس جمال روحك.</p>
                  <p className="text-amber-400/80">عيد ميلاد سعيد يا مريم. يستاهلك العالم كله وأكثر. ✨</p>
                  <p className="text-white/40 text-sm mt-6">— بكل الحب، عالم مريم</p>
                </div>
              ) : (
                <div className="space-y-4 text-white/80 text-base leading-loose" style={{ fontFamily:"Cormorant Garamond, serif", fontSize:"1.1rem" }}>
                  <p>Dear Mariam,</p>
                  <p>On your special birthday, we wanted to say something from the heart.</p>
                  <p>This universe was created in your honor — for your unique personality, your radiant energy, and your generous heart that embraces everyone around you.</p>
                  <p>You are the one who turns ordinary moments into unforgettable memories. You are the one who makes those around you feel truly lucky to know you.</p>
                  <p>Every question in this explorer carries a piece of your story, and every answer reflects the beauty of your soul.</p>
                  <p className="text-amber-400/80">Happy Birthday, Mariam. The entire universe deserves you — and more. ✨</p>
                  <p className="text-white/40 text-sm mt-6">— With all our love, The Mariam Universe</p>
                </div>
              )}
            </motion.div>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:1 }}
              className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[
                { icon:"📸", label:isAr?"تصوير":"Photography" },
                { icon:"🍣", label:isAr?"سوشي":"Sushi" },
                { icon:"🇰🇷", label:isAr?"ثقافة كورية":"Korean Culture" },
              ].map((f,i) => (
                <div key={i} className="rounded-2xl p-4" style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)" }}>
                  <div className="text-2xl mb-1">{f.icon}</div>
                  <div className="text-white/50 text-xs">{f.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ─── Constellation View ────────────────────────────────────────────────────
  if (view === "constellation") {
    const selCat = constellationSelected ? CATEGORIES.find(c => c.id === constellationSelected) : null;
    const selQs = constellationSelected ? visibleQuestions.filter(q => q.categoryId === constellationSelected) : [];
    return (
      <div className="min-h-screen bg-[#09090f] text-white overflow-hidden" style={{ fontFamily:"Inter, sans-serif", direction:isAr?"rtl":"ltr" }}>
        <StarField/>
        <div className="fixed inset-0 pointer-events-none" style={{ background:"radial-gradient(ellipse at 50% 50%, rgba(147,112,219,0.06) 0%, transparent 70%)" }}/>
        <div className="relative z-10 px-5 py-8">
          <div className="flex items-center justify-between max-w-6xl mx-auto mb-6">
            <BackHeader label={isAr?"رجوع":"Back to Explorer"} />
            <div className="text-xs text-white/30 uppercase tracking-widest">{isAr ? "خريطة كونستيليشن" : "Constellation Map"}</div>
          </div>
          <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto items-start">
            {/* SVG map */}
            <div className="flex-1 min-w-0">
              <svg viewBox="0 0 800 540" className="w-full max-w-2xl mx-auto" style={{ filter:"drop-shadow(0 0 40px rgba(147,112,219,0.15))" }}>
                {/* Background nebula */}
                <defs>
                  <radialGradient id="nebula" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(147,112,219,0.08)"/>
                    <stop offset="100%" stopColor="rgba(0,0,0,0)"/>
                  </radialGradient>
                </defs>
                <ellipse cx="400" cy="270" rx="320" ry="220" fill="url(#nebula)"/>

                {CONSTELLATION_NODES.map(node => {
                  const cat = CATEGORIES.find(c => c.id === node.id)!;
                  const isHovered = constellationHover === node.id;
                  const isSelected = constellationSelected === node.id;
                  const catDone = visibleQuestions.filter(q => q.categoryId === node.id && explored.has(q.id)).length;
                  const catTotal = visibleQuestions.filter(q => q.categoryId === node.id).length;
                  const glowColor = cat.color;

                  return (
                    <g key={node.id}
                      style={{ cursor:"pointer" }}
                      onClick={() => { setConstellationSelected(node.id === constellationSelected ? null : node.id); sound(playClick); }}
                      onMouseEnter={() => setConstellationHover(node.id)}
                      onMouseLeave={() => setConstellationHover(null)}>

                      {/* Connecting lines */}
                      {node.lines.map(([a,b],li) => (
                        <line key={li}
                          x1={node.stars[a][0]} y1={node.stars[a][1]}
                          x2={node.stars[b][0]} y2={node.stars[b][1]}
                          stroke={glowColor} strokeOpacity={isHovered||isSelected ? 0.5 : 0.15}
                          strokeWidth={isHovered||isSelected ? 1.5 : 0.8}
                          style={{ transition:"all 0.3s" }}/>
                      ))}

                      {/* Stars */}
                      {node.stars.map(([sx,sy],si) => (
                        <g key={si}>
                          <circle cx={sx} cy={sy} r={si===0?8:4}
                            fill={glowColor} fillOpacity={isHovered||isSelected ? 0.9 : 0.4}
                            style={{ transition:"all 0.3s", filter:`drop-shadow(0 0 ${isHovered||isSelected?8:3}px ${glowColor})` }}/>
                          {si === 0 && <circle cx={sx} cy={sy} r={16}
                            fill={glowColor} fillOpacity={isHovered||isSelected ? 0.08 : 0.03}
                            style={{ transition:"all 0.3s" }}/>}
                        </g>
                      ))}

                      {/* Label at main star */}
                      <text x={node.cx} y={node.stars[0][1] - 20}
                        textAnchor="middle" fill={glowColor}
                        fontSize={isHovered||isSelected ? "13" : "11"}
                        fontFamily="Inter, sans-serif"
                        opacity={isHovered||isSelected ? 1 : 0.5}
                        style={{ transition:"all 0.3s", userSelect:"none" }}>
                        {cat.icon} {isAr ? cat.ar : cat.en}
                      </text>
                      <text x={node.cx} y={node.stars[0][1] - 7}
                        textAnchor="middle" fill="rgba(255,255,255,0.3)"
                        fontSize="9" fontFamily="Inter, sans-serif"
                        style={{ userSelect:"none" }}>
                        {catDone}/{catTotal}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="text-center text-white/20 text-xs mt-3">{isAr ? "انقري على كونستيليشن لاستكشافها" : "Click a constellation to explore it"}</p>
            </div>

            {/* Side panel */}
            <AnimatePresence>
              {selCat && (
                <motion.div initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:30 }}
                  className="w-full lg:w-80 flex-shrink-0">
                  <div className="rounded-2xl overflow-hidden" style={{ border:`1px solid ${selCat.color}30` }}>
                    <div className="px-5 py-4 flex items-center justify-between" style={{ background:`${selCat.color}10` }}>
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{selCat.icon}</span>
                        <div>
                          <div className="text-white font-medium text-sm">{isAr ? selCat.ar : selCat.en}</div>
                          <div className="text-white/40 text-xs">{selQs.length} {isAr?"سؤال":"questions"}</div>
                        </div>
                      </div>
                      <button onClick={() => setConstellationSelected(null)} className="text-white/30 hover:text-white/60">
                        <X size={14}/>
                      </button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {selQs.map(q => (
                        <button key={q.id} onClick={() => { openQuestion(q); setView("answer"); }}
                          className="w-full text-left px-4 py-3 border-b flex items-start justify-between group transition-colors hover:bg-white/5"
                          style={{ borderColor:"rgba(255,255,255,0.06)" }}>
                          <div className="flex items-start gap-2 min-w-0">
                            {explored.has(q.id) && <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5" style={{ background:selCat.color }}/>}
                            <span className="text-white/60 text-sm group-hover:text-white transition-colors leading-snug">
                              {isAr ? q.questionAr : q.question}
                            </span>
                          </div>
                          {isAr ? <ChevronLeft size={13} className="text-white/20 group-hover:text-white/50 flex-shrink-0 mt-0.5 ms-2"/>
                                 : <ChevronRight size={13} className="text-white/20 group-hover:text-white/50 flex-shrink-0 mt-0.5 ms-2"/>}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  }

  // ─── Favorites View ────────────────────────────────────────────────────────
  if (view === "favorites") {
    const favList = visibleQuestions.filter(q => favorites.has(q.id));
    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily:"Inter, sans-serif", direction:isAr?"rtl":"ltr" }}>
        <StarField/>
        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <BackHeader label={isAr?"رجوع":"Back to Explorer"} />
          <div className="flex items-center gap-3 mb-6">
            <Heart size={18} className="text-rose-400"/>
            <h2 className="text-3xl font-light" style={{ fontFamily:"Cormorant Garamond, serif" }}>
              {isAr ? "الاكتشافات المفضلة" : "Favorite Discoveries"}
            </h2>
            <span className="text-white/30 text-sm">({favList.length})</span>
          </div>
          {favList.length === 0
            ? <p className="text-white/30 text-center py-16">{isAr?"لا توجد مفضلة بعد. أضفي بعض الأسئلة!":"No favorites yet. Add some questions!"}</p>
            : <div className="space-y-3">
                {favList.map(q => {
                  const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
                  return (
                    <motion.div key={q.id} layout
                      className="rounded-2xl p-4 flex items-start justify-between gap-3"
                      style={{ background:"rgba(255,255,255,0.04)", border:`1px solid ${cat.color}25` }}>
                      <button className="flex-1 text-left" onClick={() => openQuestion(q)}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm">{cat.icon}</span>
                          <span className="text-xs" style={{ color:cat.color }}>{isAr?cat.ar:cat.en}</span>
                        </div>
                        <p className="text-white/80 text-sm">{isAr?q.questionAr:q.question}</p>
                      </button>
                      <button onClick={() => toggleFavorite(q.id)} className="text-rose-400 hover:text-rose-300 transition-colors flex-shrink-0 mt-1">
                        <X size={14}/>
                      </button>
                    </motion.div>
                  );
                })}
              </div>
          }
        </div>
      </div>
    );
  }

  // ─── Read Mode ─────────────────────────────────────────────────────────────
  if (view === "read") {
    const readList = visibleQuestions.filter(q => !q.isSecret);
    return (
      <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily:"Inter, sans-serif", direction:isAr?"rtl":"ltr" }}>
        <StarField/>
        <div className="relative z-10 max-w-2xl mx-auto px-5 py-8">
          <BackHeader label={isAr?"رجوع":"Back to Explorer"} />
          <div className="flex items-center gap-3 mb-8">
            <BookOpen size={20} className="text-amber-400/70"/>
            <h2 className="text-3xl font-light" style={{ fontFamily:"Cormorant Garamond, serif" }}>
              {isAr ? "اقرئي عن مريم" : "Read About Mariam"}
            </h2>
          </div>
          <div className="space-y-4">
            {readList.map((q,i) => {
              const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
              return (
                <motion.div key={q.id} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:Math.min(i*0.02,0.5) }}
                  className="rounded-2xl p-5 cursor-pointer transition-all hover:scale-[1.01]"
                  style={{ background:"rgba(255,255,255,0.03)", border:`1px solid ${cat.color}20` }}
                  onClick={() => openQuestion(q)}>
                  <div className="flex items-center gap-2 mb-2">
                    <span>{cat.icon}</span><span className="text-xs" style={{ color:cat.color }}>{isAr?cat.ar:cat.en}</span>
                  </div>
                  <p className="text-white/80 text-sm font-medium mb-2">{isAr?q.questionAr:q.question}</p>
                  <p className="text-white/40 text-xs leading-relaxed line-clamp-2">{isAr?q.answerAr:q.answer}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ─── Main Explorer View ────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily:"Inter, sans-serif", direction:isAr?"rtl":"ltr" }}>
      <StarField/>
      <div className="fixed top-0 right-0 w-[500px] h-[500px] pointer-events-none"
        style={{ background:"radial-gradient(ellipse, rgba(184,134,11,0.05) 0%, transparent 70%)" }}/>
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] pointer-events-none"
        style={{ background:"radial-gradient(ellipse, rgba(147,112,219,0.04) 0%, transparent 70%)" }}/>

      <CelebrationOverlay/>

      <div className="relative z-10 max-w-4xl mx-auto px-5 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-10 flex-wrap gap-4">
          <div>
            <Link href="/universe">
              <button className="flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm mb-4">
                {isAr?<ChevronRight size={15}/>:<ChevronLeft size={15}/>}
                {isAr?"رجوع للكون":"Back to Universe"}
              </button>
            </Link>
            <motion.div initial={{ opacity:0, y:-12 }} animate={{ opacity:1, y:0 }}>
              <div className="text-amber-400/50 text-xs uppercase tracking-widest mb-1">{isAr?"مرحباً بك في":"Welcome to"}</div>
              <h1 className="text-4xl md:text-5xl font-light text-white" style={{ fontFamily:"Cormorant Garamond, serif" }}>
                {isAr ? "مستكشف مريم" : "Mariam Explorer"}
              </h1>
              <p className="text-white/35 text-sm mt-2 max-w-md leading-relaxed">
                {isAr ? "اكتشفي قصصها وهواياتها وإنجازاتها وكل ما يجعل مريم مميزة." : "Discover her stories, hobbies, achievements, and everything that makes Mariam special."}
              </p>
            </motion.div>
          </div>
          {/* Top-right controls */}
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)" }}>
              {(["en","ar"] as Lang[]).map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all"
                  style={{ background:lang===l?"rgba(184,134,11,0.2)":"transparent", color:lang===l?"#daa520":"rgba(255,255,255,0.4)", border:lang===l?"1px solid rgba(184,134,11,0.3)":"1px solid transparent" }}>
                  <Globe size={12}/>{l==="en"?"English":"العربية"}
                </button>
              ))}
            </div>
            <button onClick={() => { setSoundEnabled(v => { const n=!v; localStorage.setItem("mxp_sound",n?"on":"off"); return n; }); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
              style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(255,255,255,0.4)" }}>
              {soundEnabled ? <Volume2 size={12}/> : <VolumeX size={12}/>}
              {soundEnabled ? (isAr?"الصوت شغال":"Sound On") : (isAr?"الصوت مطفي":"Sound Off")}
            </button>
          </div>
        </div>

        {/* Universe Completion Banner */}
        <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          className="rounded-2xl p-5 mb-6"
          style={{ background:"linear-gradient(135deg, rgba(184,134,11,0.08) 0%, rgba(147,112,219,0.06) 100%)", border:"1px solid rgba(184,134,11,0.2)" }}>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
            <div>
              <div className="text-amber-400/60 text-xs uppercase tracking-widest mb-0.5">{isAr?"إتمام الكون":"Universe Completion"}</div>
              <div className="text-white text-sm">{explored.size} / {totalVisible} {isAr?"سؤال مستكشف":"questions explored"}</div>
            </div>
            <div className="text-3xl font-light text-amber-400">{completionPct}%</div>
          </div>
          <div className="h-2 rounded-full" style={{ background:"rgba(255,255,255,0.06)" }}>
            <motion.div className="h-full rounded-full"
              style={{ background:"linear-gradient(90deg, #b8860b, #daa520, #9370db)" }}
              initial={{ width:0 }} animate={{ width:`${completionPct}%` }} transition={{ duration:1.2, ease:"easeOut" }}/>
          </div>
          {completionPct >= 100 && (
            <div className="mt-3 flex items-center gap-2 text-amber-400 text-xs">
              <Crown size={12}/> {isAr ? "سيدة عالم مريم!" : "Master of The Mariam Universe!"}
            </div>
          )}
        </motion.div>

        {/* Quick actions */}
        <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
          className="flex flex-wrap gap-2 mb-6">
          {[
            { icon:<Shuffle size={13}/>, label:isAr?"فاجئني":"Surprise Me", action:surpriseMe, color:"#9370db" },
            { icon:<Map size={13}/>, label:isAr?"كونستيليشن":"Constellation", action:()=>{setView("constellation");sound(playClick);}, color:"#4169e1" },
            { icon:<BookOpen size={13}/>, label:isAr?"القراءة":"Read Mode", action:()=>setView("read"), color:"#ff9800" },
            { icon:<Heart size={13}/>, label:`${isAr?"مفضلة":"Favorites"} (${favorites.size})`, action:()=>setView("favorites"), color:"#e91e63" },
            { icon:<BarChart3 size={13}/>, label:isAr?"إحصائياتي":"My Stats", action:()=>setView("stats"), color:"#daa520" },
          ].map((btn,i) => (
            <motion.button key={i} whileTap={{ scale:0.96 }} onClick={btn.action}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs transition-all hover:scale-105"
              style={{ background:`${btn.color}12`, border:`1px solid ${btn.color}30`, color:btn.color }}>
              {btn.icon}{btn.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Search */}
        <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} className="relative mb-8">
          <div className="flex items-center gap-3 rounded-2xl px-5 py-4"
            style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)" }}>
            <Search size={18} className="text-white/30 flex-shrink-0"/>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder={isAr?"ابحثي عن سؤال عن مريم...":"Search a question about Mariam..."}
              className="flex-1 bg-transparent text-white placeholder-white/30 text-sm outline-none"/>
            {search && <button onClick={()=>setSearch("")} className="text-white/30 hover:text-white/60"><X size={15}/></button>}
          </div>
          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
                className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-20"
                style={{ background:"#0f0f1a", border:"1px solid rgba(255,255,255,0.1)" }}>
                <div className="p-2 max-h-72 overflow-y-auto">
                  {searchResults.map(q => {
                    const cat = CATEGORIES.find(c => c.id === q.categoryId)!;
                    return (
                      <button key={q.id} onClick={()=>{openQuestion(q);setSearch("");}}
                        className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 transition-colors flex items-start gap-3 group">
                        <span className="text-base flex-shrink-0 mt-0.5">{cat.icon}</span>
                        <div>
                          <p className="text-white/80 text-sm group-hover:text-white transition-colors">{isAr?q.questionAr:q.question}</p>
                          <p className="text-white/30 text-xs mt-0.5 line-clamp-1">{isAr?q.answerAr:q.answer}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — main content */}
          <div className="lg:col-span-2 space-y-8">

            {/* Daily Highlight */}
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}>
              <div className="flex items-center gap-2 mb-3"><Sparkles size={13} className="text-amber-400/60"/>
                <span className="text-xs uppercase tracking-widest text-white/30">{isAr?"نجمة اليوم":"Today's Highlight"}</span></div>
              <motion.button whileHover={{ scale:1.01 }} onClick={()=>openQuestion(dailyHighlight)}
                className="w-full text-left p-5 rounded-2xl"
                style={{ background:"linear-gradient(135deg,rgba(184,134,11,0.1),rgba(201,149,106,0.05))", border:"1px solid rgba(184,134,11,0.2)" }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-amber-400/80 text-xs mb-2">💖 {isAr?"سؤال اليوم":"Today's Question"}</p>
                    <p className="text-white text-lg font-light leading-relaxed" style={{ fontFamily:"Cormorant Garamond, serif" }}>
                      {isAr?dailyHighlight.questionAr:dailyHighlight.question}
                    </p>
                  </div>
                  <ArrowRight size={16} className="text-amber-400/40 flex-shrink-0 mt-1"/>
                </div>
              </motion.button>
            </motion.div>

            {/* Popular Questions */}
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }}>
              <div className="flex items-center gap-2 mb-4"><span>🔥</span>
                <span className="text-xs uppercase tracking-widest text-white/30">{isAr?"الأسئلة الشائعة":"Popular Questions"}</span></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {popularQuestions.map((q,i) => {
                  const cat = CATEGORIES.find(c=>c.id===q.categoryId)!;
                  return (
                    <motion.button key={q.id} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4+i*0.04 }}
                      whileHover={{ scale:1.02 }} onClick={()=>openQuestion(q)}
                      className="text-left p-4 rounded-xl group" style={{ background:"rgba(255,255,255,0.03)", border:`1px solid ${cat.color}20` }}>
                      <div className="flex items-center gap-2 mb-2"><span className="text-sm">{cat.icon}</span>
                        <span className="text-xs" style={{ color:cat.color }}>{isAr?cat.ar:cat.en}</span>
                        {explored.has(q.id) && <div className="w-1.5 h-1.5 rounded-full ms-auto" style={{ background:cat.color }}/>}
                      </div>
                      <p className="text-white/70 text-sm group-hover:text-white transition-colors line-clamp-2">{isAr?q.questionAr:q.question}</p>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Category Explorer */}
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs uppercase tracking-widest text-white/30">{isAr?"التصنيفات":"Categories"}</span>
              </div>
              <div className="space-y-2">
                {CATEGORIES.map((cat,ci) => {
                  const catQs = visibleQuestions.filter(q=>q.categoryId===cat.id);
                  const doneInCat = catQs.filter(q=>explored.has(q.id)).length;
                  const pct = catQs.length ? Math.round((doneInCat/catQs.length)*100) : 0;
                  const isExpanded = expandedCategory===cat.id;
                  return (
                    <motion.div key={cat.id} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.45+ci*0.04 }}
                      className="rounded-2xl overflow-hidden" style={{ border:`1px solid ${isExpanded?cat.color+"35":"rgba(255,255,255,0.06)"}` }}>
                      <button onClick={()=>setExpandedCategory(isExpanded?null:cat.id)}
                        className="w-full text-left p-5 flex items-center justify-between"
                        style={{ background:isExpanded?`${cat.color}08`:"rgba(255,255,255,0.02)" }}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                            style={{ background:`${cat.color}15`, border:`1px solid ${cat.color}25` }}>{cat.icon}</div>
                          <div>
                            <div className="text-white text-sm font-medium">{isAr?cat.ar:cat.en}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="w-20 h-1 rounded-full" style={{ background:"rgba(255,255,255,0.06)" }}>
                                <div className="h-full rounded-full" style={{ background:cat.color, width:`${pct}%`, transition:"width 0.6s ease" }}/>
                              </div>
                              <span className="text-white/30 text-xs">{pct}%</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background:`${cat.color}15`, color:cat.color }}>{catQs.length}</span>
                          <ChevronDown size={15} className="text-white/30 transition-transform" style={{ transform:isExpanded?"rotate(180deg)":"rotate(0deg)" }}/>
                        </div>
                      </button>
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }}
                            transition={{ duration:0.25 }} style={{ overflow:"hidden" }}>
                            <div className="px-3 pb-3 space-y-1">
                              {catQs.map(q => (
                                <motion.button key={q.id} initial={{ opacity:0, x:isAr?8:-8 }} animate={{ opacity:1, x:0 }}
                                  whileHover={{ x:isAr?-4:4 }} onClick={()=>openQuestion(q)}
                                  className="w-full text-left px-4 py-3 rounded-xl flex items-center justify-between group transition-all"
                                  style={{ background:explored.has(q.id)?`${cat.color}08`:"rgba(255,255,255,0.02)" }}>
                                  <div className="flex items-center gap-3 min-w-0">
                                    {explored.has(q.id) && <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background:cat.color }}/>}
                                    {q.isSecret && <Lock size={10} className="text-white/30 flex-shrink-0"/>}
                                    <span className="text-white/60 text-sm group-hover:text-white transition-colors truncate">{isAr?q.questionAr:q.question}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-shrink-0 ms-2">
                                    {favorites.has(q.id) && <Heart size={10} className="text-amber-400" fill="#daa520"/>}
                                    {isAr?<ChevronLeft size={13} className="text-white/15 group-hover:text-white/50"/>
                                         :<ChevronRight size={13} className="text-white/15 group-hover:text-white/50"/>}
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
          <div className="space-y-5">

            {/* Streak */}
            <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.4 }}
              className="rounded-2xl p-4"
              style={{ background:"rgba(255,107,0,0.06)", border:"1px solid rgba(255,107,0,0.2)" }}>
              <div className="flex items-center gap-2 mb-1">
                <Flame size={14} className="text-orange-400"/>
                <span className="text-xs uppercase tracking-widest text-white/30">{isAr?"أيام متتالية":"Exploration Streak"}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-orange-400">{streak}</span>
                <span className="text-white/40 text-sm">{isAr?"يوم":"days"}</span>
              </div>
              {streak >= 7 && <div className="text-orange-400/60 text-xs mt-1">🔥 {isAr?"مستكشفة مذهلة!":"Amazing streak!"}</div>}
            </motion.div>

            {/* Discover */}
            <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.45 }}>
              <div className="flex items-center gap-2 mb-3"><span className="text-xs uppercase tracking-widest text-white/30">{isAr?"اكتشفي مريم":"Discover Mariam"}</span></div>
              <div className="rounded-2xl p-5 overflow-hidden relative"
                style={{ background:"rgba(147,112,219,0.06)", border:"1px solid rgba(147,112,219,0.15)" }}>
                <div className="absolute inset-0 pointer-events-none" style={{ background:"radial-gradient(ellipse at 50% 0%, rgba(147,112,219,0.1) 0%, transparent 70%)" }}/>
                <AnimatePresence mode="wait">
                  <motion.div key={discoverIndex} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-16 }}
                    transition={{ duration:0.4 }} className="relative text-center py-3">
                    <div className="text-3xl mb-3">{DISCOVER_FACTS[discoverIndex].icon}</div>
                    <p className="text-white/80 text-sm font-medium">{isAr?DISCOVER_FACTS[discoverIndex].ar:DISCOVER_FACTS[discoverIndex].en}</p>
                  </motion.div>
                </AnimatePresence>
                <div className="flex justify-center gap-1 mt-2">
                  {DISCOVER_FACTS.map((_,i) => (
                    <div key={i} className="w-1 h-1 rounded-full" style={{ background:i===discoverIndex?"#9370db":"rgba(255,255,255,0.15)" }}/>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Exploration Map */}
            <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.5 }}
              className="rounded-2xl overflow-hidden" style={{ border:"1px solid rgba(255,255,255,0.06)" }}>
              <button onClick={()=>setShowExplMap(v=>!v)}
                className="w-full p-4 flex items-center justify-between"
                style={{ background:"rgba(255,255,255,0.02)" }}>
                <div className="flex items-center gap-2">
                  <Map size={14} className="text-blue-400/60"/>
                  <span className="text-xs uppercase tracking-widest text-white/30">{isAr?"خريطة الاستكشاف":"Exploration Map"}</span>
                </div>
                <ChevronDown size={13} className="text-white/30" style={{ transform:showExplMap?"rotate(180deg)":"none", transition:"transform 0.2s" }}/>
              </button>
              <AnimatePresence>
                {showExplMap && (
                  <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }}
                    style={{ overflow:"hidden" }}>
                    <div className="px-4 pb-4 space-y-3">
                      {catCompletion.map(({ cat, done, total, pct }) => (
                        <div key={cat.id}>
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs">{cat.icon}</span>
                              <span className="text-white/60 text-xs">{isAr?cat.ar:cat.en}</span>
                            </div>
                            <span className="text-white/30 text-xs">{done}/{total}</span>
                          </div>
                          <div className="h-1 rounded-full" style={{ background:"rgba(255,255,255,0.06)" }}>
                            <motion.div className="h-full rounded-full"
                              style={{ background:cat.color }}
                              initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.8, ease:"easeOut" }}/>
                          </div>
                        </div>
                      ))}
                      {mostExploredCat.count > 0 && (
                        <div className="pt-2 flex items-center gap-2 border-t" style={{ borderColor:"rgba(255,255,255,0.06)" }}>
                          <Trophy size={11} className="text-amber-400/50"/>
                          <span className="text-white/30 text-xs">
                            {isAr?"الأكثر استكشافاً:":"Most Explored:"} {isAr?mostExploredCat.cat.ar:mostExploredCat.cat.en}
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Birthday Surprise */}
            <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.55 }}>
              {birthdayUnlocked ? (
                <motion.button whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}
                  onClick={()=>{setView("birthday");sound(playUnlock);fireConfetti();}}
                  className="w-full p-5 rounded-2xl flex items-center gap-4"
                  style={{ background:"linear-gradient(135deg, rgba(233,30,99,0.12) 0%, rgba(184,134,11,0.12) 100%)", border:"1px solid rgba(233,30,99,0.35)" }}>
                  <motion.div animate={{ rotate:[0,5,-5,0] }} transition={{ duration:2.5, repeat:Infinity }}>
                    <span className="text-2xl">🎁</span>
                  </motion.div>
                  <div className="text-left">
                    <div className="text-rose-300 text-sm font-medium">{isAr?"مفاجأة عيد الميلاد مفتوحة!":"Birthday Surprise Unlocked!"}</div>
                    <div className="text-white/40 text-xs">{isAr?"انقري لتكتشفي":"Click to discover"}</div>
                  </div>
                  <Zap size={16} className="text-amber-400 ms-auto"/>
                </motion.button>
              ) : (
                <div className="rounded-2xl p-5" style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Lock size={13} className="text-white/20"/>
                    <span className="text-white/30 text-sm">{isAr?"مفاجأة عيد الميلاد":"Birthday Surprise"}</span>
                  </div>
                  <p className="text-white/20 text-xs leading-relaxed">
                    {isAr ? `استكشفي ${30 - explored.size} سؤالاً آخر لفتح المفاجأة السرية` : `Explore ${30 - explored.size} more questions to unlock the surprise`}
                  </p>
                  <div className="mt-3 h-1 rounded-full" style={{ background:"rgba(255,255,255,0.06)" }}>
                    <div className="h-full rounded-full" style={{ background:"linear-gradient(90deg, #e91e63, #daa520)", width:`${Math.min((explored.size/30)*100,100)}%`, transition:"width 0.5s ease" }}/>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Secret Questions */}
            <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.6 }}
              className="rounded-2xl p-4"
              style={{ background:secretUnlocked?"rgba(184,134,11,0.07)":"rgba(255,255,255,0.02)", border:secretUnlocked?"1px solid rgba(184,134,11,0.2)":"1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-2 mb-1.5">
                {secretUnlocked ? <span>🎁</span> : <Lock size={12} className="text-white/30"/>}
                <span className="text-xs font-medium" style={{ color:secretUnlocked?"#daa520":"rgba(255,255,255,0.3)" }}>
                  {isAr?"أسئلة سرية":"Secret Questions"}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color:secretUnlocked?"rgba(255,255,255,0.6)":"rgba(255,255,255,0.25)" }}>
                {secretUnlocked
                  ? (isAr?"3 أسئلة سرية متاحة الآن في تصنيف أسئلة خاصة":"3 secret questions now available in Special Questions")
                  : (isAr?`استكشفي ${20-explored.size} سؤالاً آخر لفتح الأسئلة السرية`:`Explore ${20-explored.size} more to unlock secret questions`)}
              </p>
              {secretUnlocked && (
                <button onClick={()=>{setExpandedCategory("special");document.querySelector(".category-section")?.scrollIntoView({behavior:"smooth"});}}
                  className="mt-2 text-xs text-amber-400/70 hover:text-amber-400 transition-colors flex items-center gap-1">
                  {isAr?"استكشفيها":"Explore them"}<ArrowRight size={10}/>
                </button>
              )}
            </motion.div>

            {/* Milestones */}
            <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.65 }}
              className="rounded-2xl p-4" style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-2 mb-4">
                <Trophy size={13} className="text-amber-400/50"/>
                <span className="text-xs uppercase tracking-widest text-white/30">{isAr?"الإنجازات":"Milestones"}</span>
              </div>
              <div className="space-y-3">
                {MILESTONES.map(m => {
                  const hit = loadSet("mxp_milestones_hit");
                  const unlocked = hit.has(m.threshold) || explored.size >= m.threshold;
                  return (
                    <div key={m.threshold} className="flex items-center gap-3">
                      <span style={{ filter:unlocked?"none":"grayscale(1) opacity(0.25)", fontSize:"1.1rem" }}>{m.icon}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate" style={{ color:unlocked?"rgba(255,255,255,0.8)":"rgba(255,255,255,0.2)" }}>
                          {isAr?m.ar:m.en}
                        </div>
                        <div className="text-xs" style={{ color:unlocked?"rgba(255,255,255,0.3)":"rgba(255,255,255,0.12)" }}>
                          {isAr?m.desc_ar:m.desc_en}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
