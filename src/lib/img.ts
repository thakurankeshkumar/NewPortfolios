export interface MediaItem {
  id: string;
  url: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
  alt: string;
  caption: string;
  folder: string;
  usedIn: string[];
}
export const optimize = (
  url: string,
  w: number
) => url.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`);
