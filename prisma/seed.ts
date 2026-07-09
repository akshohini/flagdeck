import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.targetingRule.deleteMany();
  await prisma.flagEnvironmentState.deleteMany();
  await prisma.featureFlag.deleteMany();
  await prisma.environment.deleteMany();
  await prisma.project.deleteMany();

  const project = await prisma.project.create({
    data: {
      name: "Mobile App",
      slug: "mobile-app",
      description: "iOS & Android client for the consumer product.",
    },
  });

  const staging = await prisma.environment.create({
    data: {
      projectId: project.id,
      key: "staging",
      name: "Staging",
      isProduction: false,
      color: "#D9A441",
    },
  });

  const production = await prisma.environment.create({
    data: {
      projectId: project.id,
      key: "production",
      name: "Production",
      isProduction: true,
      color: "#E5484D",
    },
  });

  const flagSeeds = [
    {
      key: "new-checkout-flow",
      name: "New checkout flow",
      description: "Single-page checkout replacing the 3-step legacy flow.",
      staging: { enabled: true, rollout: 100 },
      production: { enabled: true, rollout: 20 },
      rules: [{ attribute: "region", operator: "equals", value: "Europe" }],
    },
    {
      key: "ai-search-suggestions",
      name: "AI search suggestions",
      description: "Inline query suggestions powered by the ranking model.",
      staging: { enabled: true, rollout: 100 },
      production: { enabled: false, rollout: 0 },
      rules: [],
    },
    {
      key: "dark-mode-v2",
      name: "Dark mode v2",
      description: "Refreshed dark theme with updated contrast tokens.",
      staging: { enabled: true, rollout: 100 },
      production: { enabled: true, rollout: 65 },
      rules: [],
    },
    {
      key: "team-billing-portal",
      name: "Team billing portal",
      description: "Self-serve billing and seat management for team plans.",
      staging: { enabled: true, rollout: 50 },
      production: { enabled: true, rollout: 5 },
      rules: [{ attribute: "email", operator: "ends_with", value: "@test.com" }],
    },
    {
      key: "experimental-offline-mode",
      name: "Experimental offline mode",
      description: "Local-first cache with background sync.",
      staging: { enabled: false, rollout: 0 },
      production: { enabled: false, rollout: 0 },
      rules: [],
    },
  ];

  for (const seed of flagSeeds) {
    const flag = await prisma.featureFlag.create({
      data: {
        projectId: project.id,
        key: seed.key,
        name: seed.name,
        description: seed.description,
      },
    });

    for (const [env, cfg] of [
      [staging, seed.staging],
      [production, seed.production],
    ] as const) {
      const state = await prisma.flagEnvironmentState.create({
        data: {
          flagId: flag.id,
          environmentId: env.id,
          enabled: cfg.enabled,
          rolloutPercentage: cfg.rollout,
        },
      });

      if (env.id === production.id) {
        for (const rule of seed.rules) {
          await prisma.targetingRule.create({
            data: {
              stateId: state.id,
              attribute: rule.attribute,
              operator: rule.operator,
              value: rule.value,
            },
          });
        }
      }

      await prisma.auditLog.create({
        data: {
          flagId: flag.id,
          environmentId: env.id,
          action: "flag.created",
          actor: "Seed Script",
          message: `Created "${seed.name}" in ${env.name} at ${cfg.rollout}% rollout`,
        },
      });
    }
  }

  console.log(`Seeded project "${project.name}" with ${flagSeeds.length} flags.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
