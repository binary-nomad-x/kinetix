/** A file in the mock media library. */
export interface MediaItem {
  id: string;
  url: string;
  filename: string;
  alt: string;
  size: number;
  mime: string;
  uploaded_by: string;
  created_at: string;
}
