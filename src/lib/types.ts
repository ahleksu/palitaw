export type JasperField = {
  text_fil: string;
  text_en: string;
  sections: string[];
  body_name?: string;
};

export type Bill = {
  bill_no: string;
  chamber: "House" | "Senate";
  title: string;
  short_title: string;
  authors: string[];
  status: string;
  status_step: "isinampa" | "komite" | "plenaryo" | "senado" | "batas";
  date_filed: string;
  source_url: string;
  plain_summary_fil: string;
  J: JasperField;
  A: JasperField;
  S: JasperField;
  P: JasperField;
  E: JasperField;
  R: {
    obligations_fil: string;
    obligations_en: string;
    citizen_rights_fil: string;
    citizen_rights_en: string;
    sections: string[];
  };
  not_stated: string[];
};

export type Lang = "fil" | "en" | "ceb" | "ilo" | "hil" | "war" | "bik";

export type CardText = {
  summary: string;
  J: string;
  A: string;
  S: string;
  P: string;
  E: string;
  obligations: string;
  rights: string;
  machine: boolean;
};
