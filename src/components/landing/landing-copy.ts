import type { Bill, Lang } from "@/lib/types";

// The Cebuano, Ilocano, Hiligaynon, Waray, and Bikol strings need a check by a native speaker before launch.

type Step = Bill["status_step"];
type JasperKey = "J" | "A" | "S" | "P" | "E" | "R";

export type LandingCopy = {
  hero: { bills: string; title: string; body: string; note: string; compare: string };
  demo: {
    label: string;
    tag: string;
    voice: string;
    question: (billNo: string) => string;
    // The first sentence of the HB 1920 penalty field (P), for languages the data does not carry.
    hb1920Answer?: string;
    source: string;
    replay: string;
    caption: string;
  };
  video: { title: string; body: string; label: string };
  voice: {
    kicker: string;
    title: string;
    body: string;
    // Text around the Read aloud button label, which comes from the shared app copy.
    fallback: [string, string];
    languages: string;
    // The picker label comes from the shared Masthead copy, so the sentence names the control the reader sees.
    languagesNote: (picker: string) => string;
  };
  jasper: { title: string; body: string; items: Record<JasperKey, { name: string; text: string }> };
  sources: {
    kicker: string;
    title: string;
    body: string;
    notStatedLead: string;
    notStated: string;
    examples: string;
    open: string;
    parts: { P: string; E: string };
  };
  compare: {
    kicker: string;
    title: string;
    body: string;
    steps: string;
    step: Record<Step, { label: string; note: string }>;
    inData: (count: number) => string;
  };
  bills: { title: string; chamber: { House: string; Senate: string } };
  closing: { title: string; body: string };
  footer: string;
};

