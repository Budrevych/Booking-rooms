import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthStore } from "../store/authStore";

const HomePage: React.FC = () => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push("/rooms");
      } else {
        router.push("/login");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="flex justify-center items-center h-screen text-2xl">
      Redirecting...
    </div>
  );
};

export default HomePage;
