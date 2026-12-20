export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
}

export interface StorageEntry {
  key: string;
  technology: string;
  purpose: string;
  duration: string;
  personalData: string;
}

export interface LegalContent {
  lastUpdated: string;
  notice: {
    title: string;
    description: string;
    badge: string;
    heading: string;
    sections: readonly LegalSection[];
  };
  privacy: {
    title: string;
    description: string;
    badge: string;
    heading: string;
    intro: string;
    sections: readonly LegalSection[];
  };
  cookies: {
    title: string;
    description: string;
    badge: string;
    heading: string;
    intro: string;
    storageHeading: string;
    storageEntries: readonly StorageEntry[];
    sections: readonly LegalSection[];
  };
}
