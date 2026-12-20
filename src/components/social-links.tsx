// Social profile links as icon buttons, for both footers. The visible content is the icon; the
// network's name is the accessible name (aria-label) and the hover tooltip (title).
import { Facebook, Github, Instagram, Linkedin, Youtube, type LucideProps } from 'lucide-react';

/** X (formerly Twitter) mark, drawn in Lucide's stroke style since Lucide only has the old bird. */
function XLogo({ size = 24, ...props }: LucideProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 4l11.7 16H20L8.3 4H4z" />
      <path d="M4 20l6.8-6.8" />
      <path d="M13.2 10.8L20 4" />
    </svg>
  );
}

export const SOCIALS = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'twitter', label: 'X (Twitter)', Icon: XLogo },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'github', label: 'GitHub', Icon: Github },
] as const;

const webLink = (v: unknown) => (/^https?:\/\//.test(String(v || '')) ? String(v) : '');

/** Icon links for each social profile set in site settings; renders nothing when none are set. */
export function SocialLinks({
  settings,
  className = 'xa-social-links',
}: {
  settings: Record<string, any>;
  className?: string;
}) {
  const links = SOCIALS.filter((s) => webLink(settings[s.key]));
  if (!links.length) return null;
  return (
    <ul className={className} aria-label="Xarmoured on social media">
      {links.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={webLink(settings[key])}
            rel="noopener noreferrer"
            target="_blank"
            aria-label={label}
            title={label}
          >
            <Icon size={18} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
