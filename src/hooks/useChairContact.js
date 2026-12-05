import { useEffect, useState } from "react";
import { getPublicChairEmail } from "../lib/api";

export default function useChairContact() {
  const [chairEmail, setChairEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPublicChairEmail()
      .then((email) => {
        if (active) setChairEmail(email);
      })
      .catch((loadError) => {
        if (active) setError(`Could not load Chair contact: ${loadError.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { chairEmail, loading, error };
}
