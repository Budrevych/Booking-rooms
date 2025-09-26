import Link from "next/link";
import { useAuthStore } from "../store/authStore";
import { logoutUser } from "../services/auth";
import { useRouter } from "next/router";

const Header: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();

  const handleLogout = async () => {
    await logoutUser();
    router.push("/login");
  };

  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto flex justify-between items-center p-4">
        <Link href="/" className="text-2xl font-bold text-indigo-600">
          Room Booker
        </Link>
        <nav>
          {user ? (
            <div className="flex items-center space-x-4">
              <Link
                href="/rooms"
                className="text-gray-700 hover:text-indigo-600"
              >
                Rooms
              </Link>
              <span className="text-gray-500">Welcome, {user.name}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="space-x-4">
              <Link
                href="/login"
                className="text-gray-700 hover:text-indigo-600"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-white bg-indigo-600 px-3 py-1 rounded hover:bg-indigo-700"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
