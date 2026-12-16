/** Social profile links configured in site settings. */
export interface SocialLinks {
  twitter: string;
  facebook: string;
  instagram: string;
  youtube: string;
  linkedin: string;
  github: string;
}

/** Default SEO metadata applied when a post does not override it. */
export interface SeoDefaults {
  meta_title: string;
  meta_description: string;
  og_image: string;
}

/** Global, site-wide settings. */
export interface SiteSettings {
  site_title: string;
  tagline: string;
  logo_url: string;
  social_links: SocialLinks;
  seo_defaults: SeoDefaults;
  posts_per_page: number;
  comments_enabled: boolean;
}
