import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoriesService } from '@/services/complaintsService'
import { ApiClientError } from '@/lib/apiClient'
import { categoryCreateSchema, type CategoryCreateValues } from '@/schemas/forms'
import { Button } from '@/components/ui/Button'
import { ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'

export function AuthoritySettingsPage() {
  const queryClient = useQueryClient()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const { data: categories = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => categoriesService.list(true),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryCreateValues>({
    resolver: zodResolver(categoryCreateSchema),
    defaultValues: { default_priority_weight: 15 },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      categoriesService.update(id, { is_active: isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })

  const onCreate = async (values: CategoryCreateValues) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      await categoriesService.create({
        slug: values.slug,
        name: values.name,
        description: values.description || undefined,
        default_priority_weight: values.default_priority_weight,
      })
      reset({ slug: '', name: '', description: '', default_priority_weight: 15 })
      setSuccessMsg('Category created.')
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to create category.')
    }
  }

  return (
    <div className="space-y-6 max-w-[960px]">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Settings &amp; Complaint Categories</h1>
        <p className="text-sm text-[#667085]">Manage extensible complaint categories and default priority weights.</p>
      </div>

      {successMsg && (
        <div role="status" className="rounded-[12px] border border-[#C5E4D5] bg-[#E9F4EF] p-3.5 text-sm text-[#126B49]">
          {successMsg}
        </div>
      )}
      {errorMsg && <ErrorAlert message={errorMsg} />}

      <form onSubmit={handleSubmit(onCreate)} className="rounded-[16px] border border-[#E7EDF2] bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-[#142B45]">Add New Category</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="cat-slug" className="block text-xs font-semibold text-[#142B45]">Slug</label>
            <input id="cat-slug" type="text" placeholder="e.g. fallen_trees" {...register('slug')} className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm" />
            {errors.slug && <p className="mt-1 text-xs text-[#D94B4B]">{errors.slug.message}</p>}
          </div>
          <div>
            <label htmlFor="cat-name" className="block text-xs font-semibold text-[#142B45]">Display name</label>
            <input id="cat-name" type="text" {...register('name')} className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm" />
            {errors.name && <p className="mt-1 text-xs text-[#D94B4B]">{errors.name.message}</p>}
          </div>
          <div>
            <label htmlFor="cat-weight" className="block text-xs font-semibold text-[#142B45]">Priority weight (1–50)</label>
            <input id="cat-weight" type="number" {...register('default_priority_weight', { valueAsNumber: true })} className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm" />
          </div>
        </div>
        <Button type="submit" isLoading={isSubmitting}>Add Category</Button>
      </form>

      <section className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
        <h2 className="text-base font-bold text-[#142B45] mb-3">Configured Categories</h2>
        {isLoading && <LoadingSkeleton rows={3} />}
        {isError && <ErrorAlert message="Unable to load categories." onRetry={() => void refetch()} />}
        {!isLoading && !isError && (
          <div className="divide-y divide-[#E7EDF2]">
            {categories.map((cat) => (
              <div key={cat.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-[#142B45]">{cat.name} <span className="font-mono text-xs text-[#667085]">({cat.slug})</span></p>
                  <p className="text-xs text-[#667085]">Weight: {cat.default_priority_weight}</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => toggleMutation.mutate({ id: cat.id, isActive: !cat.is_active })}
                >
                  {cat.is_active ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
