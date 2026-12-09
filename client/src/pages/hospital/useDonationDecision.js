import { useState } from "react";
import { donationApi } from "../../api/services";
import { useToast } from "../../context/ToastContext";
import { useNotifications } from "../../context/NotificationContext";

/** Shared accept / reject logic for hospital pages (custom hook = reusable stateful logic). */
export default function useDonationDecision(onDone) {
  const toast = useToast();
  const { refresh } = useNotifications();
  const [busyId, setBusyId] = useState(null);

  const decide = async (id, status) => {
    setBusyId(id);
    try {
      const { message } = await donationApi.decide(id, status);
      toast.success(message);
      onDone?.();
      refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return { decide, busyId };
}
