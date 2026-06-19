//src/app/admin/mrposts/[id]/page.tsx

import MRPostForm from "../_components/mr_post_form";



interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMRPostPage({ params }: EditPageProps) {
  const resolvedParams = await params;
  const postId = resolvedParams.id;
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">編輯 MR Post</h1>
      <MRPostForm postId={postId} />
    </div>
  );
}
