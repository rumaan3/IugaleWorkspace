import { PrismaClient, ProjectStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as argon2 from 'argon2';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Seeding database...');

    // Get or create tenant
    let tenant = await prisma.tenant.findFirst({
        where: { name: 'Iugale HQ' },
    });

    if (!tenant) {
        tenant = await prisma.tenant.create({
            data: {
                id: '25124390-489e-487b-936b-1050a0e275f9',
                name: 'Iugale HQ',
                slug: 'iugale-hq',
            },
        });
    }

    // Check if admin user exists
    const email = 'admin@iugale.com';
    const password = 'password123';
    const passwordHash = await argon2.hash(password);

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        user = await prisma.user.create({
            data: {
                email,
                passwordHash,
                name: 'Super Admin',
                tenantUsers: {
                    create: {
                        tenantId: tenant.id,
                        role: 'SUPER_ADMIN',
                    }
                }
            },
        });
        console.log('✅ Admin user created');
    }

    // Create Team Members
    const teamMembers = [
        {
            email: 'sarah@iugale.com',
            name: 'Sarah Chen',
            role: 'MANAGER',
            designation: 'Head of Design',
            department: 'Design',
            skills: ['UI/UX', 'Figma', 'Brand Strategy'],
            avatarUrl: 'https://i.pravatar.cc/150?u=sarah',
        },
        {
            email: 'mike@iugale.com',
            name: 'Mike Ross',
            role: 'EMPLOYEE',
            designation: 'Senior Developer',
            department: 'Engineering',
            skills: ['React', 'Node.js', 'PostgreSQL'],
            avatarUrl: 'https://i.pravatar.cc/150?u=mike',
        },
        {
            email: 'emily@iugale.com',
            name: 'Emily Davis',
            role: 'MANAGER',
            designation: 'Project Manager',
            department: 'Product',
            skills: ['Agile', 'Jira', 'Roadmapping'],
            avatarUrl: 'https://i.pravatar.cc/150?u=emily',
        },
    ];

    for (const member of teamMembers) {
        let user = await prisma.user.findUnique({ where: { email: member.email } });

        if (!user) {
            user = await prisma.user.create({
                data: {
                    email: member.email,
                    name: member.name,
                    passwordHash,
                    avatarUrl: member.avatarUrl,
                    tenantUsers: {
                        create: {
                            tenantId: tenant.id,
                            role: member.role as any,
                        }
                    },
                    employeeProfile: {
                        create: {
                            designation: member.designation,
                            department: member.department,
                            skills: member.skills,
                        }
                    }
                }
            });
        }
    }
    console.log(`✅ Ensure ${teamMembers.length} team members exist`);

    // Create Clients
    // clear existing clients/projects to avoid duplicates/conflicts for this seed run?
    // Ideally upsert, but for clients simpler to just check if exist or create new ones
    // For simplicity, let's just create them if not found by companyName

    const clientData = [
        {
            companyName: 'Acme Corp',
            industry: 'Technology',
            website: 'https://acme.com',
            primaryContactName: 'John Doe',
            primaryContactEmail: 'john@acme.com',
            notes: 'Key strategic partner',
        },
        {
            companyName: 'Stark Industries',
            industry: 'Defense & Tech',
            website: 'https://stark.com',
            primaryContactName: 'Pepper Potts',
            primaryContactEmail: 'pepper@stark.com',
        },
        {
            companyName: 'Wayne Enterprises',
            industry: 'Conglomerate',
            website: 'https://wayne.com',
            primaryContactName: 'Lucius Fox',
            primaryContactEmail: 'lucius@wayne.com',
        },
    ];

    const clients: any[] = [];
    for (const data of clientData) {
        let client = await prisma.clientProfile.findFirst({
            where: { companyName: data.companyName, tenantId: tenant.id }
        });

        if (!client) {
            client = await prisma.clientProfile.create({
                data: {
                    ...data,
                    tenantId: tenant.id,
                }
            });
        }
        clients.push(client);
    }
    console.log(`✅ Ensure ${clients.length} clients exist`);


    // Create sample projects
    const projects = [
        {
            name: 'Website Redesign',
            description: 'Complete redesign of the company website with modern UI/UX',
            status: ProjectStatus.ACTIVE,
            category: 'Web Development',
            startDate: new Date('2026-01-15'),
            dueDate: new Date('2026-04-30'),
            clientId: clients[0].id,
        },
        {
            name: 'Mobile App Development',
            description: 'Native iOS and Android app for customer engagement',
            status: ProjectStatus.ACTIVE,
            category: 'Mobile Development',
            startDate: new Date('2026-02-01'),
            dueDate: new Date('2026-08-31'),
            clientId: clients[1].id,
        },
        {
            name: 'Marketing Campaign Q1',
            description: 'Digital marketing campaign for Q1 2026',
            status: ProjectStatus.ACTIVE,
            category: 'Marketing',
            startDate: new Date('2026-03-01'),
            dueDate: new Date('2026-03-31'),
            clientId: clients[0].id,
        },
        {
            name: 'Data Migration Project',
            description: 'Migrate legacy systems to cloud infrastructure',
            status: ProjectStatus.ON_HOLD,
            category: 'Infrastructure',
            startDate: new Date('2026-01-10'),
            dueDate: new Date('2026-06-30'),
            clientId: clients[2].id,
        },
        {
            name: 'Brand Identity Refresh',
            description: 'Update brand guidelines and visual identity',
            status: ProjectStatus.COMPLETED,
            category: 'Design',
            startDate: new Date('2025-11-01'),
            dueDate: new Date('2026-01-31'),
            clientId: clients[1].id,
        },
    ];

    let createdCount = 0;
    for (const project of projects) {
        const existing = await prisma.project.findFirst({
            where: {
                tenantId: tenant.id,
                name: project.name,
            },
        });

        if (!existing) {
            await prisma.project.create({
                data: {
                    ...project,
                    tenantId: tenant.id,
                },
            });
            createdCount++;
        } else {
            // Update client link if missing
            if (!existing.clientId) {
                await prisma.project.update({
                    where: { id: existing.id },
                    data: { clientId: project.clientId }
                });
            }
        }
    }

    console.log(`✅ Created/Updated ${createdCount} new projects (${projects.length} total)`);

    // Create Tasks
    const allProjects = await prisma.project.findMany({ where: { tenantId: tenant.id } });
    const allUsers = await prisma.user.findMany({
        where: { tenantUsers: { some: { tenantId: tenant.id } } }
    });

    const tasks = [
        {
            title: 'Design Homepage Mockups',
            description: 'Create high-fidelity mockups for the new homepage.',
            status: 'IN_PROGRESS',
            priority: 'HIGH',
            userEmail: 'sarah@iugale.com',
            projectName: 'Website Redesign',
        },
        {
            title: 'Setup CI/CD Pipeline',
            description: 'Configure GitHub Actions for automated testing and deployment.',
            status: 'TODO',
            priority: 'URGENT',
            userEmail: 'mike@iugale.com',
            projectName: 'Mobile App Development',
        },
        {
            title: 'Q1 Marketing Plan Review',
            status: 'REVIEW',
            priority: 'MEDIUM',
            userEmail: 'emily@iugale.com',
            projectName: 'Marketing Campaign Q1',
        },
        {
            title: 'Fix Login Bug',
            description: 'Users report 500 error on login page occasionally.',
            status: 'DONE',
            priority: 'HIGH',
            userEmail: 'mike@iugale.com',
            projectName: 'Website Redesign',
        },
        {
            title: 'Client Meeting Preparation',
            status: 'TODO',
            priority: 'MEDIUM',
            projectName: 'Data Migration Project',
        }
    ];

    for (const taskData of tasks) {
        const project = allProjects.find(p => p.name === taskData.projectName);
        const assignee = taskData.userEmail ? allUsers.find(u => u.email === taskData.userEmail) : null;

        if (project) {
            const existingTask = await prisma.task.findFirst({
                where: {
                    title: taskData.title,
                    projectId: project.id
                }
            });

            if (!existingTask) {
                await prisma.task.create({
                    data: {
                        title: taskData.title,
                        description: taskData.description,
                        status: taskData.status as any,
                        priority: taskData.priority as any,
                        projectId: project.id,
                        assigneeId: assignee?.id,
                        tenantId: tenant.id,
                    }
                });
            }
        }
    }
    console.log(`✅ Ensure ${tasks.length} tasks exist`);

    console.log('\n✨ Database seeded successfully!');
    console.log('📧 Login: admin@iugale.com');
    console.log('🔑 Password: password123');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
