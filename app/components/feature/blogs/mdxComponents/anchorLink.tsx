export const AnchorLink = ({
  href,
  children,
  className,
  "data-footnote-ref": isFootnoteRef,
  ...rest
}: {
  href: string;
  children: string;
  className?: string;
  "data-footnote-ref": string;
}) => {
  const isFootNoteBackRef = className === "data-footnote-backref";
  return (
    <a
      href={href}
      {...rest}
      className={`text-seal underline decoration-rule-strong underline-offset-4 transition-colors hover:text-ink-strong mx-1 ${
        className ? className : ""
      }`}
      target={isFootNoteBackRef || isFootnoteRef ? undefined : "_blank"}
      rel="noreferrer"
    >
      {children}
    </a>
  );
};
