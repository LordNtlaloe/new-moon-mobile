// app/hooks/useUserRole.ts
import { useUser } from "@clerk/clerk-expo";
import { useEffect, useState } from "react";

// Mock function - replace with your actual role fetching logic
const fetchUserRole = async (userId: string): Promise<string> => {
  // Simulate API call to get user role
  return new Promise((resolve) => {
    setTimeout(() => {
      // Mock roles - in real app, fetch from your backend
      const roles = ["Admin", "Trainer", "User"];
      const randomRole = roles[Math.floor(Math.random() * roles.length)];
      resolve(randomRole);
    }, 1000);
  });
};

export const useUserRole = () => {
  const { user } = useUser();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const getUserRole = async () => {
      if (user?.id) {
        try {
          const role = await fetchUserRole(user.id);
          setUserRole(role);
        } catch (error) {
          console.error("Error fetching user role:", error);
          setUserRole("User"); // Default fallback
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    getUserRole();
  }, [user?.id]);

  return { userRole, isLoading };
};
