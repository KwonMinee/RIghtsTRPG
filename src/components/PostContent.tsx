export default function PostContent({ html }: { html: string }) {
  return (
    <div
      className="prose-post max-w-none text-[15px] text-ink"
      // Content is authored exclusively by logged-in admins through the
      // built-in rich text editor, so we trust it here.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
