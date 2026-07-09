import { db } from "./db";

export interface ProjectEnvironment {
  id: string;
  key: string;
  name: string;
  isProduction: boolean;
  color: string;
}

export interface ProjectWithEnvironments {
  id: string;
  name: string;
  slug: string;
  environments: ProjectEnvironment[];
}

/**
 * FlagDeck ships as a single-project demo (the schema supports many projects,
 * but the UI focuses on one so the dashboard stays focused). This lazily
 * creates the "Mobile App" project with Staging + Production environments if
 * the database is empty, so the app works even without running the seed
 * script first.
 */
export async function getDefaultProject(): Promise<ProjectWithEnvironments> {
  let project = await db.project.findFirst({
    orderBy: { createdAt: "asc" },
    include: { environments: { orderBy: { isProduction: "asc" } } },
  });

  if (!project) {
    project = await db.project.create({
      data: {
        name: "Mobile App",
        slug: "mobile-app",
        description: "iOS & Android client for the consumer product.",
        environments: {
          create: [
            { key: "staging", name: "Staging", isProduction: false, color: "#D9A441" },
            { key: "production", name: "Production", isProduction: true, color: "#E5484D" },
          ],
        },
      },
      include: { environments: { orderBy: { isProduction: "asc" } } },
    });
  }

  return project;
}
