export type SpecialistId = "architect" | "psychologist" | "strategist";
export type RequestedSpecialist = "auto" | SpecialistId;
export type EnvelopeState = "processing" | "sealed" | "opened";
export type AppView = "write" | "postoffice" | "team" | "archive";

export interface SpecialistProfile {
  id: SpecialistId;
  name: string;
  roleTitle: string;
  deskLabel: string;
  monogram: string;
  sealColor: string;
  imageUrl: string;
  motto: string;
  bio: string;
  bestFor: string[];
  sampleClosing: string;
}

export interface UserLetterMessage {
  id: string;
  kind: "user";
  authorName: string;
  body: string;
  createdAt: string;
}

export interface TeamReplyMessage {
  id: string;
  kind: "team";
  specialistId: SpecialistId;
  specialistName: string;
  specialistRole: string;
  postmarkLocation: string;
  salutation: string;
  paragraphs: string[];
  actionSteps: string[];
  closing: string;
  signatureTitle: string;
  createdAt: string;
}

export type LetterMessage = UserLetterMessage | TeamReplyMessage;

export interface CorrespondenceThread {
  id: string;
  parcelCode: string;
  subject: string;
  senderName: string;
  requestedSpecialist: RequestedSpecialist;
  assignedSpecialist: SpecialistId;
  envelopeState: EnvelopeState;
  messages: LetterMessage[];
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
}
