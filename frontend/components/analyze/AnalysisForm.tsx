'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { repoUrlSchema, type RepoUrlFormValues } from '@/validations/analyze.schema';
import { useAnalysis } from '@/hooks/useAnalysis';

export default function AnalysisForm() {
  const { submitRepo } = useAnalysis();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<RepoUrlFormValues>({ resolver: zodResolver(repoUrlSchema) });

  const onSubmit = async (values: RepoUrlFormValues) => {
    await submitRepo(values.repoUrl);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">GitHub Repository URL</label>
        <input
          {...register('repoUrl')}
          placeholder="https://github.com/owner/repo"
          className="w-full px-4 py-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {errors.repoUrl && (
          <p className="text-xs text-destructive mt-1">{errors.repoUrl.message}</p>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        {['facebook/react', 'vercel/next.js', 'microsoft/vscode'].map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setValue('repoUrl', `https://github.com/${example}`)}
            className="px-3 py-1 text-xs rounded-full border border-border hover:bg-muted transition"
          >
            {example}
          </button>
        ))}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-60"
      >
        {isSubmitting ? 'Submitting…' : '🧬 Analyze Repository'}
      </button>
    </form>
  );
}
