import React, { useState, useEffect } from "react";
import { MeetingRoom } from "../../lib/types";

interface RoomFormInputs {
  name: string;
  description: string;
}

interface RoomFormProps {
  initialData?: MeetingRoom;
  onSubmit: (data: RoomFormInputs) => Promise<void>;
  isSubmitting: boolean;
  onCancel?: () => void;
}

const RoomForm: React.FC<RoomFormProps> = ({
  initialData,
  onSubmit,
  isSubmitting,
  onCancel,
}) => {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description);
    } else {
      setName("");
      setDescription("");
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    await onSubmit({ name, description });

    if (!initialData) {
      setName("");
      setDescription("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="text-gray-600 bg-gray-50 p-6 rounded-lg shadow-md space-y-4"
    >
      <h3 className="text-xl font-semibold text-indigo-700">
        {initialData ? "Edit Room" : "Add New Room"}
      </h3>
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700"
        >
          Room Name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      <div className="flex justify-end space-x-3">
        {initialData && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-100"
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-indigo-400"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Saving..."
            : initialData
            ? "Save Changes"
            : "Create Room"}
        </button>
      </div>
    </form>
  );
};

export default RoomForm;
