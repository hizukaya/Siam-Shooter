// src/data/storyScript.js
// Blood Lotus: Siam v2.0 — 8-Chapter Story Script & 5-Ending Evaluator (ES Module)

export { PLAYABLE_HEROES } from './heroes.js';

/**
 * Maps story portrait tokens to actual sprite assets under assets/sprites/*.png
 */
export const PORTRAIT_SPRITE_MAP = Object.freeze({
  portrait_siam: 'hero',
  portrait_naree: 'hero_naree',
  portrait_khongkha: 'npc_monk',
  portrait_chakraphon: 'hero_singha',
  portrait_tiger: 'hero_tiger',
  portrait_buakaew: 'hero_buakaew',
  portrait_mekha: 'blood_lotus_deity',
  portrait_phitakhon: 'phi_ta_khon',
  portrait_songthaew: 'possessed_vehicle',
  portrait_pret: 'pret_colossus',
  portrait_twin_yaksha: 'yak_guardian',
  portrait_naga: 'mutated_naga',
  portrait_krasue: 'alien_krasue',
});

/**
 * ข้อมูลผู้พูดสำหรับแสดง Portrait, ชื่อ, และสีกรอบบทสนทนาบน HTML Overlay
 */
export const SPEAKERS = Object.freeze({
  captain_siam: {
    id: 'captain_siam',
    name: 'ผู้กองสยาม',
    portrait: 'portrait_siam',
    spriteKey: 'hero',
    accentColor: '#f5b942',
    side: 'left',
  },
  shaman_naree: {
    id: 'shaman_naree',
    name: 'หมอผีนารี',
    portrait: 'portrait_naree',
    spriteKey: 'hero_naree',
    accentColor: '#c06cff',
    side: 'left',
  },
  maha_khongkha: {
    id: 'maha_khongkha',
    name: 'มหาเถรคงคา',
    portrait: 'portrait_khongkha',
    spriteKey: 'npc_monk',
    accentColor: '#ffd166',
    side: 'left',
  },
  chakraphon: {
    id: 'chakraphon',
    name: 'จักรพล',
    portrait: 'portrait_chakraphon',
    spriteKey: 'hero_singha',
    accentColor: '#3ad6ff',
    side: 'left',
  },
  tiger_executioner: {
    id: 'tiger_executioner',
    name: 'เพชฌฆาตพยัคฆ์',
    portrait: 'portrait_tiger',
    spriteKey: 'hero_tiger',
    accentColor: '#fb7185',
    side: 'left',
  },
  buakaew_mage: {
    id: 'buakaew_mage',
    name: 'แม่หมอบัวแก้ว',
    portrait: 'portrait_buakaew',
    spriteKey: 'hero_buakaew',
    accentColor: '#67e8f9',
    side: 'left',
  },
  dr_mekha: {
    id: 'dr_mekha',
    name: 'ดร.เมฆา',
    portrait: 'portrait_mekha',
    spriteKey: 'blood_lotus_deity',
    accentColor: '#ff2a44',
    side: 'right',
  },
  cyber_phi_ta_khon: {
    id: 'cyber_phi_ta_khon',
    name: 'ขุนโจรผีตาโขน',
    portrait: 'portrait_phitakhon',
    spriteKey: 'phi_ta_khon',
    accentColor: '#ff2ec4',
    side: 'right',
  },
  haunted_songthaew: {
    id: 'haunted_songthaew',
    name: 'แม่ย่านางรถ',
    portrait: 'portrait_songthaew',
    spriteKey: 'possessed_vehicle',
    accentColor: '#ff6b2b',
    side: 'right',
  },
  colossal_pret: {
    id: 'colossal_pret',
    name: 'พญาเปรต',
    portrait: 'portrait_pret',
    spriteKey: 'pret_colossus',
    accentColor: '#9b51e0',
    side: 'right',
  },
  twin_yaksha: {
    id: 'twin_yaksha',
    name: 'ยักษ์เขียว & ยักษ์แดง',
    portrait: 'portrait_twin_yaksha',
    spriteKey: 'yak_guardian',
    accentColor: '#ff4b6e',
    side: 'right',
  },
});

/**
 * บทสนทนาครบทั้ง 8 บท 3 องก์ (อ้างอิง stageKey ตรงกับ stages.js)
 */
