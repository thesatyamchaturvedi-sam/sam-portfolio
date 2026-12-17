const db = new (require('@prisma/client').PrismaClient)()
const crypto = require('crypto')
async function seed() {
    const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pass } = process.env
    if (!email || !pass || pass.length < 14) throw Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (14+ characters)')
    const salt = crypto.randomBytes(16).toString('hex')
    const hash = salt + ':' + crypto.scryptSync(pass, salt, 64).toString('hex')
    const profile = { id: 1, name: 'Satyam Chaturvedi', title: 'AI / ML Engineer & Researcher', subtitle: 'Building intelligent systems at scale', bio: 'I build AI systems that understand language, retrieve relevant documents, and predict customer behavior. My work spans model training, evaluation, and deployment.', resumeUrl: '', stats: ['10+|Models Deployed', 'PyTorch & MLOps', 'fresher'], animationPaths: { home: '/assets/hero-chair-seated.mp4', skills: '/assets/skills-falling.mp4', projects: '/assets/projects-vr.mp4', contact: '/assets/hero-chair-seated.mp4' }, chatbot: true, endpoint: '/api/chat', comingSoon: true }
    const first = !(await db.profile.count())
    await db.$transaction([db.adminUser.upsert({ where: { id: 1 }, create: { email, hash }, update: { email, hash, session: null } }), ...(first ? [
        db.profile.create({ data: profile }),
        db.skill.createMany({ data: [['ML', 'PyTorch', 'BrainCircuit'], ['DL', 'Neural networks', 'Network'], ['NLP', 'Transformers', 'Languages'], ['RAG', 'Vector DB', 'Files'], ['Gen AI', 'LLMs', 'Sparkles'], ['SQL', 'PostgreSQL', 'Database'], ['Power BI', 'Dashboards', 'ChartColumn'], ['Python', 'FastAPI', 'CodeXml']].map(([name, category, icon], order) => ({ name, category, icon, order })) }),
        db.project.createMany({ data: [['Customer Churn Prediction', 'Identify customers likely to leave a service using account history and usage patterns.', 'Python, scikit-learn, SQL'], ['Emotional Analysis', 'Classify the emotions expressed in text using natural language processing.', 'NLP, Transformers, PyTorch']].map(([title, description, tags], order) => ({ title, description, tags, order, status: 'Prototype', githubUrl: '', liveUrl: '', featured: true })) }),
        db.contactLink.createMany({ data: ['GitHub', 'LinkedIn', 'Email', 'WhatsApp'].map((platform, order) => ({ platform, order, label: ['View repositories', 'Connect on LinkedIn', 'Send an email', 'Chat on WhatsApp'][order], value: '', url: '' })) })
    ] : [])])
}
seed().finally(() => db.$disconnect())

