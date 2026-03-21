import { RoomTypeForm } from "../_components/room_type_form";


export default function NewRoomTypePage() {
  return (
    <div className="p-8 flex justify-center">
      <div className="w-full max-w-md">
        <RoomTypeForm />
      </div>
    </div>
  );
}
