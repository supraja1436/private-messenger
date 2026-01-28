import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getUserGroups } from "@/lib/actions";
import { DashboardClient, Group } from "@/components/DashboardClient";

export default async function DashboardPage() {
    const { userId } = await auth();

    if (!userId) {
        redirect("/");
    }

    const user = await currentUser();
    const { groups, error } = await getUserGroups();

    if (error) {
        console.error("Dashboard error:", error);
    }

    return (
        <div className="min-h-screen bg-zinc-950 px-4 pt-12 md:pt-20">
            <DashboardClient
                initialGroups={(groups as Group[]) || []}
                userName={user?.firstName || user?.emailAddresses[0]?.emailAddress || 'User'}
            />
        </div>
    );
}

