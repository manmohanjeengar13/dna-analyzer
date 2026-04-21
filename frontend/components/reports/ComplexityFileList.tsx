import { FileCode } from 'lucide-react';

interface Props {
  files: string[];
}

export default function ComplexityFileList({ files }: Props) {
  if (files.length === 0) {
    return <p className="text-sm text-muted-foreground">No complex files detected.</p>;
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold mb-3">Top Complex Files</h3>
      {files.map((file, i) => (
        <div key={file} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50 hover:bg-muted transition">
          <span className="text-xs text-muted-foreground w-5 tabular-nums">{i + 1}</span>
          <FileCode className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="text-sm font-mono truncate flex-1">{file}</span>
        </div>
      ))}
    </div>
  );
}
