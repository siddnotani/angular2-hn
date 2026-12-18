export type FeedCategory = 'news' | 'newest' | 'show' | 'ask' | 'jobs';

export type FeedType = 'poll' | 'story' | 'job' | 'link' | 'ask';

export type ThemeName = 'default' | 'night' | 'amoledblack';

export interface Comment {
  id: number;
  level: number;
  user: string;
  time: number;
  time_ago: string;
  content: string;
  deleted?: boolean;
  comments: Comment[];
}

export interface PollResult {
  points: number;
  content: string;
}

export interface Story {
  id: number;
  title: string;
  points: number | null;
  user: string | null;
  time: number;
  time_ago: string;
  type: FeedType;
  url: string;
  domain?: string;
  content?: string;
  text?: string;
  comments: Comment[];
  comments_count: number;
  poll?: PollResult[];
  poll_votes_count?: number;
  deleted?: boolean;
  dead?: boolean;
}

export interface User {
  id: string;
  created_time?: number;
  created: string;
  karma: number;
  avg?: number;
  about?: string;
}

export interface Settings {
  showSettings: boolean;
  openLinkInNewTab: boolean;
  theme: ThemeName;
  titleFontSize: string;
  listSpacing: string;
}
