import NextLink from "next/link";
import type { Button, Link as WpLink } from "@/lib/types";
import { hasLink } from "@/lib/format";

type Props = {
  href: string;
  target?: string;
  children: React.ReactNode;
} & Omit<React.ComponentProps<"a">, "href">;

/** Internal pages use fast navigation, everything else is a normal link. */
export function Link({ href, target, children, ...rest }: Props) {
  const newTab = target === "_blank";
  const extra = newTab ? { target, rel: "noopener" } : {};
  return href.startsWith("/") ? (
    <NextLink href={href} {...extra} {...rest}>
      {children}
    </NextLink>
  ) : (
    <a href={href} {...extra} {...rest}>
      {children}
    </a>
  );
}

/** Thin arrow. It slides a little when the link around it (class "group") is hovered. */
export function Arrow({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 transition-transform duration-500 ease-soft group-hover:translate-x-1.5 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M3 12h18M14.5 5.5 21 12l-6.5 6.5" />
    </svg>
  );
}

const textLink =
  "group inline-flex min-h-11 items-center gap-4 border-b border-current py-2 leading-snug font-medium transition-colors duration-300 hover:text-accent";

export function MoreLink({
  link,
  className = "",
}: {
  link?: WpLink | "";
  className?: string;
}) {
  if (!hasLink(link)) return null;
  return (
    <Link
      href={link.url}
      target={link.target}
      className={`${textLink} ${className}`}
    >
      {link.title}
      <Arrow />
    </Link>
  );
}

export const solidButton =
  "inline-flex min-h-12 items-center justify-center bg-fg px-7 py-3 leading-tight font-medium text-bg transition-opacity duration-300 hover:opacity-80";

export function Buttons({
  items,
  className = "",
}: {
  items: Button[] | false | undefined;
  className?: string;
}) {
  const valid = (items || []).filter((b) => hasLink(b.link));
  if (!valid.length) return null;
  return (
    <div className={`flex flex-wrap items-center gap-x-8 gap-y-4 ${className}`}>
      {valid.map(({ link, estilo }) =>
        !hasLink(link) ? null : estilo === "cheio" ? (
          <Link
            key={link.url + link.title}
            href={link.url}
            target={link.target}
            className={solidButton}
          >
            {link.title}
          </Link>
        ) : (
          <MoreLink key={link.url + link.title} link={link} />
        ),
      )}
    </div>
  );
}
