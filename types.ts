
export interface MemeTemplate {
  id: string;
  name: string;
  url: string;
}

export interface MemeState {
  imageUrl: string | null;
  topText: string;
  bottomText: string;
  fontSize: number;
  textColor: string;
}

export interface SuggestedCaption {
  top: string;
  bottom: string;
}