export const CHAPTERS = [
  // ─────────── ACT 1: รัตติกาลแห่งบางกอก ───────────
  {
    index: 1,
    act: 1,
    stageKey: 'storm_temple',
    title: 'บทที่ 1: เสียงระฆังแตก',
    location: 'วัดร้างกลางพายุ',
    summary: 'คืนสุริยคราสสีเลือด ฟ้าผ่าฟาดลงกลางวิหารเก่า ยันต์สะกดทิศเหนือถูกฉีกขาดเป็นจุดแรก',
    intro: [
      { speaker: 'captain_siam', mood: 'neutral', text: 'สายฟ้าไม่ใช่สีขาวอีกต่อไปแล้ว... ยันต์สี่ทิศของครูบาถูกทำลายจริงๆ' },
      { speaker: 'shaman_naree', mood: 'angry', text: 'จับลมหายใจไว้ให้ดีพี่สยาม กลิ่นคาวนี่ไม่ใช่ผีทั่วไป แต่มันคือกลิ่นศพที่ถูกปลุกด้วยไฟฟ้า' },
      { speaker: 'maha_khongkha', mood: 'neutral', text: 'อาตมาสวดถอนมาตลอดสามยาม แต่รากของบัวโลหิตมันหยั่งลึกลงใต้ดินเกินกว่าเสียงสวดธรรมดาจะเอื้อมถึง' },
      {
        speaker: 'chakraphon',
        mood: 'hurt',
        text: 'เซ็นเซอร์กุมารทองแจ้งเตือนแล้วครับ! คลื่นวิญญาณข้างหน้ามันมีความถี่เดียวกับเซิร์ฟเวอร์ห้องแล็บที่ผมเคยซ่อมให้ดร.เมฆา!',
        choices: [
          { label: '🙏 รับน้ำมนต์เกราะเพชรจากหลวงพี่ (+40 เกราะอาคม)', effect: { armor: 40 }, reply: 'จงจำไว้... ดวงจิตที่ถูกบัวโลหิตกลืนกิน มีเพียงคมศาสตราที่สงบเท่านั้นจึงปลดปล่อยได้' },
          { label: '💰 เปิดหีบทองคลังกรมปราบอสูร (+250 ฿)', effect: { money: 250 }, reply: 'เตรียมกระสุนและประทัดให้พร้อม คืนนี้จะยาวนานกว่าที่คิด!' },
        ],
      },
    ],
    preBoss: [
      {
        speaker: 'dr_mekha',
        mood: 'neutral',
        tag: 'เสียงผ่านวิทยุ/จิต',
        text: "ยินดีต้อนรับสู่การวิวัฒนาการ พวกเจ้ายังใช้แค่พัดกับสายสิญจน์... ส่วนข้ากำลังจะลบคำว่า 'ความตาย' ออกจากพจนานุกรม",
        choices: [
          { label: '⚡ ตั้งจิตสะกดอสนีบาต (+15% ดาเมจตลอดด่าน)', effect: { dmgBuff: 0.15 }, reply: 'เจ้ากล้าใช้อาคมสายสำนักเดียวกันมาต้านพิษนาคอย่างนั้นรึ?!' },
          { label: '🛡️ ร่ายมนต์ปราณพุทธคุณ (ฟื้น HP +45)', effect: { heal: 45 }, reply: 'ลมปราณของเจ้าจะไม่พอต้านคลื่นพิษแห่งบาดาล!' },
        ],
      },
    ],
  },
  {
    index: 2,
    act: 1,
    stageKey: 'neon_alley',
    title: 'บทที่ 2: แสงนีออนสีชาด',
    location: 'ตรอกนีออนเยาวราช',
    summary: 'ป้ายไฟโฮโลแกรมกะพริบดับสลับกับเงาสัมภเวสี วิญญาณในตรอกถูกชิปอาคมควบคุมราวกับโปรแกรมที่ค้าง',
    intro: [
      { speaker: 'chakraphon', mood: 'angry', text: 'ดูป้ายไฟพวกนั้นสิ มันกะพริบเป็นรหัสไบนารีของคาถามหาเสน่ห์... เมฆาแปลงบทสวดให้เป็นไวรัสแพร่ใส่คนทั้งย่าน!' },
      { speaker: 'shaman_naree', mood: 'neutral', text: 'หน้ากากผีตาโขนพวกนั้นไม่มีดวงวิญญาณอยู่ข้างใน เหลือแต่คำสั่งฆ่า... อย่าเผลอจ้องตาตัวจริงนานนักล่ะ' },
      {
        speaker: 'captain_siam',
        mood: 'angry',
        text: 'ใครก็ได้ที่ยังเหลือสติ ถอยเข้ามุมตึก! พวกเราสี่คนจะเคลียร์ตรอกนี้เอง',
        choices: [
          { label: '🔦 จูนคลื่นแสงไฟฉาย (+20% คริติคอลในด่านนี้)', effect: { critBuff: 0.2 }, reply: 'ไม่มีเงาแยกใดในซอย 13 จะหลอกแสงอาคมของเราได้!' },
          { label: '💣 ยึดลังประทัดศาลเจ้า (+2 ประทัดยักษ์)', effect: { dynamite: 2 }, reply: 'เสียงประทัดจะเปิดทางฝ่าซอยมืด!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'cyber_phi_ta_khon', text: 'ฮ่าๆ! ร่างไหนจริง ร่างไหนปลอม ลองทายดูสิ... ถ้าทายผิด วิญญาณเจ้าจะกลายเป็นส่วนหนึ่งของโชว์คืนนี้!' },
    ],
  },
  {
    index: 3,
    act: 1,
    stageKey: 'cursed_depot',
    title: 'บทที่ 3: เที่ยวสุดท้ายสู่ขุมนรก',
    location: 'อู่รถสองแถวต้องสาป',
    summary: 'น้ำมันเครื่องเจิ่งนองเต็มอู่ เสียงเครื่องยนต์คำรามดังมาจากความมืดพร้อมควันสีม่วง',
    intro: [
      { speaker: 'maha_khongkha', text: 'จิตอาฆาตของผู้คนที่รอรถเที่ยวสุดท้ายไม่ยอมไปไหน พวกมันถูกตรึงไว้กับโครงเหล็กคันนั้น' },
      { speaker: 'captain_siam', text: 'ระวังพื้นน้ำมันเครื่อง! ถ้ายิงปืนหรือจุดประทัดผิดจังหวะ ลานนี้จะกลายเป็นทะเลเพลิงในพริบตา' },
      {
        speaker: 'chakraphon',
        text: 'ถ้าอย่างนั้นก็ใช้มันเผาฝูงอสูรให้ราบไปเลยสิครับ! ให้ผมล่อมันเข้ามาเอง',
        choices: [
          { label: '🔥 วางแผนล่อเข้ากองน้ำมัน (+2 ประทัด & +15% ดาเมจ)', effect: { dynamite: 2, dmgBuff: 0.15 }, reply: 'งั้นใช้มันเผาล้างกองทัพอสูรไปพร้อมกันเลย!' },
          { label: '🔫 เติมกระสุนคลังอู่ (+50% กระสุนทุกชนิด)', effect: { refillAmmo: true }, reply: 'กระสุนพร้อมเต็มอัตรา เตรียมรับแรงปะทะ!' },
        ],
      },
    ],
    preBoss: [
      {
        speaker: 'haunted_songthaew',
        text: 'ขึ้นรถสิ... ค่าโดยสารคืนนี้ไม่ต้องใช้เงินหรอก แค่ทิ้งลมหายใจไว้ที่เบาะหลังก็พอ!',
        choices: [
          { label: '🌸 ถวายพวงมาลัยเจ็ดสี (-12% ความเร็วบอส)', effect: { slowBoss: 0.88 }, reply: 'กลิ่นมะลิ... ทำไมเครื่องยนต์วิญญาณถึงหนักอึ้งเช่นนี้?!' },
          { label: '💰 รับเงินเดิมพันศาล (+450 ฿)', effect: { money: 450 }, reply: 'งั้นจงแหลกใต้ล้อเหล็กโลหิตนี้ซะ!' },
        ],
      },
    ],
  },

  // ─────────── ACT 2: ลุ่มน้ำโลหิตและนครจักรกล ───────────
  {
    index: 4,
    act: 2,
    stageKey: 'ghost_market',
    title: 'บทที่ 4: คลื่นวิญญาณ',
    location: 'ตลาดน้ำวิญญาณ',
    summary: 'น้ำในคลองเปลี่ยนเป็นสีคล้ำ แพไม้ลอยโคลงเคลง โคมแดงลอยเหนือน้ำเหมือนดวงตาที่จับจ้องผู้บุกรุก',
    intro: [
      { speaker: 'shaman_naree', text: 'น้ำทั่วทั้งตลาดกำลังนำกระแสอาคม... เตรียมสายฟ้าตะกรุดไว้ได้เลย แค่สะกิดครั้งเดียว มันจะช็อตกันทั้งคุ้งน้ำ!' },
      { speaker: 'maha_khongkha', text: 'สายน้ำคือกระจกสะท้อนกรรม วันนี้แม่น้ำสายนี้กำลังสะท้อนความโลภของคนที่อยากเป็นอมตะ' },
      {
        speaker: 'captain_siam',
        text: 'จับหลักบนแพให้มั่น อย่าให้กระสือสมุทรลากเราลงไปข้างล่าง',
        choices: [
          { label: '⚡ ชุบกระแสตะกรุด (+22% ดาเมจตลอดด่าน)', effect: { dmgBuff: 0.22 }, reply: 'กระแสน้ำจะสะท้อนกรรมคืนสู่อสูรทุกตน!' },
          { label: '💧 สวดแผ่เมตตาเหนือสายน้ำ (+40 Max HP)', effect: { maxHp: 40 }, reply: 'สายน้ำใสเย็นคุ้มครองผู้มีเมตตา!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'dr_mekha', tag: 'ภาพฉายเหนือผิวน้ำ', text: 'สยาม... เจ้าจำตอนที่ครูบาสอนเราเรื่องวัฏจักรได้ไหม? ข้าก็แค่เร่งให้มันหมุนเร็วขึ้นอีกนิด' },
    ],
  },
  {
    index: 5,
    act: 2,
    stageKey: 'blood_swamp',
    title: 'บทที่ 5: ป่าช้าบัวแดง',
    location: 'บึงโลหิตสุริยคราส',
    summary: 'หมอกพิษสีเขียวข้นปกคลุมหนองน้ำ ดอกบัวโลหิตบานสลอนพร้อมแตกตัวพ่นสปอร์พิษทุกเมื่อ',
    intro: [
      { speaker: 'chakraphon', text: 'ระบบกรองอากาศหน้ากากทำงานเกินร้อยเปอร์เซ็นต์แล้ว หมอกนี่ไม่ใช่ก๊าซธรรมดา แต่มันคือนาโน-พิษผสมเถ้ากระดูก!' },
      { speaker: 'shaman_naree', text: 'อย่าเหยียบดอกบัวที่ยังไม่บานถ้าไม่อยากตัวแตกตาย... แต่ถ้าจะจุดไฟเผามันไปพร้อมกับหมอกพิษ ก็เป็นความคิดที่ไม่เลว' },
      {
        speaker: 'captain_siam',
        text: 'เงาตรงหน้าใหญ่กว่าตึกสิบชั้น... มันคือพญาเปรตที่เมฆาใช้ซากอสูรเลี้ยงขึ้นมา',
        choices: [
          { label: '🧪 ปรับตัวกรองนาโน (+50 เกราะอาคม)', effect: { armor: 50 }, reply: 'เกราะกันพิษทำงานเต็มกำลังแล้ว!' },
          { label: '💥 อัดดินปืนประทัด (+2 ประทัด & +20% คริ)', effect: { dynamite: 2, critBuff: 0.2 }, reply: 'เตรียมจุดนรกบนบึงบัวโลหิต!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'colossal_pret', text: 'หิว... หิวจนแสบไส้... แบ่งเนื้อ แบ่งบุญมาให้ข้ากินหน่อยเถิด!' },
    ],
  },
  {
    index: 6,
    act: 2,
    stageKey: 'cyber_lab',
    title: 'บทที่ 6: ต้นกำเนิดความบิดเบี้ยว',
    location: 'ห้องทดลองไบโอ-อาคม',
    summary: 'อาคารลับใต้ดินที่ซ่อนแท็งก์ชีวะเรียงราย เสาโลหะสลักอักขระขอมโบราณเชื่อมต่อกับสายไฟเบอร์ออปติก',
    intro: [
      { speaker: 'captain_siam', mood: 'hurt', text: 'เมฆา... นี่คือสิ่งที่นายแลกกับความเป็นมนุษย์งั้นเหรอ?' },
      {
        speaker: 'dr_mekha',
        mood: 'neutral',
        tag: 'หน้าจอโฮโลแกรม',
        text: 'พวกเจ้าไม่เคยเห็นสิ่งที่ข้าเห็นในห้องผ่าตัด ทุกครั้งที่คนตายไปพร้อมความรู้และความทรงจำ... โลกนี้สูญเสียอะไรไปบ้าง',
        choices: [
          { label: '💻 จูนเร่งความถี่เลเซอร์ (+25% ดาเมจ)', effect: { dmgBuff: 0.25 }, reply: 'งั้นมาพิสูจน์กันว่าระหว่างสัจธรรมของพวกนายกับวิทยาการไสยเวท ใครเหนือกว่า!' },
          { label: '⚡ บูสต์แกนพลังงาน (+100% เกจ [Q] & ไว +15%)', effect: { guardian: 100, speedBuff: 0.15 }, reply: 'ประตูแล็บปิดตายแล้ว เข้ามาเลย!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'maha_khongkha', mood: 'angry', text: 'สังขารไม่เที่ยง คือสัจธรรมที่ธรรมชาติมอบให้ การฝืนมันมีแต่จะสร้างนรกบนดินขึ้นมาใหม่ โยมเมฆา' },
      { speaker: 'dr_mekha', mood: 'angry', text: 'ถ้าอย่างนั้น ข้าก็ขอพิสูจน์ให้ดูเดี๋ยวนี้ ว่าวิทยาศาสตร์กับไสยศาสตร์ที่หลอมรวมกัน... แข็งแกร่งกว่าสัจธรรมของพวกเจ้าแค่ไหน!' },
    ],
  },

  // ─────────── ACT 3: แท่นบูชาปทุมโลหิต ───────────
  {
    index: 7,
    act: 3,
    stageKey: 'cursed_bridge',
    title: 'บทที่ 7: ด่านสุดท้ายแห่งสายลม',
    location: 'สะพานพระรามต้องสาป',
    summary: 'ลมกรรโชกแรงพัดฝุ่นและสะเก็ดไฟข้ามสะพานยาว ประตูสู่แท่นบูชาอยู่สุดปลายทาง',
    intro: [
      { speaker: 'chakraphon', text: 'แรงลมระดับพายุไต้ฝุ่น! กระสุนวิถีโค้งจะเบี่ยงหมด เล็งเผื่อทิศลมกันด้วยนะครับ!' },
      { speaker: 'shaman_naree', text: 'ยักษ์สองตนนั้นใช้แกนพลังงานเดียวกัน... ถ้าฆ่าตัวหนึ่ง อีกตัวจะคลั่งจนหยุดไม่อยู่ ต้องปิดบัญชีให้พร้อมๆ กัน!' },
      {
        speaker: 'captain_siam',
        text: 'เหลือแค่สะพานนี้เท่านั้น... ข้ามไปให้ได้ แล้วจบเรื่องคืนนี้ซะ!',
        choices: [
          { label: '🏹 ศูนย์เล็งต้านพายุ (+25% คริ & +50% กระสุน)', effect: { critBuff: 0.25, refillAmmo: true }, reply: 'ลมแรงแค่ไหนก็ขวางศรพรหมาสตร์ไม่ได้!' },
          { label: '🛡️ คาถาปักหลัก (+60 เกราะ & +40 HP)', effect: { armor: 60, heal: 40 }, reply: 'ตั้งรับมั่นคงกลางสะพานจตุรทิศ!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'twin_yaksha', text: 'ผู้ไร้อาคมจงพินาศ! ผู้ขัดขวางปทุมโลหิตจงกลายเป็นเถ้า!' },
    ],
  },
  {
    index: 8,
    act: 3,
    stageKey: 'mrt_ghost_line',
    title: 'บทที่ 8: ชานชาลาเที่ยงคืน',
    location: 'สถานีรถไฟใต้ดินร้าง',
    summary: 'ไฟฉุกเฉินใต้ดินกะพริบถี่ เสียงหวูดรถไฟขบวนผีสิงดังสะท้อนจากอุโมงค์มืดมิด!',
    intro: [
      { speaker: 'tiger_executioner', mood: 'angry', sfxStamp: 'ครืนนน!!', text: 'ได้ยินเสียงรางสั่นมั้ย?! ขบวนนี้ไม่มีคนขับ... มีแต่ดวงวิญญาณอัดแน่นอยู่เต็มตู้!' },
      { speaker: 'chakraphon', mood: 'neutral', sfxStamp: 'ตึ๊ด-ตึ๊ด!', text: 'สัญญาณกล้อง CCTV ดับไปหมดแล้วครับ เหลือแค่เซิร์ฟเวอร์ลับของเมฆาที่ปลายอุโมงค์!' },
      {
        speaker: 'buakaew_mage',
        mood: 'neutral',
        text: 'ยืนชิดเสาฝั่งเหนือ-ใต้ไว้นะคะ ถ้ารถไฟผีสิงพุ่งมา ให้รีบพุ่งหลบขึ้นชานชาลาทันที!',
        choices: [
          { label: '⚡ ปรับวงจรไฟฉุกเฉิน (+20% คริ & +300 ฿)', effect: { critBuff: 0.2, money: 300 }, reply: 'ไฟฉุกเฉินสว่างวาบ เผยเงาผีทั้งสถานี!' },
          { label: '🛡️ กางยันต์กันแรงกระแทก (+60 เกราะ)', effect: { armor: 60 }, reply: 'ไม่มีรถผีสิงขบวนไหนชนเราทะลุได้!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'haunted_songthaew', mood: 'angry', sfxStamp: 'ปรี๊นนนน!!', text: 'สายสุดท้ายลงใต้ดิน... ไม่มีใครรอดออกไปได้หรอก!!' },
    ],
  },
  {
    index: 9,
    act: 3,
    stageKey: 'puppet_graveyard',
    title: 'บทที่ 9: ด้ายดำชักใย',
    location: 'ป่าช้าหุ่นพยนต์',
    summary: 'หุ่นพยนต์นับร้อยขยับแขนขาตามจังหวะดนตรีปี่พาทย์ต้องสาปใต้แสงจันทร์สีม่วง!',
    intro: [
      { speaker: 'shaman_naree', mood: 'angry', sfxStamp: 'พรึ่บ!!', text: 'อย่าปล่อยให้สายสิญจน์ดำพวกนั้นแตะตัวได้ มันจะดึงร่างเราไปเป็นหุ่นเชิด!' },
      { speaker: 'buakaew_mage', mood: 'neutral', sfxStamp: 'วูบ...', text: 'ใช้ไฟฉายส่องหาผีอำเงามืดนะคะ พวกมันซ่อนตัวอยู่ในหมอกสีม่วงรอบสุสาน!' },
      {
        speaker: 'maha_khongkha',
        mood: 'neutral',
        text: 'จงตัดสายใยกรรมที่ตรึงวิญญาณเหล่านั้นไว้ แล้วนำทางพวกมันกลับสู่สุคติ',
        choices: [
          { label: '❄️ ปลุกบงกชเหมันต์ (+25% ดาเมจ & +40 HP)', effect: { dmgBuff: 0.25, heal: 40 }, reply: 'ความเย็นแห่งสติจะแช่แข็งสายใยอาฆาต!' },
          { label: '💣 ยัดประทัดตัดเส้นด้าย (+3 ประทัด)', effect: { dynamite: 3 }, reply: 'เสียงประทัดจะฉีกป่าช้าให้กระจุย!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'cyber_phi_ta_khon', mood: 'angry', sfxStamp: 'ฮ่าาา!!', text: 'ดูหุ่นเชิดพวกนี้สิ! พวกเจ้าก็เป็นแค่ตุ๊กตาในละครของดร.เมฆาเท่านั้น!' },
    ],
  },
  {
    index: 10,
    act: 4,
    stageKey: 'signal_spire',
    title: 'บทที่ 10: หอคอยร้อยพันโวลต์',
    location: 'หอคอยโทรคมนาคมอาคม',
    summary: 'ลมกรดพัดกระหน่ำเหนือดาดฟ้ากรุงเทพฯ สายฟ้าสีฟ้าแลบแปลบปลาบจากเสาส่งสัญญาณ!',
    intro: [
      { speaker: 'chakraphon', mood: 'angry', sfxStamp: 'เปรี้ยง!!', text: 'นั่นมันจุดกระจายคลื่นบัวโลหิตหลัก! ถ้าไม่ปิดเสานี้ คนทั้งกรุงเทพฯ จะถูกสะกดพร้อมกัน!' },
      { speaker: 'tiger_executioner', mood: 'angry', sfxStamp: 'ฉัวะ!!', text: 'งั้นก็ฝ่าพายุขึ้นไปฟันมันให้ขาดเป็นสองท่อนเลย!' },
      {
        speaker: 'captain_siam',
        mood: 'neutral',
        text: 'ระวังเปรตเสาโทรเลข มันแจกเกราะให้ฝูงผีทั้งดาดฟ้า ล็อกเป้าที่มันก่อน!',
        choices: [
          { label: '⚡ ชาร์จสายล่อฟ้า (+100% เกจ [Q])', effect: { guardian: 100 }, reply: 'พลังอัญเชิญเต็มเปี่ยมพร้อมระเบิดดาดฟ้า!' },
          { label: '🔫 เติมคลังกระสุนฉุกเฉิน (+50% กระสุน)', effect: { refillAmmo: true }, reply: 'ไม่มีเวลาพักแล้ว บุกขึ้นยอดเสาเลย!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'dr_mekha', mood: 'angry', sfxStamp: 'ซ่าาา!!', text: 'คลื่นความถี่ 99.9% แล้ว... ไม่มีใครหยุดการอัปโหลดวิญญาณของพระนครได้อีก!' },
    ],
  },
  {
    index: 11,
    act: 4,
    stageKey: 'sewer_sanctum',
    title: 'บทที่ 11: ทางลับใต้อเวจี',
    location: 'อุโมงค์น้ำเสียอเวจี',
    summary: 'เส้นเลือดใหญ่ใต้แท่นบูชา ที่หล่อเลี้ยงรากบัวโลหิตด้วยหมอกพิษและน้ำเสียอาคม!',
    intro: [
      { speaker: 'shaman_naree', mood: 'hurt', sfxStamp: 'ฟู่...', text: 'กลิ่นกำมะถันแรงมาก... แค่ประกายไฟเล็กๆ เดียวทั้งอุโมงค์นี้จะลุกเป็นนรก!' },
      { speaker: 'buakaew_mage', mood: 'neutral', sfxStamp: 'ซ่า...', text: 'นั่นแหละค่ะจุดอ่อนของมัน ใช้กระทะน้ำมนต์หรือประทัดมังกรจุดระเบิดหมอกพิษให้ราบ!' },
      {
        speaker: 'tiger_executioner',
        mood: 'angry',
        text: 'ผ่านประตูนี้ไปก็จะถึงวิหารบัวโลหิตแล้ว... ปิดบัญชีกันคืนนี้แหละ!',
        choices: [
          { label: '🔥 เติมดินระเบิดเพลิง (+3 ประทัด & +25% ดาเมจ)', effect: { dynamite: 3, dmgBuff: 0.25 }, reply: 'เตรียมเผารากบัวให้เหลือแต่เถ้า!' },
          { label: '🙏 สวดคุ้มกายสุดท้าย (+70 เกราะ & +50 HP)', effect: { armor: 70, heal: 50 }, reply: 'กายใจพร้อมเข้าสู่ศึกตัดสิน!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'colossal_pret', mood: 'angry', sfxStamp: 'โฮกกก!!', text: 'ห้ามผ่าน!! รากบัวแห่งนายท่านต้องไม่ดับสูญ!!' },
    ],
  },
  {
    index: 12,
    act: 4,
    stageKey: 'blood_sanctum',
    title: 'บทที่ 12: สุริยคราสเต็มดวง',
    location: 'วิหารบัวโลหิต',
    summary: 'ท้องฟ้ามืดสนิทเหลือเพียงวงแหวนสุริยคราสสีเลือด ลำแสงไฟฉายและอักขระยันต์คือแสงสว่างเดียวที่หลงเหลือ',
    intro: [
      { speaker: 'captain_siam', sfxStamp: 'ครืน...', text: 'ทุกคน... ไม่ว่าคืนนี้จะจบลงยังไง ขอบใจที่เดินมาด้วยกันจนถึงตรงนี้' },
      { speaker: 'shaman_naree', text: 'เก็บคำลาไว้พูดตอนฟ้าสางเถอะพี่ ฉันยังไม่อยากเป็นวิญญาณเฝ้าวิหารนี่คนเดียวหรอกนะ' },
      { speaker: 'buakaew_mage', text: 'ลมหายใจของพระนครอยู่ในมือพวกเราแล้ว... ปิดผนึกบัวโลหิตกันค่ะ!' },
      {
        speaker: 'chakraphon',
        sfxStamp: 'ตึง!!',
        text: 'โดรนกุมารทองชาร์จเต็ม 100% พร้อมลุยศึกตัดสินสุดท้ายแล้วครับ!',
        choices: [
          { label: '🔱 ปลุกญาณสมบูรณ์ (+100% เกจ [Q] & +100 เกราะ)', effect: { guardian: 100, armor: 100 }, reply: 'แสงทองแห่งมหาราชส่องทะลุความมืด 80% แล้ว!' },
          { label: '🩸 สาบานด้วยโลหิตมือปราบ (+35% ดาเมจตลอดศึก)', effect: { dmgBuff: 0.35 }, reply: 'เข้ามาเลย! ให้ตำนานสำนักเราตัดสินกันที่นี่!' },
        ],
      },
    ],
    preBoss: [
      { speaker: 'dr_mekha', tag: 'เฟส 1: จอมเวท', text: 'เข้ามาเลย เหล่าผู้ศรัทธาในความตาย! ให้ข้าได้ชำระล้างความอ่อนแอของพวกเจ้า!' },
    ],
    // ใช้เรียกผ่าน getBossPhaseLines('blood_sanctum', phase) ตอนเปลี่ยนเฟสใน bosses.js
    phaseLines: {
      1: [
        { speaker: 'dr_mekha', mood: 'neutral', tag: 'เฟส 1: จอมเวท', text: 'เข้ามาเลย เหล่าผู้ศรัทธาในความตาย! ให้ข้าได้ชำระล้างความอ่อนแอของพวกเจ้า!' },
      ],
      2: [
        { speaker: 'dr_mekha', mood: 'angry', tag: 'เฟส 2: บัวโลหิตบาน', text: 'ดูความงดงามของมันสิ! บัวโลหิตกำลังเบ่งบาน... ไม่มีใครต้องพรากจากกันอีกต่อไป!' },
      ],
      3: [
        { speaker: 'dr_mekha', mood: 'hurt', tag: 'เฟส 3: อวตารนิพพานสีเลือด', text: 'ทำไม... ทำไมเจ้าถึงยังอ่านความจริงในคัมภีร์ครบทั้งแปดแผ่นได้?! ถ้างั้นก็จงรับพลังทั้งหมดของสุริยคราสไปพร้อมกัน!' },
      ],
    },
  },
];

export const CHAPTER_BY_STAGE_KEY = Object.fromEntries(
  CHAPTERS.map((ch) => [ch.stageKey, ch])
);

/**
 * แปลงค่า Lore Scrolls จาก runState (รองรับทั้ง Array, Set, หรือ Number)
 */
export function countLoreScrolls(runState = {}) {
  if (Array.isArray(runState.loreScrolls)) return runState.loreScrolls.length;
  if (runState.loreScrolls instanceof Set) return runState.loreScrolls.size;
  return Number(runState.loreCollected || 0);
}

/**
 * ตรวจสอบว่าผู้เล่นเคลียร์ด่าน 6 แล้วหรือยัง
 */
function hasClearedStage6(runState = {}) {
  if (runState.clearedStage6 === true) return true;
  if (Array.isArray(runState.clearedStages) && runState.clearedStages.includes(6)) return true;
  if (runState.clearedStages instanceof Set && runState.clearedStages.has(6)) return true;
  return (runState.stageReached || 0) > 6 || Boolean(runState.defeatedStage8);
}

/**
 * นิยามฉากจบทั้ง 5 แบบ พร้อมเงื่อนไขปลดล็อกและบทสรุป
 * ลำดับ priority ใช้สำหรับแนะนำฉากจบเด่นในหน้า Epilogue
 */
export const ENDINGS = [
  {
    id: 'golden_eclipse',
    order: 5,
    priority: 100,
    type: 'true',
    title: 'True Ending: สุริยคราสสีทอง',
    choiceLabel: '☀️ 5. ปลดปล่อยวิญญาณด้วยแสงทอง (True Ending)',
    conditionText: 'เก็บ Lore Scrolls ครบทั้ง 8 แผ่น และเอาชนะดร.เมฆา เฟส 3',
    accentColor: '#ffd166',
    isUnlocked: (s = {}) => countLoreScrolls(s) >= 8 && Boolean(s.defeatedPhase3),
    epilogue: [
      'คัมภีร์ทั้งแปดแผ่นสลายเป็นอักขระทอง ลอยขึ้นประทับทับวงแหวนสุริยคราสสีเลือด',
      'แสงอาทิตย์สีทองแท้จริงสาดส่องกลับสู่บางกอก วิญญาณทุกดวงที่ถูกพันธนาการค่อยๆ หลุดพ้นและคืนสู่ความสงบ',
    ],
  },
  {
    id: 'heir_of_blood_lotus',
    order: 2,
    priority: 80,
    type: 'dark',
    title: 'ผู้สืบทอดบัวโลหิต',
    choiceLabel: '🩸 2. ดูดกลืนพลังบัวโลหิต',
    conditionText: 'รับ Shrine Pact อย่างน้อย 2 ครั้งในรอบนี้ แล้วเอาชนะด่าน 8',
    accentColor: '#ff2a44',
    isUnlocked: (s = {}) => Boolean(s.defeatedStage8) && (Number(s.shrinePactsAccepted) || 0) >= 2,
    epilogue: [
      'แทนที่จะทำลายแท่นบูชา คุณก้าวขึ้นยืนกลางกลีบบัวสีเลือดและรับคำสาปทั้งหมดไว้เอง',
      'ค่ำคืนของบางกอกสงบลงเพียงชั่วคราว—ภายใต้เงาของผู้ปกครองความตายคนใหม่',
    ],
  },
  {
    id: 'cyber_fusion',
    order: 4,
    priority: 70,
    type: 'neutral_scifi',
    title: 'ผู้หลอมรวมจักรกล',
    choiceLabel: '🤖 4. สร้างกรงขังไซเบอร์',
    conditionText: 'เคลียร์ด่าน 6 ด้วยตัวละคร จักรพล หรือถือ Drone/Implant ครบ 3 ช่องในรอบ',
    accentColor: '#3ad6ff',
    isUnlocked: (s = {}) => {
      if (!s.defeatedStage8) return false;
      const byChakraphon = (s.heroId === 'chakraphon' || s.heroId === 'hero_chakraphon') && hasClearedStage6(s);
      const gearCount = Number(s.dronesAndImplantsCount ?? (s.dronesOwned || 0) + (s.implantsOwned || 0));
      return byChakraphon || gearCount >= 3;
    },
    epilogue: [
      'ข้อมูลจากห้องทดลองไบโอ-อาคมถูกนำมาสร้างกรงขังดิจิทัลครอบแก่นพลังบัวโลหิตเอาไว้ได้ทันเวลา',
      'พลังงานนั้นกลายเป็นแหล่งไฟไร้ขีดจำกัดของมหานครบางกอกยุคใหม่—ตราบใดที่ไม่มีใครถอดสลักยันต์ไซเบอร์ออก',
    ],
  },
  {
    id: 'protector_of_siam',
    order: 1,
    priority: 50,
    type: 'standard_good',
    title: 'ผู้พิทักษ์สยาม',
    choiceLabel: '🪷 1. ผนึกประตูมิติ',
    conditionText: 'เอาชนะด่าน 8 เฟส 2 และเลือกผนึกประตูมิติ ณ แท่นบูชา',
    accentColor: '#f5b942',
    isUnlocked: (s = {}) => Boolean(s.defeatedStage8),
    epilogue: [
      'ยันต์สี่ทิศถูกประทับลงใหม่รอบแท่นบูชา เสียงระฆังรุ่งอรุณดังก้องขับไล่สุริยคราสสีเลือด',
      'ร่างของดร.เมฆาสลายไปกับแสงแรกของวัน กรุงเทพฯ รอดพ้นจากรัตติกาลต้องสาป',
    ],
  },
  {
    id: 'return_to_mortal',
    order: 3,
    priority: 40,
    type: 'bittersweet',
    title: 'คืนสู่สามัญ',
    choiceLabel: '⚔️ 3. ทำลายยันต์และพลังอาคมทั้งหมด',
    conditionText: 'จบด่าน 8 แล้วเลือกทำลายยันต์และพลังอาคมทั้งหมด',
    accentColor: '#b8c0cc',
    isUnlocked: (s = {}) => Boolean(s.defeatedStage8),
    epilogue: [
      'ประตูมิติและเหล่าอสูรอันตรธานไปตลอดกาล แลกกับการที่พัดเหล็ก ตะกรุด และตำราทุกเล่มหมดสิ้นซึ่งฤทธิ์',
      'ทั้งสี่เดินออกจากวิหารในฐานะคนธรรมดา ทิ้งโลกไสยศาสตร์ไว้เป็นเพียงนิทานก่อนนอน',
    ],
  },
];

export const ENDING_MAP = Object.fromEntries(ENDINGS.map((e) => [e.id, e]));

/**
 * ดึงข้อมูลบทสนทนาของด่านที่ระบุ (รองรับทั้งเลขด่าน 1-8 หรือ stageKey)
 */
export function getChapterDialogue(stageKeyOrIndex) {
  if (typeof stageKeyOrIndex === 'number') {
    return CHAPTERS.find((ch) => ch.index === stageKeyOrIndex) || null;
  }
  return CHAPTER_BY_STAGE_KEY[stageKeyOrIndex] || null;
}

/**
 * ดึงบทพูดตอนบอสเปลี่ยนเฟส (ใช้กับเฟส 1-3 ของด่าน 8 หรือขยายเพิ่มในบทอื่นได้)
 */
export function getBossPhaseLines(stageKeyOrIndex, phase) {
  const ch = getChapterDialogue(stageKeyOrIndex);
  return ch?.phaseLines?.[phase] || [];
}

/**
 * ตรวจสอบรายการฉากจบทั้งหมดพร้อมสถานะปลดล็อก (สำหรับนำไปแสดงใน Epilogue Choice Modal)
 */
export function evaluateEndingUnlocks(runState = {}) {
  const loreCount = countLoreScrolls(runState);
  return ENDINGS.map((ending) => ({
    ...ending,
    unlocked: ending.isUnlocked(runState),
    progressHint:
      ending.id === 'golden_eclipse'
        ? `Lore ${loreCount}/8 · เฟส 3: ${runState.defeatedPhase3 ? 'ผ่านแล้ว' : 'ยังไม่ผ่าน'}`
        : ending.id === 'heir_of_blood_lotus'
          ? `Shrine Pact ${Number(runState.shrinePactsAccepted) || 0}/2`
          : null,
  })).sort((a, b) => a.order - b.order);
}

/**
 * ดึงเฉพาะฉากจบที่ผู้เล่นปลดล็อกแล้ว เรียงตามความสำคัญ (True Ending ขึ้นก่อน)
 */
export function getAvailableEndings(runState = {}) {
  return evaluateEndingUnlocks(runState)
    .filter((e) => e.unlocked)
    .sort((a, b) => b.priority - a.priority);
}

/**
 * ยืนยันและคืนผลลัพธ์ฉากจบตามตัวเลือกของผู้เล่น
 * หากส่ง choiceId ที่ยังไม่ปลดล็อก จะคืน { ok: false, fallback } อย่างปลอดภัย
 */
export function resolveEnding(choiceId, runState = {}) {
  const evaluated = evaluateEndingUnlocks(runState);
  const picked = evaluated.find((e) => e.id === choiceId);

  if (picked && picked.unlocked) {
    return {
      ok: true,
      ending: picked,
      lines: picked.epilogue,
      unlocksGoldenMedallion: Boolean(runState.defeatedStage8),
    };
  }

  const fallback = evaluated.find((e) => e.id === 'protector_of_siam' && e.unlocked) || null;
  return {
    ok: false,
    reason: picked ? `ยังไม่ผ่านเงื่อนไข: ${picked.conditionText}` : `ไม่พบฉากจบ id: ${choiceId}`,
    fallback,
  };
}

/**
 * เติมข้อมูล speaker metadata (ชื่อ/รูป/สี) ให้กับอาร์เรย์บทพูด
 * เพื่อลดโค้ดซ้ำใน uiController.js
 */
export function hydrateLines(lines = []) {
  return lines.map((entry) => {
    const meta = SPEAKERS[entry.speaker] || {
      id: entry.speaker,
      name: entry.speaker,
      portrait: null,
      spriteKey: entry.speaker,
      accentColor: '#e5e7eb',
      side: 'left',
    };
    const spriteKey = meta.spriteKey || PORTRAIT_SPRITE_MAP[meta.portrait] || entry.speaker;
    return {
      ...entry,
      mood: entry.mood || 'neutral',
      speakerName: entry.tag ? `${meta.name} (${entry.tag})` : meta.name,
      portrait: meta.portrait,
      spriteKey,
      accentColor: meta.accentColor,
      side: meta.side,
    };
  });
}

export const LORE_FRAGMENTS = [
  { stage: 1, title: 'บันทึกศิลาจารึกวัดสุริยาราม', text: 'เมื่อหนึ่งพันปีก่อน พระมหาราชครูวางตาข่ายยันต์จตุรทิศผนึกเมล็ดพันธุ์ปทุมมารไว้ใต้พระปรางค์' },
  { stage: 2, title: 'บิลส่งชิปนิรนาม ซอยเยาวราช', text: 'องค์กรปทุมมารฝังตัวขยายสัญญาณชีวเวทในตู้ไฟนีออนเพื่อปลุกอสูร' },
  { stage: 3, title: 'พวงมาลัยเปื้อนเลือดอู่สายมรณะ', text: 'ความแค้นของผู้โดยสารเที่ยวสุดท้ายหลอมรวมกับสองแถวเหล็ก' },
  { stage: 4, title: 'บันทึกตลาดน้ำวิญญาณ', text: 'สายน้ำเจ้าพระยาใต้คราสเชื่อมต่อพลังธาตุอาคมเข้าด้วยกันทั่วคุ้งน้ำ' },
  { stage: 5, title: 'ตำราพฤกษศาสตร์ปทุมมาร', text: 'ดอกบัวโลหิตผลิบานด้วยหมอกพิษและเถ้าวิญญาณ สามารถจุดไฟเผาทำลายได้' },
  { stage: 6, title: 'บันทึกเสียง ดร.เมฆา (Sector-9)', text: '"ข้าจะผ่าตัดวิญญาณเข้ากับเทคโนโลยีเพื่อลบล้างคำว่าความตายออกจากโลกนี้"' },
  { stage: 7, title: 'จารึกสะพานทวารบาล', text: 'ยักษ์ทวารบาลทั้งสองเชื่อมแกนจิตเป็นหนึ่งเดียวเพื่อปกป้องทางเข้าสู่มหาวิหาร' },
  { stage: 8, title: 'คัมภีร์สุริยคราสทองคำหน้าสุดท้าย', text: 'ผู้ถือครองสัจธรรมครบทั้ง 8 ทิศ จะแปรเปลี่ยนจันทร์สีเลือดให้เป็นรุ่งอรุณทองคำ' },
];
