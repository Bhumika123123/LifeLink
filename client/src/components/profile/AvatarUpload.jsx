import { useEffect, useRef, useState } from "react";
import Avatar from "../ui/Avatar";
import { userApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

/**
 * Profile photo upload: shows an instant local preview, then sends the file
 * to PUT /api/users/avatar as multipart/form-data (Multer saves it on the server).
 */
export default function AvatarUpload() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Free the temporary preview URL when it changes / on unmount.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file.");
    if (file.size > 2 * 1024 * 1024) return toast.error("Image must be smaller than 2 MB.");

    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const { user: updated, message } = await userApi.uploadAvatar(file);
      setUser(updated); // Context update -> Topbar & Sidebar avatars refresh everywhere
      toast.success(message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPreview(null);
      setUploading(false);
    }
  };

  return (
    <div className="relative inline-block">
      {preview ? (
        <img src={preview} alt="Preview" className="h-32 w-32 rounded-full object-cover ring-4 ring-white" />
      ) : (
        <Avatar name={user.name} src={user.avatar} size="xl" className="ring-4" />
      )}
      {uploading && (
        <span className="absolute inset-0 grid place-items-center rounded-full bg-navy/50 text-white"><i className="fa-solid fa-spinner fa-spin text-2xl" /></span>
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="absolute bottom-1 right-1 grid h-10 w-10 place-items-center rounded-full bg-brand-500 text-white shadow-lg ring-4 ring-white hover:bg-brand-700"
        aria-label="Change profile photo"
      >
        <i className="fa-solid fa-camera" />
      </button>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFile} />
    </div>
  );
}
