"use server";

import { db } from "@/lib/db";
import { currentUser } from "@/modules/auth/actions";
import { revalidatePath } from "next/cache";

export const toggleStarMarked = async (
  playgroundId: string,
  isChecked: boolean
) => {
  const user = await currentUser();
  const userId = user?.id;
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const owned = await db.playground.findFirst({
      where: { id: playgroundId, userId },
      select: { id: true },
    });
    if (!owned) {
      return { success: false, error: "Forbidden or playground not found" };
    }

    if (isChecked) {
      await db.starMark.upsert({
        where: {
          userId_playgroundId: {
            userId,
            playgroundId,
          },
        },
        update: {
          isMarked: true,
        },
        create: {
          userId,
          playgroundId,
          isMarked: true,
        },
      });
    } else {
      await db.starMark.deleteMany({
        where: {
          userId,
          playgroundId,
        },
      });
    }

    revalidatePath("/dashboard");
    return { success: true, isMarked: isChecked };
  } catch (error) {
    console.error("Error updating problem:", error);
    return { success: false, error: "Failed to update problem" };
  }
};

export const getAllPlaygroundForUser = async () => {
  const user = await currentUser();
  if (!user?.id) return [];

  try {
    const playground = await db.playground.findMany({
      where: {
        userId: user?.id,
      },
      include: {
        user: true,
        Starmark:{
            where:{
                userId:user?.id!
            },
            select:{
                isMarked:true
            }
        }
      },
    });

    return playground;
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const createPlayground = async (data: {
  title: string;
  template: "REACT" | "NEXTJS" | "EXPRESS" | "VUE" | "HONO" | "ANGULAR";
  description?: string;
}) => {
  const user = await currentUser();
  if (!user?.id) {
    throw new Error("Unauthorized");
  }

  const { template, title, description } = data;

  try {
    const playground = await db.playground.create({
      data: {
        title: title,
        description: description,
        template: template,
        userId: user.id,
      },
    });

    return playground;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const deleteProjectById = async (id: string) => {
  try {
    const user = await currentUser();
    if (!user?.id) return;
    const owned = await db.playground.findFirst({ where: { id, userId: user.id } });
    if (!owned) return;
    await db.playground.delete({
      where: {
        id,
      },
    });
    revalidatePath("/dashboard");
  } catch (error) {
    console.log(error);
  }
};

export const editProjectById = async (
  id: string,
  data: { title: string; description: string }
) => {
  try {
    const user = await currentUser();
    if (!user?.id) return;
    const owned = await db.playground.findFirst({ where: { id, userId: user.id } });
    if (!owned) return;
    await db.playground.update({
      where: {
        id,
      },
      data: data,
    });
    revalidatePath("/dashboard");
  } catch (error) {
    console.log(error);
  }
};

export const duplicateProjectById = async (id: string): Promise<void> => {
  try {
    const user = await currentUser();
    if (!user?.id) return;
    const originalPlayground = await db.playground.findFirst({
      where: { id, userId: user.id },
      include: { templateFiles: true },
    });
    if (!originalPlayground) {
      throw new Error("Original playground not found");
    }

    await db.playground.create({
      data: {
        title: `${originalPlayground.title} (Copy)`,
        description: originalPlayground.description,
        template: originalPlayground.template,
        userId: originalPlayground.userId,

        templateFiles: {
          create: originalPlayground.templateFiles.map((f) => ({
            content: f.content ?? {},
          })),
        },
      },
    });

    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Error duplicating project:", error);
    throw error;
  }
};
