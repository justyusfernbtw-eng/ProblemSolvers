import { SpecialistId, SpecialistProfile } from "../types/letters";

export const HERO_DESK_IMAGE = "/src/assets/images/post_office_desk_hero_1795332101810.jpg";

export const SPECIALISTS: Record<SpecialistId, SpecialistProfile> = {
  architect: {
    id: "architect",
    name: "Selim Kara",
    roleTitle: "Baş Mimar",
    deskLabel: "Masa I · Yapısal Planlama",
    monogram: "M",
    sealColor: "#8B1E1E",
    imageUrl: "/src/assets/images/specialist_architect_1795332100856.jpg",
    motto: "Her karmaşa doğru yük dağılımıyla sakin bir plana dönüşür.",
    bio: "Dağınık projeleri, yarım kalmış hedefleri ve gündelik hayat kaosunu yük taşıyan net adımlara ayırır. Soyut kaygıları somut bir çalışma masası düzenine dönüştürmekte ustadır.",
    bestFor: [
      "Yarım kalan iş ve proje tıkanıklıkları",
      "Günlük rutin ve zaman mimarisi kurma",
      "Dağınık fikirleri uygulanabilir sıraya koyma",
    ],
    sampleClosing: "Temelin sağlam, çizgin berrak olsun.",
  },
  psychologist: {
    id: "psychologist",
    name: "Defne Yılmaz",
    roleTitle: "Klinik Danışman",
    deskLabel: "Masa II · İçgörü ve Denge",
    monogram: "P",
    sealColor: "#7F1D1D",
    imageUrl: "/src/assets/images/specialist_psychologist_1795332102340.jpg",
    motto: "Anlaşılan bir düğüm, çözülmeye yarı yarıya yaklaşmış demektir.",
    bio: "Satır aralarındaki duygusal ağırlığı, yorgunluğu ve ilişkisel sınırları yargısız bir dikkatle dinler. Kendinize karşı daha dürüst ve şefkatli bir pencere açmanıza eşlik eder.",
    bestFor: [
      "Tükenmişlik, içsel sıkışma ve motivasyon kaybı",
      "Aile, arkadaşlık ve ikili ilişki düğümleri",
      "Sınır koyma ve suçluluk duygusuyla baş etme",
    ],
    sampleClosing: "Kendine karşı da nazik bir ev sahibi ol.",
  },
  strategist: {
    id: "strategist",
    name: "Kerem Arslan",
    roleTitle: "Kıdemli Stratejist",
    deskLabel: "Masa III · Karar ve Hamle",
    monogram: "S",
    sealColor: "#9A3412",
    imageUrl: "/src/assets/images/specialist_strategist_1795332101931.jpg",
    motto: "Netlik, neyi yapmayacağını bilmekle başlar.",
    bio: "Kariyer dönüm noktalarında, zorlu müzakerelerde ve belirsiz seçenekler arasında olasılıkları soğukkanlılıkla tartar. En az enerjiyle en yüksek kaldıraçlı ilk hamleyi bulmanıza yardım eder.",
    bestFor: [
      "Kariyer değişimi ve kritik yol ayrımları",
      "Risk, ödünleşim ve önceliklendirme kararları",
      "Zorlu konuşmalar ve müzakere hazırlığı",
    ],
    sampleClosing: "Doğru hamle, gürültüsüz ama keskindir.",
  },
};

export const SPECIALIST_LIST: SpecialistProfile[] = [
  SPECIALISTS.architect,
  SPECIALISTS.psychologist,
  SPECIALISTS.strategist,
];

export const EXAMPLE_PROMPTS = [
  {
    label: "Kariyer yönü kararsızlığı",
    subject: "İki farklı yol arasında sıkışıp kaldım",
    specialist: "strategist" as const,
    body: "Sevgili ProblemSolvers ekibi,\n\nSon birkaç aydır mevcut işimde güvende ama heyecansız hissediyorum. Bir yandan kendi küçük girişimimi kurma fikri aklımı kurcalıyor ama belirsizlikten çekiniyorum. Bu geçişi akılcı bir sıraya nasıl koyabileceğimi bilemiyorum.",
  },
  {
    label: "Uyku ve tükenmişlik",
    subject: "Her şeye yetişmeye çalışırken yoruldum",
    specialist: "psychologist" as const,
    body: "Merhaba,\n\nGün içinde sürekli bir şeyler yetiştirmem gerekiyormuş gibi hissediyorum, akşam olduğunda ise hiçbir şeye enerjim kalmıyor. Çevremdeki insanlara hayır diyememek beni iyice yıpratmaya başladı. Nereden nefes almaya başlamalıyım?",
  },
  {
    label: "Yarım kalan projeler",
    subject: "Başladığım işlerin sonunu getiremiyorum",
    specialist: "architect" as const,
    body: "Selamlar,\n\nMasamın üzerinde onlarca fikir, yarım kalmış defter ve açılmamış dosya var. Başlangıçta büyük bir şevkle başlıyorum ama üçüncü günde düzenim bozuluyor. Bunu sürdürebilir bir sisteme nasıl dönüştürebilirim?",
  },
];
