import { auth } from "@clerk/nextjs/server";

export const getCurrentUser = async () => {
    const { userId } = await auth();
    return userId;
};
