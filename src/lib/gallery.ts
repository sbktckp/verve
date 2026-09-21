export type GalleryPhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  label: string;
  /** CSS object-position used when the photo is cropped into a print */
  focus: string;
};

// Web-sized copies of the Verve Turf Social shots live in /public/gallery.
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { id: "0335", src: "/gallery/0335.webp", width: 1800, height: 1200, label: "The whole pack", focus: "50% 55%" },
  { id: "0337", src: "/gallery/0337.webp", width: 1013, height: 1800, label: "Barefoot ball", focus: "50% 55%" },
  { id: "0338", src: "/gallery/0338.webp", width: 1800, height: 1200, label: "Game on", focus: "50% 50%" },
  { id: "0340", src: "/gallery/0340.webp", width: 1013, height: 1800, label: "Shoulder to shoulder", focus: "50% 55%" },
  { id: "0341", src: "/gallery/0341.webp", width: 1012, height: 1800, label: "Locked in", focus: "50% 60%" },
  { id: "0342", src: "/gallery/0342.webp", width: 1012, height: 1800, label: "Two wheels", focus: "50% 60%" },
  { id: "0345", src: "/gallery/0345.webp", width: 1200, height: 1800, label: "Big touch", focus: "50% 65%" },
  { id: "0346", src: "/gallery/0346.webp", width: 1350, height: 1800, label: "Squad goals", focus: "50% 70%" },
  { id: "0347", src: "/gallery/0347.webp", width: 1350, height: 1800, label: "Full-time pose", focus: "50% 60%" },
];
