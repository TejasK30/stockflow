# Documentation about Assessment

## Project structure

- task-part-1 contains debugging task for fixing python flask api route with its documentation

- task-part-2 contains database design task with documentation

- task-part-3 contains node express api endpoint for task 3 to show low stock alerts.

```text
├── README.md
├── task-part-1                  # task 1
│   ├── README.md
│   ├── app.py
│   ├── .env.example
│   ├── requirements.txt
├── task-part-2                  # task 2
│   ├── README.md
│   └── db.sql
└── task-part-3                  # task 3
    ├── README.md
    ├── package.json
    ├── pnpm-lock.yaml
    ├── pnpm-workspace.yaml
    ├── .env.example
    ├── prisma
    │   └── schema.prisma
    ├── src
    │   ├── app.ts
    │   ├── controllers
    │   │   ├── alert.controller.ts
    │   │   └── seed.ts # to seed demo data
    │   ├── generated
    │   │   └── prisma
    │   │       └── ... (Prisma client files)
    │   ├── routes
    │   │   └── alert.route.ts
    │   └── types.ts
    └── tsconfig.json
```
