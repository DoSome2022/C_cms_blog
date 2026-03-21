import { MRPostForm } from "../_components/mr_post_form";


interface EditMRPostPageProps {
  params: {
    id: string;
  };
}

export default function EditMRPostPage({ params }: EditMRPostPageProps) {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">編輯 MR Post</h1>
      <MRPostForm postId={params.id} />
    </div>
  );
}
