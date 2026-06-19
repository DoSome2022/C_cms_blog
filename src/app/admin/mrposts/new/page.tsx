// src/app/admin/mrposts/new/page.tsx
import MRPostForm from "../_components/mr_post_form";


export default function NewMRPostPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">新增 MR Post</h1>
      <MRPostForm />
    </div>
  );
}
