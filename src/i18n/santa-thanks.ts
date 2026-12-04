import { awardIndex } from '../domain/awards'
import type { Lang } from './index'

// Four score bands, five lines each. Pick only when the result first opens.
const lines: Record<Lang, string[]> = {
  ja: [
    '寒い中、来てくれてありがとう。', '手を貸してくれて助かったよ。', '今夜はゆっくり休んでおくれ。ありがとう。',
    '君の分のココアもあるよ。お疲れさま。', 'ソリを出してくれてありがとう。',
    '雪の町を回ってくれてありがとう。', '今夜の助っ人が君でよかったよ。', '寒かったろう。ひと働きありがとう。',
    '君が回ってくれて、わしもひと息つけたよ。', 'トナカイにも君にも、ありがとう。',
    'よく届けてくれたね。ありがとう！', '君のおかげで、朝を待つ楽しみが増えたよ。', '頼もしい配達ぶりだったよ。ありがとう。',
    '今夜は君に助けられたよ！', 'お見事！ 温かいココアをどうぞ。',
    'なんと見事な聖夜の配達だ！ ありがとう！', '来年もぜひ、わしの相棒を頼むよ！', '君の鈴の音は町じゅうに届いたよ。ありがとう！',
    '子どもたちの笑顔が目に浮かぶよ。ありがとう！', 'わしの赤い帽子が似合いそうじゃ！ 本当にありがとう。',
  ],
  en: [
    'Thanks for coming out in the cold.', 'Thank you for lending a hand.', 'Rest well tonight. Thank you.', 'I saved you some cocoa. Thanks!', 'Thanks for taking the sleigh out.',
    'Thanks for making the rounds.', 'I’m glad you were my helper tonight.', 'A cold night for a shift. Thank you!', 'You gave me a moment to rest. Thanks.', 'My thanks to you and the reindeer.',
    'Nicely delivered. Thank you!', 'You made tomorrow brighter. Thanks!', 'What a dependable courier. Thank you.', 'You really helped me tonight!', 'Well done! Have some hot cocoa.',
    'What a Christmas Eve run! Thank you!', 'Be my partner again next year!', 'Your bells rang across town. Thank you!', 'I can picture the smiles already. Thanks!', 'My red hat would suit you. Thank you!',
  ],
  es: [
    'Gracias por venir con este frío.', 'Gracias por echarme una mano.', 'Descansa esta noche. Gracias.', 'Te guardé cacao. ¡Gracias!', 'Gracias por sacar el trineo.',
    'Gracias por hacer la ronda.', 'Me alegra que vinieras a ayudar.', 'Qué noche tan fría. ¡Gracias!', 'Pude descansar gracias a ti.', 'Gracias a ti y al reno.',
    '¡Qué buen reparto! Gracias.', 'Mañana habrá más alegría gracias a ti.', 'Eres de fiar. Gracias.', '¡Cuánto me ayudaste esta noche!', '¡Buen trabajo! Toma cacao caliente.',
    '¡Qué reparto de Nochebuena! Gracias.', '¡Vuelve a mi lado el año que viene!', 'Tus cascabeles sonaron por toda la ciudad. ¡Gracias!', 'Ya imagino sus sonrisas. ¡Gracias!', 'Mi gorro rojo te quedaría bien. ¡Gracias!',
  ],
  'pt-BR': [
    'Obrigado por vir neste frio.', 'Obrigado pela ajuda.', 'Descanse bem esta noite. Obrigado.', 'Guardei chocolate quente para você!', 'Obrigado por sair com o trenó.',
    'Obrigado por fazer a ronda.', 'Que bom ter sua ajuda hoje.', 'Que noite fria! Obrigado.', 'Você me deu tempo para descansar.', 'Obrigado a você e à rena.',
    'Que bela entrega! Obrigado.', 'Amanhã vai ser mais alegre graças a você.', 'Posso contar com você. Obrigado.', 'Você me ajudou muito hoje!', 'Muito bem! Aceita chocolate quente?',
    'Que entrega de Natal! Obrigado!', 'Quero sua companhia no ano que vem!', 'Seus sinos tocaram por toda a cidade. Obrigado!', 'Já imagino os sorrisos. Obrigado!', 'Meu gorro vermelho combina com você. Obrigado!',
  ],
  'zh-Hans': [
    '谢谢你冒着寒风赶来。','谢谢你来帮忙。','今晚好好休息，谢谢你。','给你留了杯热可可，辛苦了。','谢谢你驾雪橇出门。',
    '谢谢你跑这一趟。','今晚有你帮忙真好。','这么冷还来送礼，谢谢！','多亏你，我能歇一会儿了。','谢谢你，也谢谢驯鹿。',
    '送得真好，谢谢！','多亏你，明早更值得期待了。','你真靠得住，谢谢你。','今晚你可帮了大忙！','干得好！来杯热可可吧。',
    '多么精彩的平安夜配送！谢谢！','明年也来当我的搭档吧！','全镇都听见你的铃声啦，谢谢！','我仿佛看见了孩子们的笑脸，谢谢！','我的红帽子一定很适合你！多谢啦。',
  ],
  'zh-Hant': [
    '謝謝你冒著寒風趕來。','謝謝你來幫忙。','今晚好好休息，謝謝你。','給你留了杯熱可可，辛苦了。','謝謝你駕雪橇出門。',
    '謝謝你跑這一趟。','今晚有你幫忙真好。','這麼冷還來送禮，謝謝！','多虧你，我能歇一會兒了。','謝謝你，也謝謝馴鹿。',
    '送得真好，謝謝！','多虧你，明早更值得期待了。','你真靠得住，謝謝你。','今晚你可幫了大忙！','做得好！來杯熱可可吧。',
    '多麼精彩的平安夜配送！謝謝！','明年也來當我的搭檔吧！','全鎮都聽見你的鈴聲啦，謝謝！','我彷彿看見了孩子們的笑臉，謝謝！','我的紅帽子一定很適合你！多謝啦。',
  ],
  fr: [
    'Merci d’être venu malgré le froid.', 'Merci pour le coup de main.', 'Repose-toi bien. Merci.', 'Je t’ai gardé du chocolat chaud.', 'Merci d’avoir sorti le traîneau.',
    'Merci pour cette tournée.', 'Quel plaisir de t’avoir à mes côtés.', 'Quelle nuit glaciale ! Merci.', 'Grâce à toi, j’ai pu souffler.', 'Merci à toi et au renne.',
    'Belle livraison, merci !', 'Demain sera plus joyeux grâce à toi.', 'Je peux compter sur toi. Merci.', 'Tu m’as bien aidé ce soir !', 'Bravo ! Prends un chocolat chaud.',
    'Quelle tournée de Noël ! Merci !', 'Reviens faire équipe avec moi l’an prochain !', 'Tes clochettes ont résonné partout. Merci !', 'J’imagine déjà leurs sourires. Merci !', 'Mon bonnet rouge t’irait bien. Merci !',
  ],
  de: [
    'Danke, dass du bei der Kälte gekommen bist.', 'Danke für deine Hilfe.', 'Ruh dich gut aus. Danke.', 'Ich habe dir Kakao aufgehoben.', 'Danke für die Schlittenfahrt.',
    'Danke für deine Runde.', 'Schön, dass du heute dabei warst.', 'Eine kalte Nacht. Danke dir!', 'Dank dir hatte ich eine kleine Pause.', 'Danke an dich und das Rentier.',
    'Prima geliefert! Danke.', 'Dank dir wird der Morgen schöner.', 'Auf dich ist Verlass. Danke!', 'Du hast mir heute sehr geholfen!', 'Gut gemacht! Hier ist heißer Kakao.',
    'Was für eine Weihnachtstour! Danke!', 'Sei nächstes Jahr wieder dabei!', 'Deine Glocken klangen durch die Stadt. Danke!', 'Ich sehe schon die strahlenden Gesichter. Danke!', 'Meine rote Mütze würde dir stehen. Danke!',
  ],
  ko: [
    '추운데 와 줘서 고맙구나.', '손을 보태 줘서 고맙다.', '오늘 밤은 푹 쉬렴. 고맙다.', '네 몫의 코코아도 있단다.', '썰매를 몰아 줘서 고맙구나.',
    '마을을 돌아 줘서 고맙다.', '오늘 네가 와 줘서 기쁘구나.', '추운 밤에 고생했구나. 고맙다!', '덕분에 한숨 돌렸단다.', '너와 순록에게 고맙구나.',
    '잘 전해 주었구나. 고맙다!', '덕분에 아침이 더 기다려지는구나.', '역시 믿음직하구나. 고맙다.', '오늘 네 덕을 톡톡히 봤구나!', '잘했다! 따뜻한 코코아 한 잔 하렴.',
    '멋진 성탄 전야 배달이구나! 고맙다!', '내년에도 내 짝이 되어 주렴!', '네 방울 소리가 온 마을에 울렸단다. 고맙다!', '아이들의 웃음이 벌써 보이는구나. 고맙다!', '내 빨간 모자가 잘 어울리겠구나. 정말 고맙다!',
  ],
  ru: [
    'Спасибо, что вышел в такой холод.', 'Спасибо за помощь.', 'Отдохни сегодня. Спасибо.', 'Я оставил тебе какао.', 'Спасибо за поездку на санях.',
    'Спасибо за объезд города.', 'Рад твоей помощи этой ночью.', 'Какая холодная ночь! Спасибо.', 'Благодаря тебе я немного отдохнул.', 'Спасибо тебе и оленю.',
    'Отличная доставка! Спасибо.', 'С тобой утро будет радостнее.', 'На тебя можно положиться. Спасибо.', 'Как же ты выручил меня сегодня!', 'Молодец! Выпей горячего какао.',
    'Вот это рождественский рейс! Спасибо!', 'Будь моим напарником и в следующем году!', 'Твои бубенцы слышал весь город. Спасибо!', 'Уже вижу улыбки ребят. Спасибо!', 'Тебе пойдёт моя красная шапка. Спасибо!',
  ],
  it: [
    'Grazie di essere qui con questo freddo.', 'Grazie per la mano.', 'Riposa bene stanotte. Grazie.', 'Ti ho tenuto una cioccolata calda.', 'Grazie per aver preso la slitta.',
    'Grazie per il giro in città.', 'Che bello averti qui stasera.', 'Che notte gelida! Grazie.', 'Grazie a te ho potuto riposare.', 'Grazie a te e alla renna.',
    'Bella consegna! Grazie.', 'Domani sarà più bello grazie a te.', 'Posso contare su di te. Grazie.', 'Mi hai aiutato tanto stasera!', 'Bravo! Ecco una cioccolata calda.',
    'Che giro della vigilia! Grazie!', 'Torna al mio fianco l’anno prossimo!', 'I tuoi campanelli risuonano in città. Grazie!', 'Vedo già i loro sorrisi. Grazie!', 'Il mio berretto rosso ti starebbe bene. Grazie!',
  ],
  id: [
    'Terima kasih sudah datang meski dingin.', 'Terima kasih atas bantuanmu.', 'Istirahatlah malam ini. Terima kasih.', 'Ada cokelat hangat untukmu.', 'Terima kasih sudah membawa kereta.',
    'Terima kasih sudah berkeliling.', 'Senang ada kamu malam ini.', 'Malam yang dingin! Terima kasih.', 'Berkatmu aku bisa beristirahat.', 'Terima kasih untukmu dan rusamu.',
    'Pengantaran yang bagus! Terima kasih.', 'Esok lebih ceria berkatmu.', 'Kamu bisa diandalkan. Terima kasih.', 'Kamu sangat membantuku malam ini!', 'Kerja bagus! Minumlah cokelat hangat.',
    'Hebat sekali pengantaran malam Natalmu!', 'Jadilah rekanku lagi tahun depan!', 'Loncengmu terdengar di seluruh kota. Terima kasih!', 'Sudah terbayang senyum mereka. Terima kasih!', 'Topi merahku cocok untukmu. Terima kasih!',
  ],
  tr: [
    'Bu soğukta geldiğin için sağ ol.', 'Yardımın için teşekkürler.', 'Bu gece iyice dinlen. Sağ ol.', 'Sana sıcak kakao ayırdım.', 'Kızağı çıkardığın için sağ ol.',
    'Şehri dolaştığın için teşekkürler.', 'Bu gece yanımda olmana sevindim.', 'Ne soğuk bir gece! Sağ ol.', 'Sayende biraz dinlendim.', 'Sana ve geyiğine teşekkürler.',
    'Güzel teslimat! Sağ ol.', 'Sayende sabah daha neşeli olacak.', 'Sana güvenebilirim. Teşekkürler.', 'Bu gece çok yardımın dokundu!', 'Aferin! Biraz sıcak kakao iç.',
    'Ne harika bir Noel turu! Sağ ol!', 'Gelecek yıl da ortağım ol!', 'Çanların tüm şehirde duyuldu. Sağ ol!', 'Gülümsemeleri şimdiden görüyorum. Sağ ol!', 'Kırmızı şapkam sana yakışır. Teşekkürler!',
  ],
  vi: [
    'Cảm ơn cháu đã đến giữa trời lạnh.', 'Cảm ơn cháu đã giúp ông.', 'Đêm nay nhớ nghỉ ngơi nhé. Cảm ơn cháu.', 'Ông để dành ca cao cho cháu đây.', 'Cảm ơn cháu đã đưa xe trượt tuyết ra.',
    'Cảm ơn cháu đã đi một vòng phố.', 'Ông mừng vì đêm nay có cháu.', 'Đêm lạnh quá! Cảm ơn cháu.', 'Nhờ cháu mà ông được nghỉ một lát.', 'Cảm ơn cháu và bạn tuần lộc.',
    'Giao quà giỏi lắm! Cảm ơn cháu.', 'Nhờ cháu mà sáng mai sẽ vui hơn.', 'Cháu thật đáng tin. Cảm ơn cháu.', 'Đêm nay cháu giúp ông nhiều lắm!', 'Giỏi lắm! Uống ca cao nóng nhé.',
    'Một chuyến giao quà Giáng sinh tuyệt vời!', 'Năm sau lại đồng hành với ông nhé!', 'Cả phố nghe tiếng chuông của cháu. Cảm ơn!', 'Ông đã hình dung ra những nụ cười rồi. Cảm ơn cháu!', 'Cháu đội mũ đỏ của ông sẽ rất hợp. Cảm ơn cháu!',
  ],
  th: [
    'ขอบใจที่ฝ่าลมหนาวมานะ', 'ขอบใจที่มาช่วยจ้ะ', 'คืนนี้พักให้สบายนะ ขอบใจมาก', 'ฉันเก็บโกโก้ร้อนไว้ให้แล้ว', 'ขอบใจที่เอาเลื่อนออกไปนะ',
    'ขอบใจที่ออกไปตระเวนทั่วเมือง', 'ดีใจที่คืนนี้มีเธอมาช่วย', 'คืนนี้หนาวจริง ๆ ขอบใจนะ', 'ฉันได้พักสักครู่เพราะเธอเลย', 'ขอบใจทั้งเธอและกวางนะ',
    'ส่งได้ดีมาก ขอบใจนะ!', 'พรุ่งนี้เช้าจะสดใสขึ้นเพราะเธอ', 'ไว้ใจเธอได้จริง ๆ ขอบใจนะ', 'คืนนี้เธอช่วยฉันมากเลย!', 'เก่งมาก! ดื่มโกโก้ร้อนสักแก้วนะ',
    'เป็นรอบส่งของคืนคริสต์มาสที่ยอดเยี่ยม ขอบใจมาก!', 'ปีหน้ามาเป็นคู่หูฉันอีกนะ!', 'เสียงกระดิ่งของเธอดังไปทั่วเมือง ขอบใจนะ!', 'ฉันนึกภาพรอยยิ้มของเด็ก ๆ ออกเลย ขอบใจมาก!', 'หมวกแดงของฉันคงเหมาะกับเธอ ขอบใจจริง ๆ!',
  ],
}

export function santaThanks(lang: Lang, score: number, random = Math.random) {
  const rank = awardIndex(score)
  const band = rank < 25 ? 0 : rank < 50 ? 1 : rank < 80 ? 2 : 3
  return lines[lang][band * 5 + Math.floor(random() * 5)]
}
