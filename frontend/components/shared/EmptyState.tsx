import Link from 'next/link';
import { FolderOpen } from 'lucide-react';

interface Props {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'Get started by analyzing your first repository.',
  actionLabel = 'Analyze a Repo',
  actionHref = '/analyze',
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <FolderOpen className="w-12 h-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs">{description}</p>
      {actionHref && (
        <Link
          href={actionHref}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
