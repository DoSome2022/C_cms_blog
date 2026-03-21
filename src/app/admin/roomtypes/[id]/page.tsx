import { RoomTypeForm } from "../_components/room_type_form";


interface EditRoomTypePageProps {
  params: {
    id: string;
  };
}

export default function EditRoomTypePage({ params }: EditRoomTypePageProps) {
  return (
    <div className="p-8 flex justify-center">
      <div className="w-full max-w-md">
        <RoomTypeForm roomTypeId={params.id} />
      </div>
    </div>
  );
}