export const LANDING: Record<Lang, LandingCopy> = {
  fil: {
    hero: {
      bills: "panukala sa AI",
      title: "Pinalilitaw ang laman ng mga batas sa AI.",
      body: "Basahin ang mga panukalang batas sa AI nang malinaw. JASPER ang ayos: saklaw, may-akda, klaseng AI, parusa, tagapagpatupad, at karapatan.",
      note: "Panukala pa lang ang mga ito. Hindi pa batas. Hindi ito legal advice.",
      compare: "Ihambing ang mga panukala",
    },
    demo: {
      label: "Halimbawa ng tanong at sagot",
      tag: "Halimbawa",
      voice: "Boses",
      question: (billNo) => `Ano ang parusa sa ${billNo}?`,
      source: "Pinagmulan",
      replay: "Ulitin ang halimbawa",
      caption: "Ang sagot ay mula sa teksto ng panukala, may seksyon at link sa opisyal na PDF.",
    },
    video: {
      title: "Panoorin ang demo",
      body: "Isang maikling pagpapakilala sa Palitaw. May English captions.",
      label: "Demo ng Palitaw",
    },
    voice: {
      kicker: "Boses",
      title: "Magtanong sa pagsasalita. Sasagot din sa boses.",
      body: "Pindutin ang mikropono at itanong ang gusto mong malaman tungkol sa isang panukala. Babasahin ni Palitaw ang sagot gamit ang Grok voice.",
      fallback: ["Kung hindi gumana ang boses, i-type ang tanong at gamitin ang ", "."],
      languages: "Mga wikang naiintindihan",
      languagesNote: (picker) => `Pitong wika ang nasa pagpipiliang ${picker}. Puwede ring magtanong sa Taglish.`,
    },
    jasper: {
      title: "Iisang ayos sa bawat panukala.",
      body: "Bawat panukala ay binabasa sa parehong anim na bahagi, para madaling ihambing.",
      items: {
        J: { name: "Jurisdiction", text: "Sino at saan ang sakop ng panukala." },
        A: { name: "Author at aim", text: "Sino ang may-akda at ano ang layunin." },
        S: { name: "Scope", text: "Anong mga klase ng AI ang binabanggit ng panukala." },
        P: { name: "Penalty", text: "Ang parusa." },
        E: { name: "Enforcer", text: "Ang ahensiyang magpapatupad nito." },
        R: {
          name: "Obligations at rights",
          text: "Ano ang dapat gawin ng mga developer at deployer, at ano ang puwedeng hingin ng isang tao.",
        },
      },
    },
    sources: {
      kicker: "Pinagmulan",
      title: "Bawat sagot, may panukala at seksyon.",
      body: "Sinasabi ng bawat sagot kung aling panukala at aling seksyon ang pinagmulan. May link ito sa opisyal na teksto: ang PDF ng Kamara sa docs.congress.hrep.online at ng Senado sa senate.gov.ph.",
      notStatedLead: "Kapag wala sa teksto, ang sagot ay ",
      notStated: "Hindi binanggit sa panukala.",
      examples: "Halimbawa mula sa datos",
      open: "Buksan ang opisyal na PDF",
      parts: { P: "Parusa", E: "Tagapagpatupad" },
    },
    compare: {
      kicker: "Ihambing",
      title: "Lahat ng panukala, magkakatabi.",
      body: "Sa isang talaan, makikita ang JASPER ng bawat panukala nang sabay. Sa pahina ng bawat panukala, makikita kung nasaan na ito sa proseso.",
      steps: "Mga hakbang ng isang panukala",
      step: {
        isinampa: { label: "Isinampa", note: "Naihain na ang panukala." },
        komite: { label: "Komite", note: "Pinag-aaralan sa komite." },
        plenaryo: { label: "Plenaryo", note: "Pinagdedebatehan sa plenaryo." },
        senado: { label: "Senado", note: "Dinidinig sa Senado." },
        batas: { label: "Batas", note: "Naging batas na." },
      },
      inData: (count) => `${count} sa datos`,
    },
    bills: { title: "Ang mga panukalang nasa Palitaw.", chamber: { House: "Kamara", Senate: "Senado" } },
    closing: { title: "May tanong sa isang panukala?", body: "Itanong kay Palitaw sa chat o sa boses." },
    footer:
      "Ang teksto ng mga panukala ay mula sa Kamara at Senado, at ang metadata ay mula sa BetterGov.PH open-congress-data. Sinusunod ng kulay at titik ang BETTERGOV.PH design guide.",
  },

  en: {
    hero: {
      bills: "AI bills",
      title: "The text of the AI bills, brought to the surface.",
      body: "Read the pending AI bills in plain language. JASPER is the order: coverage, author, kind of AI, penalty, enforcer, and your rights.",
      note: "These are still bills. They are not law yet. This is not legal advice.",
      compare: "Compare the bills",
    },
    demo: {
      label: "Sample question and answer",
      tag: "Sample",
      voice: "Voice",
      question: (billNo) => `What is the penalty in ${billNo}?`,
      source: "Source",
      replay: "Replay the sample",
      caption: "The answer comes from the bill text, with the section and a link to the official PDF.",
    },
    video: {
      title: "Watch the demo",
      body: "A short introduction to Palitaw, with English captions.",
      label: "Palitaw demo",
    },
    voice: {
      kicker: "Voice",
      title: "Ask out loud. Palitaw answers out loud too.",
      body: "Press the microphone and ask what you want to know about a bill. Palitaw reads the answer back with the Grok voice.",
      fallback: ["If voice does not work, type the question and use ", "."],
      languages: "Languages it understands",
      languagesNote: (picker) => `The ${picker} picker has seven languages. You can also ask in Taglish.`,
    },
    jasper: {
      title: "One order for every bill.",
      body: "Every bill is read in the same six parts, so bills are easy to compare.",
      items: {
        J: { name: "Jurisdiction", text: "Who and where the bill covers." },
        A: { name: "Author and aim", text: "Who wrote the bill and what it is for." },
        S: { name: "Scope", text: "Which kinds of AI the bill names." },
        P: { name: "Penalty", text: "The penalty." },
        E: { name: "Enforcer", text: "The body that would enforce it." },
        R: { name: "Obligations and rights", text: "What developers and deployers must do, and what a person can claim." },
      },
    },
    sources: {
      kicker: "Sources",
      title: "Every answer names the bill and section.",
      body: "Every answer says which bill and which section it came from. It links to the official text: the House PDF on docs.congress.hrep.online and the Senate PDF on senate.gov.ph.",
      notStatedLead: "When the text does not say, the answer is ",
      notStated: "The bill does not mention it.",
      examples: "Examples from the data",
      open: "Open the official PDF",
      parts: { P: "Penalty", E: "Enforcer" },
    },
    compare: {
      kicker: "Compare",
      title: "All the bills, side by side.",
      body: "One table shows the JASPER of every bill at once. Each bill's page shows where it is in the process.",
      steps: "The steps of a bill",
      step: {
        isinampa: { label: "Filed", note: "The bill has been filed." },
        komite: { label: "Committee", note: "Under study in committee." },
        plenaryo: { label: "Plenary", note: "Debated on the floor." },
        senado: { label: "Senate", note: "Heard in the Senate." },
        batas: { label: "Law", note: "It became law." },
      },
      inData: (count) => `${count} in the data`,
    },
    bills: { title: "The bills in Palitaw.", chamber: { House: "House", Senate: "Senate" } },
    closing: { title: "Have a question about a bill?", body: "Ask Palitaw by chat or by voice." },
    footer:
      "Bill text from the House and Senate, with metadata from BetterGov.PH open-congress-data. Colors and type follow the BETTERGOV.PH design guide.",
  },

  ceb: {
    hero: {
      bills: "balaodnon sa AI",
      title: "Gipagawas ang sulod sa mga balaodnon sa AI.",
      body: "Basaha ang mga balaodnon sa AI sa klaro nga pinulongan. JASPER ang han-ay: sakop, tagsulat, klase sa AI, silot, tigpatuman, ug katungod.",
      note: "Balaodnon pa kini. Dili pa balaod. Dili kini legal advice.",
      compare: "Ikumpara ang mga balaodnon",
    },
    demo: {
      label: "Pananglitan sa pangutana ug tubag",
      tag: "Pananglitan",
      voice: "Tingog",
      question: (billNo) => `Unsa ang silot sa ${billNo}?`,
      hb1920Answer:
        "Ang tinuyo nga paglapas sa gidili nga paggamit adunay silot nga pagkabilanggo nga dili moubos sa unom ka bulan ug dili molapas sa unom ka tuig.",
      source: "Gigikanan",
      replay: "Usba ang pananglitan",
      caption: "Ang tubag gikan sa teksto sa balaodnon, uban ang seksyon ug link sa opisyal nga PDF.",
    },
    video: {
      title: "Tan-awa ang demo",
      body: "Mubo nga pagpaila sa Palitaw. Adunay English captions.",
      label: "Demo sa Palitaw",
    },
    voice: {
      kicker: "Tingog",
      title: "Pangutana pinaagi sa pagsulti. Motubag usab kini sa tingog.",
      body: "Pinduta ang mikropono ug pangutan-a ang gusto nimong mahibal-an bahin sa usa ka balaodnon. Basahon ni Palitaw ang tubag gamit ang Grok voice.",
      fallback: ["Kung dili mugana ang tingog, i-type ang pangutana ug gamita ang ", "."],
      languages: "Mga pinulongan nga masabtan",
      languagesNote: (picker) => `Pito ka pinulongan ang anaa sa pilianan sa ${picker}. Mahimo usab mangutana sa Taglish.`,
    },
    jasper: {
      title: "Usa ra ka han-ay sa matag balaodnon.",
      body: "Ang matag balaodnon gibasa sa samang unom ka bahin, aron sayon ikumpara.",
      items: {
        J: { name: "Sakop", text: "Kinsa ug asa ang sakop sa balaodnon." },
        A: { name: "Tagsulat ug tumong", text: "Kinsa ang tagsulat ug unsa ang tumong." },
        S: { name: "Klase sa AI", text: "Unsang mga klase sa AI ang gihisgutan sa balaodnon." },
        P: { name: "Silot", text: "Ang silot." },
        E: { name: "Tigpatuman", text: "Ang ahensya nga mopatuman niini." },
        R: {
          name: "Obligasyon ug katungod",
          text: "Unsa ang kinahanglan buhaton sa mga developer ug deployer, ug unsa ang mahimong pangayoon sa usa ka tawo.",
        },
      },
    },
    sources: {
      kicker: "Gigikanan",
      title: "Matag tubag, adunay balaodnon ug seksyon.",
      body: "Gisulti sa matag tubag kung asang balaodnon ug asang seksyon kini gikan. Adunay link sa opisyal nga teksto: ang PDF sa Kamara sa docs.congress.hrep.online ug sa Senado sa senate.gov.ph.",
      notStatedLead: "Kung wala sa teksto, ang tubag mao ang ",
      notStated: "Wala gihisgoti sa balaodnon.",
      examples: "Pananglitan gikan sa datos",
      open: "Ablihi ang opisyal nga PDF",
      parts: { P: "Silot", E: "Tigpatuman" },
    },
    compare: {
      kicker: "Ikumpara",
      title: "Tanang balaodnon, magkatupad.",
      body: "Sa usa ka talaan, makita dungan ang JASPER sa matag balaodnon. Sa panid sa matag balaodnon, makita kung hain na kini sa proseso.",
      steps: "Mga lakang sa usa ka balaodnon",
      step: {
        isinampa: { label: "Gisang-at", note: "Naisang-at na ang balaodnon." },
        komite: { label: "Komite", note: "Gitun-an sa komite." },
        plenaryo: { label: "Plenaryo", note: "Gidebatehan sa plenaryo." },
        senado: { label: "Senado", note: "Gidungog sa Senado." },
        batas: { label: "Balaod", note: "Nahimo na nga balaod." },
      },
      inData: (count) => `${count} sa datos`,
    },
    bills: { title: "Ang mga balaodnon nga anaa sa Palitaw.", chamber: { House: "Kamara", Senate: "Senado" } },
    closing: {
      title: "Naa kay pangutana bahin sa usa ka balaodnon?",
      body: "Pangutan-a si Palitaw pinaagi sa chat o tingog.",
    },
    footer:
      "Ang teksto sa mga balaodnon gikan sa Kamara ug Senado, ug ang metadata gikan sa BetterGov.PH open-congress-data. Ang kolor ug letra nagsunod sa BETTERGOV.PH design guide.",
  },

  ilo: {
    hero: {
      bills: "panukala maipapan iti AI",
      title: "Maiparangarang ti linaon dagiti panukala maipapan iti AI.",
      body: "Basaen dagiti panukala ti AI iti nalaka a panagsao. JASPER ti urnos: saklaw, autor, kita ti AI, dusa, mangipatungpal, ken karbengam.",
      note: "Panukala pay laeng dagitoy. Saan pay a linteg. Saan a legal advice.",
      compare: "Pagdiligen dagiti panukala",
    },
    demo: {
      label: "Pagarigan ti saludsod ken sungbat",
      tag: "Pagarigan",
      voice: "Timek",
      question: (billNo) => `Ania ti dusa iti ${billNo}?`,
      hb1920Answer:
        "Ti inggagara a panaglabsing iti maiparit a panagusar ket madusa iti pannakaibalud a saan a basbassit ngem innem a bulan ken saan a ad-adu ngem innem a tawen.",
      source: "Nagtaudan",
      replay: "Ulitem ti pagarigan",
      caption: "Ti sungbat ket naggapu iti teksto ti panukala, addaan iti seksion ken link iti opisial a PDF.",
    },
    video: {
      title: "Buyaen ti demo",
      body: "Ababa a pannakaipakaammo ti Palitaw. Adda English captions.",
      label: "Demo ti Palitaw",
    },
    voice: {
      kicker: "Timek",
      title: "Agsaludsodka babaen ti panagsao. Sumungbat met babaen ti timek.",
      body: "Pinduten ti mikropono ket isaludsodmo ti kayatmo nga ammuen maipapan iti maysa a panukala. Basaen ni Palitaw ti sungbat babaen ti Grok voice.",
      fallback: ["No saan nga agandar ti timek, i-type ti saludsod ket usarem ti ", "."],
      languages: "Dagiti pagsasao a maawatan",
      languagesNote: (picker) => `Pito a pagsasao ti adda iti pagpilian ti ${picker}. Mabalin met ti agsaludsod iti Taglish.`,
    },
    jasper: {
      title: "Maymaysa nga urnos iti tunggal panukala.",
      body: "Tunggal panukala ket mabasa iti isu met laeng nga innem a paset, tapno nalaka a pagdiligen.",
      items: {
        J: { name: "Saklaw", text: "Siasino ken sadino ti sakupen ti panukala." },
        A: { name: "Autor ken panggep", text: "Siasino ti autor ken ania ti panggep." },
        S: { name: "Kita ti AI", text: "Ania dagiti kita ti AI a nadakamat iti panukala." },
        P: { name: "Dusa", text: "Ti dusa." },
        E: { name: "Mangipatungpal", text: "Ti ahensia a mangipatungpal iti daytoy." },
        R: {
          name: "Obligasion ken karbengan",
          text: "Ania ti masapul nga aramiden dagiti developer ken deployer, ken ania ti mabalin a dawaten ti maysa a tao.",
        },
      },
    },
    sources: {
      kicker: "Nagtaudan",
      title: "Tunggal sungbat, addaan iti panukala ken seksion.",
      body: "Ibaga ti tunggal sungbat no ania a panukala ken ania a seksion ti naggapuanna. Adda link iti opisial a teksto: ti PDF ti Kamara iti docs.congress.hrep.online ken ti Senado iti senate.gov.ph.",
      notStatedLead: "No awan iti teksto, ti sungbat ket ",
      notStated: "Saan a nadakamat iti panukala.",
      examples: "Pagarigan manipud iti datos",
      open: "Lukatan ti opisial a PDF",
      parts: { P: "Dusa", E: "Mangipatungpal" },
    },
    compare: {
      kicker: "Pagdiligen",
      title: "Amin a panukala, agaabay.",
      body: "Iti maysa a tabla, makita a sangsangkamaysa ti JASPER ti tunggal panukala. Iti panid ti tunggal panukala, makita no sadino ti yanna iti proseso.",
      steps: "Dagiti addang ti maysa a panukala",
      step: {
        isinampa: { label: "Naiyawat", note: "Naiyawaten ti panukala." },
        komite: { label: "Komite", note: "Ad-adalen iti komite." },
        plenaryo: { label: "Plenaryo", note: "Pagdedebatean iti plenaryo." },
        senado: { label: "Senado", note: "Dengdengngen iti Senado." },
        batas: { label: "Linteg", note: "Nagbalinen a linteg." },
      },
      inData: (count) => `${count} iti datos`,
    },
    bills: { title: "Dagiti panukala nga adda iti Palitaw.", chamber: { House: "Kamara", Senate: "Senado" } },
    closing: {
      title: "Adda kadi saludsodmo maipapan iti maysa a panukala?",
      body: "Saludsodem ken Palitaw babaen ti chat wenno timek.",
    },
    footer:
      "Ti teksto dagiti panukala ket naggapu iti Kamara ken Senado, ken ti metadata ket naggapu iti BetterGov.PH open-congress-data. Ti kolor ken letra ket sumurot iti BETTERGOV.PH design guide.",
  },

  hil: {
    hero: {
      bills: "panukala sa AI",
      title: "Ginapagwa ang sulod sang mga panukala sa AI.",
      body: "Basaha ang mga panukala sa AI sa mahapos nga pulong. JASPER ang han-ay: sakop, tagsulat, klase sang AI, silot, magapatuman, kag kinamatarung.",
      note: "Panukala pa ini. Wala pa ini balaod. Indi ini legal advice.",
      compare: "Ikumparar ang mga panukala",
    },
    demo: {
      label: "Halimbawa sang pamangkot kag sabat",
      tag: "Halimbawa",
      voice: "Tingog",
      question: (billNo) => `Ano ang silot sa ${billNo}?`,
      hb1920Answer:
        "Ang tinuyo nga paglapas sa ginadumili nga paggamit may silot nga pagkabilanggo nga indi kubos sa anom ka bulan kag indi sobra sa anom ka tuig.",
      source: "Ginhalinan",
      replay: "Liwata ang halimbawa",
      caption: "Ang sabat halin sa teksto sang panukala, may seksyon kag link sa opisyal nga PDF.",
    },
    video: {
      title: "Tan-awa ang demo",
      body: "Malip-ot nga pagpakilala sa Palitaw. May English captions.",
      label: "Demo sang Palitaw",
    },
    voice: {
      kicker: "Tingog",
      title: "Mamangkot paagi sa paghambal. Magasabat man ini sa tingog.",
      body: "Pinduta ang mikropono kag pamangkota ang gusto mo mahibaluan parte sa isa ka panukala. Basahon ni Palitaw ang sabat gamit ang Grok voice.",
      fallback: ["Kon indi mag-obra ang tingog, i-type ang pamangkot kag gamita ang ", "."],
      languages: "Mga lenggwahe nga naintiendihan",
      languagesNote: (picker) => `Pito ka lenggwahe ang yara sa pilian sang ${picker}. Puede man mamangkot sa Taglish.`,
    },
    jasper: {
      title: "Isa lang ka han-ay sa kada panukala.",
      body: "Ang kada panukala ginabasa sa pareho nga anom ka bahin, agod mahapos ikumparar.",
      items: {
        J: { name: "Sakop", text: "Sin-o kag diin ang sakop sang panukala." },
        A: { name: "Tagsulat kag tuyo", text: "Sin-o ang tagsulat kag ano ang tuyo." },
        S: { name: "Klase sang AI", text: "Ano nga mga klase sang AI ang ginasambit sang panukala." },
        P: { name: "Silot", text: "Ang silot." },
        E: { name: "Magapatuman", text: "Ang ahensya nga magapatuman sini." },
        R: {
          name: "Obligasyon kag kinamatarung",
          text: "Ano ang dapat himuon sang mga developer kag deployer, kag ano ang mahimo pangayuon sang isa ka tawo.",
        },
      },
    },
    sources: {
      kicker: "Ginhalinan",
      title: "Kada sabat, may panukala kag seksyon.",
      body: "Ginasiling sang kada sabat kon diin nga panukala kag diin nga seksyon ini naghalin. May link ini sa opisyal nga teksto: ang PDF sang Kamara sa docs.congress.hrep.online kag sang Senado sa senate.gov.ph.",
      notStatedLead: "Kon wala sa teksto, ang sabat amo ang ",
      notStated: "Wala ginsambit sa panukala.",
      examples: "Halimbawa halin sa datos",
      open: "Abrihi ang opisyal nga PDF",
      parts: { P: "Silot", E: "Magapatuman" },
    },
    compare: {
      kicker: "Ikumparar",
      title: "Tanan nga panukala, tupad-tupad.",
      body: "Sa isa ka talaan, makita sing dungan ang JASPER sang kada panukala. Sa pahina sang kada panukala, makita kon diin na ini sa proseso.",
      steps: "Mga tikang sang isa ka panukala",
      step: {
        isinampa: { label: "Ginpasaka", note: "Ginpasaka na ang panukala." },
        komite: { label: "Komite", note: "Ginatun-an sa komite." },
        plenaryo: { label: "Plenaryo", note: "Ginadebatehan sa plenaryo." },
        senado: { label: "Senado", note: "Ginapamatian sa Senado." },
        batas: { label: "Balaod", note: "Nangin balaod na." },
      },
      inData: (count) => `${count} sa datos`,
    },
    bills: { title: "Ang mga panukala nga yara sa Palitaw.", chamber: { House: "Kamara", Senate: "Senado" } },
    closing: {
      title: "May pamangkot ka parte sa isa ka panukala?",
      body: "Pamangkota si Palitaw paagi sa chat ukon tingog.",
    },
    footer:
      "Ang teksto sang mga panukala halin sa Kamara kag Senado, kag ang metadata halin sa BetterGov.PH open-congress-data. Ang kolor kag letra nagasunod sa BETTERGOV.PH design guide.",
  },

  war: {
    hero: {
      bills: "panukala ha AI",
      title: "Ginpaguwas an sulod han mga panukala ha AI.",
      body: "Basaha an mga panukala ha AI ha klaro nga pulong. JASPER an han-ay: sakop, tagsurat, klase han AI, silot, magpapatuman, ngan katungod.",
      note: "Panukala pa la ini. Diri pa balaod. Diri ini legal advice.",
      compare: "Igkumpara an mga panukala",
    },
    demo: {
      label: "Pananglitan han pakiana ngan baton",
      tag: "Pananglitan",
      voice: "Tingog",
      question: (billNo) => `Ano an silot ha ${billNo}?`,
      hb1920Answer:
        "An tinuyo nga paglapas ha ginpapanginano nga paggamit mayda silot nga pagkapriso nga diri kubos ha unom ka bulan ngan diri labaw ha unom ka tuig.",
      source: "Tinikangan",
      replay: "Utroha an pananglitan",
      caption: "An baton tikang ha teksto han panukala, mayda seksyon ngan link ha opisyal nga PDF.",
    },
    video: {
      title: "Kitaa an demo",
      body: "Halipot nga pagpakilala ha Palitaw. Mayda English captions.",
      label: "Demo han Palitaw",
    },
    voice: {
      kicker: "Tingog",
      title: "Pakiana pinaagi han pagyakan. Mabaton liwat ini ha tingog.",
      body: "Pinduta an mikropono ngan pakianhi an karuyag mo mahibaroan mahitungod ha usa nga panukala. Babasahon ni Palitaw an baton gamit an Grok voice.",
      fallback: ["Kun diri gumana an tingog, i-type an pakiana ngan gamita an ", "."],
      languages: "Mga yinaknan nga nasasabtan",
      languagesNote: (picker) => `Pito nga yinaknan an aada ha pilianan han ${picker}. Puydi liwat magpakiana ha Taglish.`,
    },
    jasper: {
      title: "Usa la nga han-ay ha kada panukala.",
      body: "An kada panukala ginbabasa ha pareho nga unom nga bahin, basi masayon igkumpara.",
      items: {
        J: { name: "Sakop", text: "Hin-o ngan diin an sakop han panukala." },
        A: { name: "Tagsurat ngan katuyoan", text: "Hin-o an tagsurat ngan ano an katuyoan." },
        S: { name: "Klase han AI", text: "Ano nga mga klase han AI an ginhihisgotan han panukala." },
        P: { name: "Silot", text: "An silot." },
        E: { name: "Magpapatuman", text: "An ahensya nga magpapatuman hini." },
        R: {
          name: "Obligasyon ngan katungod",
          text: "Ano an sadang buhaton han mga developer ngan deployer, ngan ano an mahimo pangayoon han usa nga tawo.",
        },
      },
    },
    sources: {
      kicker: "Tinikangan",
      title: "Kada baton, mayda panukala ngan seksyon.",
      body: "Ginsisiring han kada baton kun hain nga panukala ngan hain nga seksyon ini tikang. Mayda ini link ha opisyal nga teksto: an PDF han Kamara ha docs.congress.hrep.online ngan han Senado ha senate.gov.ph.",
      notStatedLead: "Kun waray ha teksto, an baton amo an ",
      notStated: "Waray hisgoti ha panukala.",
      examples: "Pananglitan tikang ha datos",
      open: "Abrihi an opisyal nga PDF",
      parts: { P: "Silot", E: "Magpapatuman" },
    },
    compare: {
      kicker: "Igkumpara",
      title: "Ngatanan nga panukala, magkatapad.",
      body: "Ha usa nga talaan, makikita an JASPER han kada panukala ha usa nga higayon. Ha pahina han kada panukala, makikita kun hain na ini ha proseso.",
      steps: "Mga lakang han usa nga panukala",
      step: {
        isinampa: { label: "Iginpasaka", note: "Iginpasaka na an panukala." },
        komite: { label: "Komite", note: "Ginsusuri ha komite." },
        plenaryo: { label: "Plenaryo", note: "Gindedebatehan ha plenaryo." },
        senado: { label: "Senado", note: "Ginpapamatian ha Senado." },
        batas: { label: "Balaod", note: "Nagin balaod na." },
      },
      inData: (count) => `${count} ha datos`,
    },
    bills: { title: "An mga panukala nga aada ha Palitaw.", chamber: { House: "Kamara", Senate: "Senado" } },
    closing: {
      title: "Mayda ka pakiana mahitungod ha usa nga panukala?",
      body: "Pakianhi hi Palitaw pinaagi han chat o tingog.",
    },
    footer:
      "An teksto han mga panukala tikang ha Kamara ngan Senado, ngan an metadata tikang ha BetterGov.PH open-congress-data. An kolor ngan letra nasunod ha BETTERGOV.PH design guide.",
  },

  bik: {
    hero: {
      bills: "panukala sa AI",
      title: "Piglulukdo an laog kan mga panukala sa AI.",
      body: "Basahon an mga panukala sa AI sa malinaw na tataramon. JASPER an ayos: sakop, kagsurat, klase nin AI, padusa, magpapatupad, asin karapatan.",
      note: "Panukala pa ini. Bakong ley pa. Bakong legal advice ini.",
      compare: "Ikumparar an mga panukala",
    },
    demo: {
      label: "Halimbawa nin hapot asin simbag",
      tag: "Halimbawa",
      voice: "Boses",
      question: (billNo) => `Ano an padusa sa ${billNo}?`,
      hb1920Answer:
        "An tinuyong paglapas sa ipinagbabawal na paggamit may padusang pagkabilanggo na bakong kulang sa anom na bulan asin bakong lampas sa anom na taon.",
      source: "Pinaghalian",
      replay: "Ulitón an halimbawa",
      caption: "An simbag hali sa teksto kan panukala, may seksyon asin link sa opisyal na PDF.",
    },
    video: {
      title: "Panoodon an demo",
      body: "Halipot na pagpakilala sa Palitaw. May English captions.",
      label: "Demo kan Palitaw",
    },
    voice: {
      kicker: "Boses",
      title: "Maghapot paagi sa pagtaram. Masimbag man ini sa boses.",
      body: "Pindota an mikropono asin ihapot an gusto mong maaraman manongod sa sarong panukala. Babasahon ni Palitaw an simbag gamit an Grok voice.",
      fallback: ["Kun dai mag-andar an boses, i-type an hapot asin gamiton an ", "."],
      languages: "Mga tataramon na naiintindihan",
      languagesNote: (picker) => `Pitong tataramon an yaon sa pagpipilian na ${picker}. Puwede man maghapot sa Taglish.`,
    },
    jasper: {
      title: "Saro sanang ayos sa lambang panukala.",
      body: "An lambang panukala binabasa sa parehong anom na kabtang, tanganing madaling ikumparar.",
      items: {
        J: { name: "Sakop", text: "Siisay asin saen an sakop kan panukala." },
        A: { name: "Kagsurat asin katuyohan", text: "Siisay an kagsurat asin ano an katuyohan." },
        S: { name: "Klase nin AI", text: "Anong mga klase nin AI an sinasambit kan panukala." },
        P: { name: "Padusa", text: "An padusa." },
        E: { name: "Magpapatupad", text: "An ahensyang mapapatupad kaini." },
        R: {
          name: "Obligasyon asin karapatan",
          text: "Ano an dapat gibohon kan mga developer asin deployer, asin ano an puwedeng hagadon kan sarong tawo.",
        },
      },
    },
    sources: {
      kicker: "Pinaghalian",
      title: "Lambang simbag, may panukala asin seksyon.",
      body: "Sinasabi kan lambang simbag kun arin na panukala asin arin na seksyon an pinaghalian. May link ini sa opisyal na teksto: an PDF kan Kamara sa docs.congress.hrep.online asin kan Senado sa senate.gov.ph.",
      notStatedLead: "Kun mayo sa teksto, an simbag iyo an ",
      notStated: "Dai nasambit sa panukala.",
      examples: "Halimbawa hali sa datos",
      open: "Bukasan an opisyal na PDF",
      parts: { P: "Padusa", E: "Magpapatupad" },
    },
    compare: {
      kicker: "Ikumparar",
      title: "Gabos na panukala, magkatabi.",
      body: "Sa sarong talaan, makikita nin sabay an JASPER kan lambang panukala. Sa pahina kan lambang panukala, makikita kun sain na ini sa proseso.",
      steps: "Mga hakbang kan sarong panukala",
      step: {
        isinampa: { label: "Isinumite", note: "Naisumite na an panukala." },
        komite: { label: "Komite", note: "Inaadalan sa komite." },
        plenaryo: { label: "Plenaryo", note: "Pinagdedebatehan sa plenaryo." },
        senado: { label: "Senado", note: "Dinadangog sa Senado." },
        batas: { label: "Ley", note: "Nagin ley na." },
      },
      inData: (count) => `${count} sa datos`,
    },
    bills: { title: "An mga panukalang yaon sa Palitaw.", chamber: { House: "Kamara", Senate: "Senado" } },
    closing: { title: "May hapot ka manongod sa sarong panukala?", body: "Hapota si Palitaw paagi sa chat o boses." },
    footer:
      "An teksto kan mga panukala hali sa Kamara asin Senado, asin an metadata hali sa BetterGov.PH open-congress-data. An kolor asin letra nagsusunod sa BETTERGOV.PH design guide.",
  },
};
